use crate::{parse, text};
use serde_json::{json, Map, Value};
use std::collections::{HashMap, VecDeque};
use std::sync::Mutex;
use std::time::{Duration, Instant};

pub type Failure = (u16, String);
pub type Query = Vec<(String, String)>;

const STORE: &str = "https://store.steampowered.com";
const API: &str = "https://api.steampowered.com";
const TRAILERS: &str = "https://video.akamai.steamstatic.com/store_trailers/";

const LANGUAGES: &[&str] = &[
    "arabic", "bulgarian", "schinese", "tchinese", "czech", "danish", "dutch", "english", "finnish", "french", "german", "greek", "hungarian", "indonesian", "italian", "japanese", "koreana", "norwegian",
    "polish", "portuguese", "brazilian", "romanian", "russian", "latam", "spanish", "swedish", "thai", "turkish", "ukrainian", "vietnamese",
];

const SEARCH_PARAMS: &[&str] = &[
    "term", "sort_by", "filter", "tags", "untags", "category1", "category2", "category3", "supportedlang", "os", "maxprice", "specials", "hidef2p", "deck_compatibility", "controllersupport", "accessibility",
    "vrsupport",
];

const REVIEW_FILTERS: &[&str] = &["all", "recent", "updated"];
const REVIEW_TYPES: &[&str] = &["all", "positive", "negative"];

const WINDOW: Duration = Duration::from_secs(300);
const WINDOW_LIMIT: usize = 240;
const CACHE_LIMIT: usize = 300;
const RESULTS_TTL: Duration = Duration::from_secs(60);
const FILTERS_TTL: Duration = Duration::from_secs(600);
const APP_TTL: Duration = Duration::from_secs(300);
const SUGGEST_TTL: Duration = Duration::from_secs(120);
const PAGE_DEFAULT: usize = 25;
const PAGE_LIMIT: usize = 100;
const REVIEWS_DEFAULT: usize = 10;
const REVIEWS_LIMIT: usize = 20;
const REVIEW_TEXT_LIMIT: usize = 2000;
const VALUE_LIMIT: usize = 200;

pub struct Steam {
    agent: ureq::Agent,
    cache: Mutex<HashMap<String, (Instant, String)>>,
    sent: Mutex<VecDeque<Instant>>,
}

fn value<'a>(query: &'a Query, name: &str) -> Option<&'a str> {
    query.iter().find(|(key, _)| key == name).map(|(_, value)| value.as_str()).filter(|value| !value.is_empty() && value.len() <= VALUE_LIMIT && !value.chars().any(char::is_control))
}

fn country(query: &Query) -> String {
    value(query, "cc").filter(|code| code.len() == 2 && code.chars().all(|c| c.is_ascii_alphabetic())).map(str::to_ascii_lowercase).unwrap_or_else(|| "us".to_string())
}

fn language(query: &Query) -> String {
    value(query, "l").filter(|name| LANGUAGES.contains(name)).unwrap_or("english").to_string()
}

fn number(query: &Query, name: &str, default: usize, limit: usize) -> usize {
    value(query, name).and_then(|text| text.parse::<usize>().ok()).unwrap_or(default).clamp(if name == "start" { 0 } else { 1 }, limit)
}

fn picked(query: &Query, names: &[&str]) -> Query {
    names.iter().filter_map(|name| value(query, name).map(|text| (name.to_string(), text.to_string()))).collect()
}

fn fail<E: std::fmt::Display>(error: E) -> Failure {
    (502, format!("Steam did not answer: {error}"))
}

impl Steam {
    pub fn new() -> Steam {
        let agent = ureq::AgentBuilder::new()
            .timeout(Duration::from_secs(20))
            .user_agent(concat!("steamu-api/", env!("CARGO_PKG_VERSION"), " (+https://kancamu.site/steamu/)"))
            .build();
        Steam { agent, cache: Mutex::new(HashMap::new()), sent: Mutex::new(VecDeque::new()) }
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

    fn fetch(&self, url: &str, pairs: &Query, language: &str, ttl: Duration) -> Result<String, Failure> {
        let key = format!("{url}?{}", pairs.iter().map(|(name, text)| format!("{name}={text}")).collect::<Vec<_>>().join("&"));
        if let Some((time, body)) = self.cache.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).get(&key) {
            if time.elapsed() < ttl {
                return Ok(body.clone());
            }
        }
        if !self.allowed() {
            return Err((429, "Steam allows only so many requests in five minutes: wait a little".to_string()));
        }
        let mut request = self.agent.get(url).set("Accept-Language", &format!("{language};q=1.0, en;q=0.5"));
        for (name, text) in pairs {
            request = request.query(name, text);
        }
        let body = match request.call() {
            Ok(response) => response.into_string().map_err(fail)?,
            Err(ureq::Error::Status(code, _)) => return Err((if code == 429 { 429 } else { 502 }, format!("Steam answered {code}"))),
            Err(error) => return Err(fail(error)),
        };
        let mut cache = self.cache.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        if cache.len() >= CACHE_LIMIT {
            cache.retain(|_, (time, _)| time.elapsed() < FILTERS_TTL);
        }
        if cache.len() >= CACHE_LIMIT {
            cache.clear();
        }
        cache.insert(key, (Instant::now(), body.clone()));
        Ok(body)
    }

    fn json(&self, url: &str, pairs: &Query, language: &str, ttl: Duration) -> Result<Value, Failure> {
        serde_json::from_str(&self.fetch(url, pairs, language, ttl)?).map_err(|_| (502, "Steam answered with something that is not data".to_string()))
    }

    pub fn search(&self, query: &Query) -> Result<Value, Failure> {
        let (cc, l) = (country(query), language(query));
        let mut pairs = picked(query, SEARCH_PARAMS);
        pairs.push(("start".to_string(), number(query, "start", 0, 100_000).to_string()));
        pairs.push(("count".to_string(), number(query, "count", PAGE_DEFAULT, PAGE_LIMIT).to_string()));
        pairs.extend([("infinite".to_string(), "1".to_string()), ("cc".to_string(), cc), ("l".to_string(), l.clone())]);
        let answer = self.json(&format!("{STORE}/search/results/"), &pairs, &l, RESULTS_TTL)?;
        let html = answer["results_html"].as_str().unwrap_or("");
        Ok(json!({
            "total": answer["total_count"].as_i64().unwrap_or(0),
            "start": answer["start"].as_i64().unwrap_or(0),
            "items": parse::results(html),
        }))
    }

    pub fn filters(&self, query: &Query) -> Result<Value, Failure> {
        let (cc, l) = (country(query), language(query));
        let mut pairs = picked(query, SEARCH_PARAMS);
        pairs.extend([("cc".to_string(), cc), ("l".to_string(), l.clone())]);
        Ok(parse::filters(&self.fetch(&format!("{STORE}/search/"), &pairs, &l, FILTERS_TTL)?))
    }

    pub fn suggest(&self, query: &Query) -> Result<Value, Failure> {
        let term = value(query, "term").ok_or((400, "term is needed".to_string()))?;
        let (cc, l) = (country(query), language(query));
        let pairs: Query = vec![("term".into(), term.into()), ("f".into(), "games".into()), ("cc".into(), cc), ("realm".into(), "1".into()), ("l".into(), l.clone())];
        Ok(json!(parse::suggestions(&self.fetch(&format!("{STORE}/search/suggest"), &pairs, &l, SUGGEST_TTL)?)))
    }

    pub fn app(&self, id: u64, query: &Query) -> Result<Value, Failure> {
        let (cc, l) = (country(query), language(query));
        let pairs: Query = vec![("appids".into(), id.to_string()), ("cc".into(), cc.clone()), ("l".into(), l.clone())];
        let answer = self.json(&format!("{STORE}/api/appdetails"), &pairs, &l, APP_TTL)?;
        let entry = &answer[id.to_string()];
        if entry["success"] != json!(true) {
            return Err((404, "Steam has no such app in this country".to_string()));
        }
        let data = &entry["data"];
        let mut out = Map::new();
        for name in [
            "name", "type", "steam_appid", "required_age", "is_free", "controller_support", "header_image", "capsule_image", "website", "background", "developers", "publishers", "platforms", "metacritic",
            "categories", "genres", "release_date", "price_overview", "dlc", "support_info",
        ] {
            if !data[name].is_null() {
                out.insert(name.to_string(), data[name].clone());
            }
        }
        let text_of = |name: &str| text::plain(data[name].as_str().unwrap_or(""));
        out.insert("short_description".to_string(), json!(text::decode(data["short_description"].as_str().unwrap_or(""))));
        out.insert("about".to_string(), json!(text_of("about_the_game")));
        out.insert("description".to_string(), json!(text_of("detailed_description")));
        out.insert("languages".to_string(), json!(text_of("supported_languages")));
        out.insert("recommendations".to_string(), data["recommendations"]["total"].clone());
        out.insert("achievements".to_string(), data["achievements"]["total"].clone());
        out.insert("notes".to_string(), json!(text::plain(data["content_descriptors"]["notes"].as_str().unwrap_or(""))));
        out.insert(
            "screenshots".to_string(),
            json!(data["screenshots"].as_array().map(|list| list.iter().map(|item| json!({ "thumbnail": item["path_thumbnail"], "full": item["path_full"] })).collect::<Vec<_>>()).unwrap_or_default()),
        );
        let mut requirements = Map::new();
        for system in ["pc", "mac", "linux"] {
            let block = &data[format!("{system}_requirements")];
            let minimum = text::plain(block["minimum"].as_str().unwrap_or(""));
            let recommended = text::plain(block["recommended"].as_str().unwrap_or(""));
            if !minimum.is_empty() || !recommended.is_empty() {
                requirements.insert(system.to_string(), json!({ "minimum": minimum, "recommended": recommended }));
            }
        }
        out.insert("requirements".to_string(), Value::Object(requirements));

        let input = json!({
            "ids": [{ "appid": id }],
            "context": { "language": l, "country_code": cc.to_ascii_uppercase() },
            "data_request": { "include_tag_count": 25, "include_trailers": true },
        });
        let browse = self.json(&format!("{API}/IStoreBrowseService/GetItems/v1/"), &vec![("input_json".to_string(), input.to_string())], &l, APP_TTL).ok();
        let item = browse.as_ref().map(|answer| &answer["response"]["store_items"][0]);
        out.insert("tags".to_string(), item.map(|item| item["tagids"].clone()).filter(|tags| tags.is_array()).unwrap_or_else(|| json!([])));
        let thumbnails: HashMap<String, Value> = data["movies"].as_array().map(|list| list.iter().map(|movie| (movie["name"].as_str().unwrap_or("").to_string(), movie["thumbnail"].clone())).collect()).unwrap_or_default();
        let trailers: Vec<Value> = item
            .and_then(|item| item["trailers"]["highlights"].as_array())
            .map(|list| {
                list.iter()
                    .map(|trailer| {
                        let name = trailer["trailer_name"].as_str().unwrap_or("");
                        let sources: Vec<Value> = trailer["microtrailer"]
                            .as_array()
                            .map(|files| files.iter().filter_map(|file| Some(json!({ "url": format!("{TRAILERS}{}", file["filename"].as_str()?), "type": file["type"] }))).collect())
                            .unwrap_or_default();
                        json!({ "name": name, "thumbnail": thumbnails.get(name).cloned().unwrap_or(Value::Null), "sources": sources })
                    })
                    .filter(|trailer| trailer["sources"].as_array().map(|sources| !sources.is_empty()).unwrap_or(false))
                    .collect()
            })
            .unwrap_or_default();
        out.insert("trailers".to_string(), json!(trailers));

        let summary = self.reviews_page(id, &vec![("num_per_page".to_string(), "0".to_string())], &l).ok().map(|answer| answer["summary"].clone());
        out.insert("reviews".to_string(), summary.unwrap_or(Value::Null));
        out.insert("id".to_string(), json!(id));
        Ok(Value::Object(out))
    }

    fn reviews_page(&self, id: u64, extra: &Query, l: &str) -> Result<Value, Failure> {
        let mut pairs: Query = vec![("json".into(), "1".into()), ("purchase_type".into(), "all".into())];
        pairs.extend(extra.iter().cloned());
        let answer = self.json(&format!("{STORE}/ajaxappreviews/{id}"), &pairs, l, APP_TTL)?;
        let summary = &answer["query_summary"];
        let reviews: Vec<Value> = answer["reviews"]
            .as_array()
            .map(|list| {
                list.iter()
                    .map(|review| {
                        let body: String = text::bbcode(review["review"].as_str().unwrap_or("")).chars().take(REVIEW_TEXT_LIMIT).collect();
                        json!({
                            "id": review["recommendationid"],
                            "text": body,
                            "up": review["voted_up"],
                            "minutes": review["author"]["playtime_at_review"],
                            "created": review["timestamp_created"],
                            "helpful": review["votes_up"],
                            "funny": review["votes_funny"],
                            "early": review["written_during_early_access"],
                            "free": review["received_for_free"],
                            "language": review["language"],
                        })
                    })
                    .collect()
            })
            .unwrap_or_default();
        Ok(json!({
            "summary": { "label": summary["review_score_desc"], "score": summary["review_score"], "positive": summary["total_positive"], "negative": summary["total_negative"], "total": summary["total_reviews"] },
            "reviews": reviews,
            "cursor": answer["cursor"],
        }))
    }

    pub fn reviews(&self, id: u64, query: &Query) -> Result<Value, Failure> {
        let l = language(query);
        let review_language = value(query, "language").filter(|name| *name == "all" || LANGUAGES.contains(name)).unwrap_or("all").to_string();
        let filter = value(query, "filter").filter(|name| REVIEW_FILTERS.contains(name)).unwrap_or("all").to_string();
        let kind = value(query, "review_type").filter(|name| REVIEW_TYPES.contains(name)).unwrap_or("all").to_string();
        let mut extra: Query = vec![
            ("language".into(), review_language),
            ("filter".into(), filter),
            ("review_type".into(), kind),
            ("num_per_page".into(), number(query, "num_per_page", REVIEWS_DEFAULT, REVIEWS_LIMIT).to_string()),
        ];
        if let Some(cursor) = value(query, "cursor") {
            extra.push(("cursor".into(), cursor.into()));
        }
        self.reviews_page(id, &extra, &l)
    }
}
