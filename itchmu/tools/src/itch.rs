use crate::parse;
use serde_json::{json, Value};
use std::collections::{HashMap, VecDeque};
use std::sync::Mutex;
use std::time::{Duration, Instant};

pub type Failure = (u16, String);
pub type Query = Vec<(String, String)>;

const SITE: &str = "https://itch.io";
const SITE_SUFFIX: &str = ".itch.io";
const SITE_HOST: &str = "itch.io";

const WINDOW: Duration = Duration::from_secs(300);
const WINDOW_LIMIT: usize = 150;
const CACHE_LIMIT: usize = 200;
const LIST_TTL: Duration = Duration::from_secs(60);
const GAME_TTL: Duration = Duration::from_secs(300);
const TIMEOUT: Duration = Duration::from_secs(20);
const REDIRECTS: usize = 3;
const NAME_LIMIT: usize = 80;
const SEGMENT_LIMIT: usize = 60;
const SEGMENTS_LIMIT: usize = 8;
const TERM_LIMIT: usize = 100;
const PAGE_LIMIT: usize = 500;
const CHECK_MESSAGE: &str = "itch.io asks for a check that only a browser can pass: try fewer filters, or open the page on itch.io";
const PAY_MESSAGE: &str = "this game has to be bought or claimed on itch.io first";

pub struct Itch {
    agent: ureq::Agent,
    cache: Mutex<HashMap<String, (Instant, String)>>,
    sent: Mutex<VecDeque<Instant>>,
}

fn value<'a>(query: &'a Query, name: &str) -> Option<&'a str> {
    query.iter().find(|(key, _)| key == name).map(|(_, value)| value.as_str()).filter(|value| !value.is_empty() && value.len() <= TERM_LIMIT && !value.chars().any(char::is_control))
}

fn plain_name(text: &str, allow: &[char]) -> bool {
    !text.is_empty() && text.len() <= NAME_LIMIT && text.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || allow.contains(&c))
}

fn author_of(text: &str) -> Result<String, Failure> {
    let text = text.to_ascii_lowercase();
    if plain_name(&text, &['-']) {
        Ok(text)
    } else {
        Err((400, "the name of the maker is not valid".to_string()))
    }
}

fn slug_of(text: &str) -> Result<String, Failure> {
    let text = text.to_ascii_lowercase();
    if plain_name(&text, &['-', '_']) {
        Ok(text)
    } else {
        Err((400, "the name of the game is not valid".to_string()))
    }
}

fn segments_of(text: &str) -> Result<Vec<String>, Failure> {
    let list: Vec<String> = text.split('/').filter(|part| !part.is_empty()).map(str::to_string).collect();
    let valid = list.len() <= SEGMENTS_LIMIT && list.iter().all(|part| part.len() <= SEGMENT_LIMIT && plain_name(part, &['-']));
    if valid {
        Ok(list)
    } else {
        Err((400, "the filters are not valid".to_string()))
    }
}

fn page_of(query: &Query) -> usize {
    value(query, "page").and_then(|text| text.parse::<usize>().ok()).unwrap_or(1).clamp(1, PAGE_LIMIT)
}

fn fail<E: std::fmt::Display>(error: E) -> Failure {
    (502, format!("itch.io did not answer: {error}"))
}

fn blocked(body: &str) -> bool {
    body.contains("<title>Just a moment...</title>")
}

pub fn site_host(host: &str) -> Option<String> {
    host.strip_suffix(SITE_SUFFIX).filter(|name| plain_name(name, &['-'])).map(str::to_string)
}

impl Itch {
    pub fn new() -> Itch {
        Itch { agent: Itch::agent(), cache: Mutex::new(HashMap::new()), sent: Mutex::new(VecDeque::new()) }
    }

    fn agent() -> ureq::Agent {
        ureq::AgentBuilder::new().timeout(TIMEOUT).redirects(0).user_agent(concat!("itchmu/", env!("CARGO_PKG_VERSION"), " (+https://kancamu.site/itchmu/)")).build()
    }

    fn allowed(&self) -> bool {
        let mut sent = self.sent.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        let now = Instant::now();
        while sent.front().map(|time| now.duration_since(*time) > WINDOW).unwrap_or(false) {
            sent.pop_front();
        }
        if sent.len() >= WINDOW_LIMIT {
            return false;
        }
        sent.push_back(now);
        true
    }

    fn limited(&self) -> Result<(), Failure> {
        if self.allowed() {
            Ok(())
        } else {
            Err((429, "this program asks itch.io only so many times in five minutes: wait a little".to_string()))
        }
    }

    fn read(&self, result: Result<ureq::Response, ureq::Error>) -> Result<String, Failure> {
        match result {
            Ok(response) => {
                let body = response.into_string().map_err(fail)?;
                if blocked(&body) {
                    return Err((503, CHECK_MESSAGE.to_string()));
                }
                Ok(body)
            }
            Err(ureq::Error::Status(code, response)) => {
                let body = response.into_string().unwrap_or_default();
                Err(match code {
                    429 => (429, "itch.io asked to wait a little".to_string()),
                    403 | 503 if blocked(&body) => (503, CHECK_MESSAGE.to_string()),
                    404 => (404, "itch.io has no such page".to_string()),
                    _ => (502, format!("itch.io answered {code}")),
                })
            }
            Err(error) => Err(fail(error)),
        }
    }

    fn get(&self, agent: &ureq::Agent, url: &str, pairs: &Query, ajax: bool) -> Result<String, Failure> {
        let mut url = url.to_string();
        for _ in 0..=REDIRECTS {
            self.limited()?;
            let mut request = agent.get(&url);
            if ajax {
                request = request.set("X-Requested-With", "XMLHttpRequest");
            }
            for (name, text) in pairs {
                request = request.query(name, text);
            }
            let result = match request.call() {
                Err(ureq::Error::Status(code, response)) if (300..400).contains(&code) => Ok(response),
                other => other,
            };
            match result {
                Ok(response) if (300..400).contains(&response.status()) => {
                    let next = response.header("Location").unwrap_or("");
                    let host = next.strip_prefix("https://").and_then(|rest| rest.split('/').next()).unwrap_or("");
                    if host != SITE_HOST && site_host(host).is_none() {
                        return Err((502, "itch.io sent this program to another place".to_string()));
                    }
                    url = next.split('?').next().unwrap_or(next).to_string();
                }
                other => return self.read(other),
            }
        }
        Err((502, "itch.io sent this program around in circles".to_string()))
    }

    fn fetch(&self, url: &str, pairs: &Query, ttl: Duration) -> Result<String, Failure> {
        let key = format!("{url}?{}", pairs.iter().map(|(name, text)| format!("{name}={text}")).collect::<Vec<_>>().join("&"));
        if let Some((time, body)) = self.cache.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).get(&key) {
            if time.elapsed() < ttl {
                return Ok(body.clone());
            }
        }
        let body = self.get(&self.agent, url, pairs, true)?;
        let mut cache = self.cache.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        if cache.len() >= CACHE_LIMIT {
            cache.retain(|_, (time, _)| time.elapsed() < GAME_TTL);
        }
        if cache.len() >= CACHE_LIMIT {
            cache.clear();
        }
        cache.insert(key, (Instant::now(), body.clone()));
        Ok(body)
    }

    pub fn browse(&self, query: &Query) -> Result<Value, Failure> {
        let page = page_of(query);
        let mut pairs: Query = Vec::new();
        let html = match value(query, "term") {
            Some(term) => {
                pairs.push(("q".to_string(), term.to_string()));
                pairs.push(("page".to_string(), page.to_string()));
                self.fetch(&format!("{SITE}/search"), &pairs, LIST_TTL)?
            }
            None => {
                let segments = segments_of(value(query, "path").unwrap_or(""))?;
                pairs.push(("format".to_string(), "json".to_string()));
                pairs.push(("page".to_string(), page.to_string()));
                let path = if segments.is_empty() { String::new() } else { format!("/{}", segments.join("/")) };
                let body = self.fetch(&format!("{SITE}/games{path}"), &pairs, LIST_TTL)?;
                let answer: Value = serde_json::from_str(&body).map_err(|_| (502, "itch.io answered with something that is not data".to_string()))?;
                answer["content"].as_str().unwrap_or("").to_string()
            }
        };
        let items = parse::cards(&html);
        Ok(json!({ "page": page, "more": !items.is_empty(), "items": items }))
    }

    pub fn game(&self, author: &str, slug: &str) -> Result<Value, Failure> {
        let (author, slug) = (author_of(author)?, slug_of(slug)?);
        let html = self.fetch(&page_url(&author, &slug), &Vec::new(), GAME_TTL)?;
        parse::game(&html).ok_or((502, "itch.io answered with a page that is not a game".to_string()))
    }

    fn session(&self, author: &str, slug: &str) -> Result<(ureq::Agent, String, String, String), Failure> {
        let (author, slug) = (author_of(author)?, slug_of(slug)?);
        let agent = Itch::agent();
        let page = page_url(&author, &slug);
        let html = self.get(&agent, &page, &Vec::new(), false)?;
        let token = parse::token(&html).ok_or((502, "itch.io answered with a page that is not a game".to_string()))?;
        self.limited()?;
        let given = agent
            .post(&format!("{page}/download_url"))
            .set("X-Requested-With", "XMLHttpRequest")
            .set("Origin", &format!("https://{author}{SITE_SUFFIX}"))
            .set("Referer", &page)
            .send_form(&[("csrf_token", token.as_str())]);
        let body = match given {
            Err(ureq::Error::Status(code, _)) if (400..500).contains(&code) && code != 429 => return Err((402, PAY_MESSAGE.to_string())),
            other => self.read(other)?,
        };
        let answer: Value = serde_json::from_str(&body).map_err(|_| (402, PAY_MESSAGE.to_string()))?;
        let address = answer["url"].as_str().ok_or((402, PAY_MESSAGE.to_string()))?.to_string();
        if !address.starts_with(&format!("https://{author}{SITE_SUFFIX}/")) {
            return Err((502, "itch.io answered with an address of another place".to_string()));
        }
        let downloads = self.get(&agent, &address, &Vec::new(), false)?;
        Ok((agent, page, address, downloads))
    }

    pub fn uploads(&self, author: &str, slug: &str) -> Result<Value, Failure> {
        let (_, _, _, downloads) = self.session(author, slug)?;
        Ok(json!({ "uploads": parse::uploads(&downloads) }))
    }

    pub fn file(&self, author: &str, slug: &str, upload: &str) -> Result<Value, Failure> {
        let id = upload.parse::<u64>().map_err(|_| (400, "the id of the file is not a number".to_string()))?;
        let (agent, page, address, downloads) = self.session(author, slug)?;
        if !parse::uploads(&downloads).iter().any(|item| item["id"] == json!(id)) {
            return Err((404, "this game has no such file".to_string()));
        }
        let token = parse::token(&downloads).ok_or((502, "itch.io answered with a page that is not the downloads".to_string()))?;
        self.limited()?;
        let host = page.split('/').nth(2).unwrap_or("");
        let body = self.read(
            agent
                .post(&format!("{page}/file/{id}?source=game_download&as_props=1"))
                .set("X-Requested-With", "XMLHttpRequest")
                .set("Origin", &format!("https://{host}"))
                .set("Referer", &address)
                .send_form(&[("csrf_token", token.as_str())]),
        )?;
        let answer: Value = serde_json::from_str(&body).map_err(|_| (502, "itch.io answered with something that is not data".to_string()))?;
        let url = answer["url"].as_str().filter(|url| url.starts_with("https://")).ok_or((502, "itch.io gave no address for the file".to_string()))?;
        Ok(json!({ "url": url }))
    }
}

fn page_url(author: &str, slug: &str) -> String {
    format!("https://{author}{SITE_SUFFIX}/{slug}")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names_and_filters_are_checked() {
        assert_eq!(author_of("Gpe-SB3").unwrap(), "gpe-sb3");
        assert!(author_of("a.b").is_err());
        assert!(author_of("a/b").is_err());
        assert!(slug_of("take_care-of-1").is_ok());
        assert!(slug_of("..").is_err());
        assert_eq!(segments_of("top-rated/free/tag-2d").unwrap().len(), 3);
        assert!(segments_of("a/../b").is_err());
        assert!(segments_of("a b").is_err());
        assert!(segments_of(&"a/".repeat(9)).is_err());
    }

    #[test]
    fn a_page_is_a_small_number() {
        let query: Query = vec![("page".to_string(), "9999999".to_string())];
        assert_eq!(page_of(&query), PAGE_LIMIT);
        assert_eq!(page_of(&Vec::new()), 1);
    }

    #[test]
    fn the_check_of_the_site_is_known() {
        assert!(blocked("<!DOCTYPE html><html><head><title>Just a moment...</title>"));
        assert!(!blocked("<title>itch.io</title>"));
    }

    #[test]
    fn hosts_of_the_site_are_makers() {
        assert_eq!(site_host("gpe-sb3.itch.io").as_deref(), Some("gpe-sb3"));
        assert_eq!(site_host("itch.zone"), None);
        assert_eq!(site_host("evil.com.itch.io"), None);
    }
}
