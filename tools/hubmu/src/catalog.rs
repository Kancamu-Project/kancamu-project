use std::fs;
use std::io::Read;

use serde::Deserialize;

use crate::store;

pub const SITE: &str = "https://kancamu.site";
pub const LIST: &str = "tools/hubmu/tools.json";
const MAX_LIST: u64 = 1024 * 1024;
const RESERVED: [&str; 4] = ["ping", "install", "run", "stop"];

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Service {
    pub port_argument: String,
    pub origin_argument: String,
    #[serde(default)]
    pub arguments: Vec<String>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct Tool {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub description: String,
    pub github: Option<String>,
    pub latest: Option<String>,
    pub kind: Option<String>,
    pub exe: Option<String>,
    pub uninstall: Option<String>,
    #[serde(default)]
    pub terminal: bool,
    pub service: Option<Service>,
}

#[derive(Deserialize)]
struct List {
    tools: Vec<Tool>,
}

pub fn site() -> String {
    std::env::var("HUBMU_SITE").ok().filter(|text| !text.is_empty()).map_or_else(|| SITE.to_string(), |text| text.trim_end_matches('/').to_string())
}

pub fn load(agent: &ureq::Agent) -> Result<Vec<Tool>, String> {
    let cache = store::root().join("tools.json");
    let fetched = fetch(agent);
    let text = match fetched {
        Ok(text) => {
            let _ = fs::create_dir_all(store::root()).and_then(|()| fs::write(&cache, &text));
            text
        }
        Err(error) => fs::read_to_string(&cache).map_err(|_| format!("The list of tools cannot be read ({error}) and there is no copy of it yet"))?,
    };
    parse(&text)
}

fn fetch(agent: &ureq::Agent) -> Result<String, String> {
    let url = format!("{}/{LIST}", site());
    let mut text = String::new();
    agent.get(&url).call().map_err(|error| error.to_string())?.into_reader().take(MAX_LIST).read_to_string(&mut text).map_err(|error| error.to_string())?;
    Ok(text)
}

pub fn parse(text: &str) -> Result<Vec<Tool>, String> {
    let list: List = serde_json::from_str(text).map_err(|error| format!("The list of tools is not valid: {error}"))?;
    Ok(list.tools.into_iter().filter(valid).collect())
}

fn valid(tool: &Tool) -> bool {
    let id_ok = !tool.id.is_empty() && tool.id.bytes().all(|byte| byte.is_ascii_lowercase() || byte.is_ascii_digit() || byte == b'-');
    id_ok && !RESERVED.contains(&tool.id.as_str()) && tool.github.is_some() != tool.latest.is_some()
}

pub fn find<'a>(tools: &'a [Tool], id: &str) -> Option<&'a Tool> {
    let id = id.to_ascii_lowercase();
    tools.iter().find(|tool| tool.id == id)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_tool_has_one_source_and_a_plain_id() {
        let text = r#"{"tools":[
            {"id":"a","name":"A","github":"o/a"},
            {"id":"b","name":"B","latest":"x/latest.txt"},
            {"id":"c","name":"C"},
            {"id":"d","name":"D","github":"o/d","latest":"x"},
            {"id":"../e","name":"E","github":"o/e"}
        ]}"#;
        let tools = parse(text).unwrap();
        assert_eq!(tools.iter().map(|tool| tool.id.as_str()).collect::<Vec<_>>(), ["a", "b"]);
    }

    #[test]
    fn an_id_is_found_in_any_case_and_never_taken_as_an_address() {
        let tools = parse(r#"{"tools":[{"id":"photocraft","name":"PhotoCraft","github":"storytold/photocraft"}]}"#).unwrap();
        assert!(find(&tools, "PhotoCraft").is_some());
        assert!(find(&tools, "storytold/photocraft").is_none());
    }

    #[test]
    fn the_list_of_the_site_is_valid() {
        let text = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/tools.json")).unwrap();
        let raw: serde_json::Value = serde_json::from_str(&text).unwrap();
        assert_eq!(parse(&text).unwrap().len(), raw["tools"].as_array().unwrap().len());
    }
}
