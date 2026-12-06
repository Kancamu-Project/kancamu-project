use crate::guard::display;
use serde_json::{json, Value};
use std::fs;
use std::path::{Path, PathBuf};

const BROWSE_LIMIT: usize = 1000;

pub fn home() -> Option<PathBuf> {
    ["USERPROFILE", "HOME"].iter().filter_map(|name| std::env::var_os(name)).map(PathBuf::from).find(|path| path.is_dir())
}

pub fn data_folder() -> Option<PathBuf> {
    home().map(|home| home.join("kancamu").join("getmu"))
}

pub fn read(name: &str) -> Option<Value> {
    let text = fs::read_to_string(data_folder()?.join(name)).ok()?;
    serde_json::from_str(&text).ok()
}

pub fn write(name: &str, value: &Value) {
    let Some(folder) = data_folder() else { return };
    if fs::create_dir_all(&folder).is_err() {
        return;
    }
    let target = folder.join(name);
    let temporary = folder.join(format!("{name}.tmp"));
    if fs::write(&temporary, value.to_string()).is_ok() {
        let _ = fs::rename(&temporary, &target);
    }
}

pub fn default_folder() -> Option<PathBuf> {
    let downloads = home()?.join("Downloads");
    downloads.is_dir().then_some(downloads)
}

fn places() -> Vec<Value> {
    let mut found = Vec::new();
    if let Some(home) = home() {
        found.push(json!({ "name": "Home", "path": display(&home) }));
        for name in ["Desktop", "Documents", "Downloads"] {
            let folder = home.join(name);
            if folder.is_dir() {
                found.push(json!({ "name": name, "path": display(&folder) }));
            }
        }
    }
    if cfg!(windows) {
        for letter in 'A'..='Z' {
            let drive = format!("{letter}:\\");
            if Path::new(&drive).exists() {
                found.push(json!({ "name": format!("{letter}:"), "path": drive }));
            }
        }
    } else {
        found.push(json!({ "name": "/", "path": "/" }));
    }
    found
}

pub fn browse(requested: &str) -> Result<Value, (u16, String)> {
    let places = places();
    if requested.is_empty() {
        return Ok(json!({ "path": "", "parent": null, "entries": [], "places": places }));
    }
    if requested.contains('\0') || !Path::new(requested).is_absolute() {
        return Err((400, "the path must be a whole path of a folder".to_string()));
    }
    let real = fs::canonicalize(requested).map_err(|_| (404, "no such folder".to_string()))?;
    if !real.is_dir() {
        return Err((400, "it is not a folder".to_string()));
    }
    let reader = fs::read_dir(&real).map_err(|error| (403, format!("the folder cannot be read: {error}")))?;
    let mut folders: Vec<(String, String)> = reader
        .filter_map(Result::ok)
        .filter_map(|entry| {
            let name = entry.file_name().to_string_lossy().to_string();
            if name.starts_with('.') || name.starts_with('$') {
                return None;
            }
            let path = entry.path();
            fs::metadata(&path).ok()?.is_dir().then(|| (name, display(&path)))
        })
        .collect();
    folders.sort_by(|a, b| a.0.to_lowercase().cmp(&b.0.to_lowercase()));
    let truncated = folders.len() > BROWSE_LIMIT;
    folders.truncate(BROWSE_LIMIT);
    Ok(json!({
        "path": display(&real),
        "parent": real.parent().map(display),
        "entries": folders.iter().map(|(name, path)| json!({ "name": name, "path": path })).collect::<Vec<_>>(),
        "truncated": truncated,
        "places": places,
    }))
}
