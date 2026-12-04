use std::io::Read;
use std::time::Duration;

use serde::Deserialize;

use crate::catalog::{self, Tool};
use crate::platform;
use crate::version;

const SUMS_NAME: &str = "SHA256SUMS.txt";
const MAX_TEXT: u64 = 1024 * 1024;

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Asset {
    pub name: String,
    pub size: u64,
    pub url: String,
    pub sha256: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Release {
    pub version: String,
    pub assets: Vec<Asset>,
}

#[derive(Deserialize)]
struct ApiRelease {
    tag_name: String,
    draft: bool,
    prerelease: bool,
    assets: Vec<ApiAsset>,
}

#[derive(Deserialize)]
struct ApiAsset {
    name: String,
    size: u64,
    browser_download_url: String,
    digest: Option<String>,
}

pub fn agent() -> ureq::Agent {
    ureq::AgentBuilder::new().timeout_connect(Duration::from_secs(15)).timeout_read(Duration::from_secs(60)).user_agent(concat!("toolsmu/", env!("CARGO_PKG_VERSION"))).build()
}

pub fn fetch(agent: &ureq::Agent, tool: &Tool) -> Result<Release, String> {
    match (&tool.github, &tool.latest) {
        (Some(repo), None) => from_github(agent, repo),
        (None, Some(path)) => from_latest(agent, path),
        _ => Err("The tool has no source".to_string()),
    }
}

fn read_text(agent: &ureq::Agent, url: &str) -> Result<String, String> {
    let mut text = String::new();
    agent.get(url).call().map_err(|error| error.to_string())?.into_reader().take(MAX_TEXT).read_to_string(&mut text).map_err(|error| error.to_string())?;
    Ok(text)
}

fn from_latest(agent: &ureq::Agent, path: &str) -> Result<Release, String> {
    let site = catalog::site();
    let text = read_text(agent, &format!("{site}/{path}")).map_err(|error| format!("Not published yet ({error})"))?;
    parse_latest(&text, &site, platform::key())
}

pub fn parse_latest(text: &str, site: &str, key: &str) -> Result<Release, String> {
    let mut version = None;
    let mut asset = None;
    for line in text.lines() {
        let parts: Vec<&str> = line.split_whitespace().collect();
        match parts.as_slice() {
            ["version", number] => version = Some((*number).to_string()),
            [system, hash, url] if *system == key => {
                if !is_hex64(hash) || !url.starts_with(&format!("{site}/")) {
                    return Err("latest.txt has a file that does not belong to the site".to_string());
                }
                let name = url.rsplit('/').next().unwrap_or_default().to_string();
                asset = Some(Asset { name, size: 0, url: (*url).to_string(), sha256: Some(hash.to_ascii_lowercase()) });
            }
            _ => {}
        }
    }
    let version = version.ok_or("latest.txt has no version")?;
    let asset = asset.ok_or_else(|| format!("No build for {key}"))?;
    Ok(Release { version, assets: vec![asset] })
}

fn from_github(agent: &ureq::Agent, repo: &str) -> Result<Release, String> {
    let url = format!("https://api.github.com/repos/{repo}/releases?per_page=15");
    let mut request = agent.get(&url).set("Accept", "application/vnd.github+json");
    if let Some(token) = std::env::var("GITHUB_TOKEN").or_else(|_| std::env::var("GH_TOKEN")).ok().filter(|token| !token.is_empty()) {
        request = request.set("Authorization", &format!("Bearer {token}"));
    }
    let response = match request.call() {
        Ok(response) => response,
        Err(ureq::Error::Status(403 | 429, response)) => return Err(limited(&response)),
        Err(ureq::Error::Status(404, _)) => return Err("No release published".to_string()),
        Err(error) => return Err(error.to_string()),
    };
    let releases: Vec<ApiRelease> = response.into_json().map_err(|error| error.to_string())?;
    let mut release = newest(repo, releases).ok_or_else(|| "No release published".to_string())?;
    fill_sums(agent, repo, &mut release);
    Ok(release)
}

fn limited(response: &ureq::Response) -> String {
    let wait = response.header("X-RateLimit-Reset").and_then(|value| value.parse::<u64>().ok()).and_then(|reset| {
        let now = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).ok()?.as_secs();
        Some(reset.saturating_sub(now).div_ceil(60))
    });
    match wait {
        Some(minutes) => format!("GitHub is limiting requests from this network; try again in {minutes} minutes, or set GITHUB_TOKEN to a token of yours to raise the limit"),
        None => "GitHub is limiting requests; try again later, or set GITHUB_TOKEN to a token of yours to raise the limit".to_string(),
    }
}

fn newest(repo: &str, releases: Vec<ApiRelease>) -> Option<Release> {
    releases
        .into_iter()
        .filter(|item| !item.draft && !item.prerelease)
        .map(|item| {
            let assets = item
                .assets
                .into_iter()
                .filter(|asset| download_url_ok(repo, &asset.browser_download_url))
                .map(|asset| Asset { sha256: asset.digest.as_deref().and_then(digest_hash), name: asset.name, size: asset.size, url: asset.browser_download_url })
                .collect();
            (item.tag_name.clone(), Release { version: version::parse(&item.tag_name).map_or(item.tag_name, |parsed| parsed.to_string()), assets })
        })
        .filter(|(_, release)| !release.assets.is_empty())
        .max_by_key(|(tag, _)| version::parse(tag))
        .map(|(_, release)| release)
}

fn fill_sums(agent: &ureq::Agent, repo: &str, release: &mut Release) {
    if release.assets.iter().all(|asset| asset.sha256.is_some()) {
        return;
    }
    let Some(url) = release.assets.iter().find(|asset| asset.name == SUMS_NAME).map(|asset| asset.url.clone()) else {
        return;
    };
    if !download_url_ok(repo, &url) {
        return;
    }
    let Ok(text) = read_text(agent, &url) else {
        return;
    };
    let sums = parse_sums(&text);
    for asset in &mut release.assets {
        if asset.sha256.is_none() {
            asset.sha256 = sums.iter().find(|(_, name)| *name == asset.name).map(|(hash, _)| hash.clone());
        }
    }
}

fn digest_hash(digest: &str) -> Option<String> {
    digest.strip_prefix("sha256:").map(str::to_ascii_lowercase).filter(|hash| is_hex64(hash))
}

fn is_hex64(text: &str) -> bool {
    text.len() == 64 && text.bytes().all(|byte| byte.is_ascii_hexdigit())
}

pub fn parse_sums(text: &str) -> Vec<(String, String)> {
    text.lines()
        .filter_map(|line| {
            let (hash, name) = line.split_once(char::is_whitespace)?;
            let name = name.trim().trim_start_matches('*');
            (is_hex64(hash) && !name.is_empty()).then(|| (hash.to_ascii_lowercase(), name.to_string()))
        })
        .collect()
}

pub fn download_url_ok(repo: &str, url: &str) -> bool {
    let prefix = format!("https://github.com/{repo}/releases/download/");
    let Some(rest) = url.strip_prefix(&prefix) else {
        return false;
    };
    let mut parts = rest.split('/');
    match (parts.next(), parts.next(), parts.next()) {
        (Some(tag), Some(name), None) => segment_ok(tag) && segment_ok(name),
        _ => false,
    }
}

fn segment_ok(segment: &str) -> bool {
    let lower = segment.to_ascii_lowercase();
    !segment.is_empty()
        && segment != "."
        && segment != ".."
        && !segment.contains(['\\', '?', '#'])
        && !lower.contains("%2f")
        && !lower.contains("%5c")
        && !segment.chars().any(|c| c.is_control() || c.is_whitespace())
}

#[cfg(test)]
mod tests {
    use super::*;

    const HASH: &str = "0875322258180d63276f1cbc54a924cf84f4a50176991d5b9bee82625ff444a9";

    #[test]
    fn latest_txt_gives_the_version_and_the_file_for_this_system() {
        let text = format!("version 0.2.0\nwindows-x64 {HASH} https://kancamu.site/bin/a-setup.exe\nsource windows-x64 {HASH}\n");
        let release = parse_latest(&text, "https://kancamu.site", "windows-x64").unwrap();
        assert_eq!(release.version, "0.2.0");
        assert_eq!(release.assets[0].name, "a-setup.exe");
        assert_eq!(release.assets[0].sha256.as_deref(), Some(HASH));
        assert!(parse_latest(&text, "https://kancamu.site", "windows-arm64").is_err());
    }

    #[test]
    fn a_file_of_another_site_is_refused() {
        let text = format!("version 1.0.0\nwindows-x64 {HASH} https://evil.example/a.exe\n");
        assert!(parse_latest(&text, "https://kancamu.site", "windows-x64").is_err());
        let sneaky = format!("version 1.0.0\nwindows-x64 {HASH} https://kancamu.site.evil.example/a.exe\n");
        assert!(parse_latest(&sneaky, "https://kancamu.site", "windows-x64").is_err());
    }

    #[test]
    fn a_download_must_belong_to_the_repository() {
        let repo = "storytold/photocraft";
        assert!(download_url_ok(repo, "https://github.com/storytold/photocraft/releases/download/v1.0.0/p.msi"));
        assert!(!download_url_ok(repo, "https://github.com/storytold/photocraft/releases/download/../../x/y"));
        assert!(!download_url_ok(repo, "https://github.com/storytold/photocraft/releases/download/v1/a/b"));
        assert!(!download_url_ok(repo, "https://example.com/storytold/photocraft/releases/download/v1/a"));
    }

    #[test]
    fn checksums_are_read_from_both_formats() {
        let text = format!("{}  one.msi\n{}  *two.zip\nnot a checksum  three\n", "a".repeat(64), "B".repeat(64));
        let sums = parse_sums(&text);
        assert_eq!(sums.len(), 2);
        assert_eq!(sums[1], ("b".repeat(64), "two.zip".to_string()));
    }

    #[test]
    fn a_digest_without_sha256_is_ignored() {
        assert_eq!(digest_hash(&format!("sha256:{}", "c".repeat(64))), Some("c".repeat(64)));
        assert_eq!(digest_hash("md5:abc"), None);
    }
}
