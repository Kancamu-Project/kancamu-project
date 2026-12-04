use std::collections::BTreeMap;
use std::fs;
use std::path::PathBuf;

use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct Installed {
    pub version: String,
    pub kind: String,
    pub dir: Option<String>,
    pub exe: Option<String>,
    pub package: Option<String>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
pub struct State {
    pub installed: BTreeMap<String, Installed>,
}

pub fn root() -> PathBuf {
    if let Some(path) = std::env::var_os("TOOLSMU_HOME").filter(|path| !path.is_empty()) {
        return PathBuf::from(path);
    }
    let home = std::env::var_os("USERPROFILE").or_else(|| std::env::var_os("HOME")).map(PathBuf::from).unwrap_or_else(std::env::temp_dir);
    home.join("kancamu").join("toolsmu")
}

pub fn load() -> State {
    fs::read_to_string(root().join("state.json")).ok().and_then(|text| serde_json::from_str(&text).ok()).unwrap_or_default()
}

pub fn save(state: &State) -> Result<(), String> {
    let dir = root();
    fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    let text = serde_json::to_string_pretty(state).map_err(|error| error.to_string())?;
    let temporary = dir.join("state.json.tmp");
    fs::write(&temporary, text).map_err(|error| error.to_string())?;
    fs::rename(&temporary, dir.join("state.json")).map_err(|error| error.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_state_survives_being_saved_and_loaded() {
        let dir = std::env::temp_dir().join(format!("mu-test-store-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        unsafe { std::env::set_var("TOOLSMU_HOME", &dir) };
        let mut state = State::default();
        state.installed.insert("a".to_string(), Installed { version: "1.0.0".to_string(), kind: "portable".to_string(), dir: None, exe: Some("x.exe".to_string()), package: None });
        save(&state).unwrap();
        assert_eq!(load().installed["a"].version, "1.0.0");
        assert_eq!(root(), dir);
    }
}
