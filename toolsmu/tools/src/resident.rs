use std::fs;
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};

use crate::{autostart, platform, serve, store};

const WAIT: Duration = Duration::from_secs(30);
const STEP: Duration = Duration::from_millis(150);

pub fn program() -> PathBuf {
    store::root().join("bin").join(if cfg!(windows) { "mu.exe" } else { "mu" })
}

fn same_file(first: &Path, second: &Path) -> bool {
    match (fs::canonicalize(first), fs::canonicalize(second)) {
        (Ok(first), Ok(second)) => first == second,
        _ => false,
    }
}

fn wait_for(mut condition: impl FnMut() -> bool) -> bool {
    let began = Instant::now();
    while began.elapsed() < WAIT {
        if condition() {
            return true;
        }
        std::thread::sleep(STEP);
    }
    condition()
}

pub fn autostart_is_on() -> bool {
    autostart::is_on()
}

pub fn in_path() -> bool {
    autostart::in_path(&program())
}

pub fn start(exe: &Path, extra: &[String]) -> Result<u16, String> {
    if let Some(port) = serve::running_port() {
        return Ok(port);
    }
    let mut arguments = vec!["serve".to_string()];
    for origin in extra {
        arguments.push("--origin".to_string());
        arguments.push(origin.clone());
    }
    platform::spawn_detached(exe, &arguments)?;
    let mut found = None;
    wait_for(|| {
        found = serve::running_port();
        found.is_some()
    });
    found.ok_or_else(|| "mu did not start".to_string())
}

pub fn stop() -> Result<bool, String> {
    let Some(port) = serve::running_port() else {
        return Ok(false);
    };
    serve::stop(port)?;
    wait_for(|| serve::running_port().is_none());
    Ok(true)
}

pub struct Setup {
    pub autostart: Result<(), String>,
    pub path: Result<(), String>,
}

pub fn setup(extra: &[String]) -> Result<Setup, String> {
    let current = std::env::current_exe().map_err(|error| error.to_string())?;
    let target = program();
    stop()?;
    if !same_file(&current, &target) {
        fs::create_dir_all(target.parent().ok_or("no folder for mu")?).map_err(|error| error.to_string())?;
        let partial = target.with_extension("part");
        fs::copy(&current, &partial).map_err(|error| error.to_string())?;
        let _ = fs::remove_file(&target);
        fs::rename(&partial, &target).map_err(|error| error.to_string())?;
    }
    let autostart = autostart::on(&target);
    let path = autostart::path_add(&target);
    start(&target, extra)?;
    Ok(Setup { autostart, path })
}

pub fn remove() -> Result<bool, String> {
    stop()?;
    autostart::off().ok();
    let target = program();
    autostart::path_remove(&target).ok();
    if !target.exists() {
        return Ok(true);
    }
    match fs::remove_file(&target) {
        Ok(()) => Ok(true),
        Err(_) if std::env::current_exe().is_ok_and(|current| same_file(&current, &target)) => Ok(false),
        Err(error) => Err(error.to_string()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_resident_program_is_in_the_folder_of_mu() {
        let path = program();
        assert!(path.starts_with(store::root()));
        assert!(path.parent().unwrap().ends_with("bin"));
    }

    #[test]
    fn a_file_is_the_same_as_itself_and_not_the_same_as_a_missing_one() {
        let exe = std::env::current_exe().unwrap();
        assert!(same_file(&exe, &exe));
        assert!(!same_file(&exe, Path::new("no-such-file")));
    }
}
