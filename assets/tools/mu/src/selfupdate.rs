use std::fs;
use std::path::PathBuf;

use crate::catalog::Tool;
use crate::install::{self, Progress};
use crate::platform;
use crate::release::{self, Release};
use crate::store;

pub const LATEST: &str = "assets/tools/mu/latest.txt";

fn itself() -> Tool {
    Tool { id: "mu".into(), name: "mu".into(), description: String::new(), github: None, latest: Some(LATEST.into()), kind: Some("program".into()), exe: None, uninstall: None, terminal: true }
}

fn current() -> Result<PathBuf, String> {
    std::env::current_exe().map_err(|error| error.to_string())
}

pub fn latest(agent: &ureq::Agent) -> Result<Release, String> {
    release::fetch(agent, &itself())
}

pub fn clean() {
    if let Ok(exe) = current() {
        let _ = fs::remove_file(exe.with_extension("old"));
    }
}

pub fn apply(agent: &ureq::Agent, release: &Release, progress: Progress) -> Result<(), String> {
    if !platform::can_install() {
        return Err("Updating works on Windows only for now".to_string());
    }
    let exe = current()?;
    if exe.parent() != Some(store::root().as_path()) {
        return Err(format!("mu was not installed in {}, so it does not replace itself here", store::root().display()));
    }
    let (asset, _) = platform::pick(&itself(), release).ok_or("This release has no build for this computer")?;
    let hash = asset.sha256.as_deref().ok_or("The release publishes no checksum, so it is not installed")?;
    let cache = store::root().join("downloads");
    fs::create_dir_all(&cache).map_err(|error| error.to_string())?;
    let file = cache.join("mu-new.exe");
    install::download(agent, asset, &file, hash, progress)?;
    let old = exe.with_extension("old");
    let _ = fs::remove_file(&old);
    fs::rename(&exe, &old).map_err(|error| error.to_string())?;
    if let Err(error) = fs::rename(&file, &exe) {
        let _ = fs::rename(&old, &exe);
        return Err(error.to_string());
    }
    Ok(())
}
