use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

use crate::{platform, serve, store};

const AUTOSTART_KEY: &str = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run";
const AUTOSTART_VALUE: &str = "Kancamu Hubmu";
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

fn registry(arguments: &[&str]) -> Result<bool, String> {
    if !platform::can_install() {
        return Err("The start with the system works on Windows only for now".to_string());
    }
    let mut command = Command::new("reg");
    command.args(arguments).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
    command.status().map(|status| status.success()).map_err(|error| error.to_string())
}

pub fn autostart_on(exe: &Path) -> Result<(), String> {
    let command = format!("\"{}\" start", exe.display());
    registry(&["add", AUTOSTART_KEY, "/v", AUTOSTART_VALUE, "/t", "REG_SZ", "/d", &command, "/f"])?.then_some(()).ok_or_else(|| "The entry that starts mu with the system could not be written".to_string())
}

pub fn autostart_off() -> Result<(), String> {
    registry(&["delete", AUTOSTART_KEY, "/v", AUTOSTART_VALUE, "/f"]).map(|_| ())
}

const PATH_ADD: &str = "$d = $env:MU_BIN; $items = @([Environment]::GetEnvironmentVariable('Path', 'User') -split ';' | Where-Object { $_ }); if ($items -notcontains $d) { [Environment]::SetEnvironmentVariable('Path', (($items + $d) -join ';'), 'User') }";
const PATH_REMOVE: &str = "$d = $env:MU_BIN; $items = @([Environment]::GetEnvironmentVariable('Path', 'User') -split ';' | Where-Object { $_ -and $_.TrimEnd('\\') -ne $d }); [Environment]::SetEnvironmentVariable('Path', ($items -join ';'), 'User')";

fn path_edit(script: &str, folder: &Path) -> Result<(), String> {
    if !platform::can_install() {
        return Err("The PATH is changed on Windows only for now".to_string());
    }
    let mut command = Command::new("powershell");
    command.args(["-NoProfile", "-NonInteractive", "-Command", script]).env("MU_BIN", folder).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
    command.status().map_err(|error| error.to_string()).and_then(|status| if status.success() { Ok(()) } else { Err("The PATH of your user could not be changed".to_string()) })
}

pub fn path_add(folder: &Path) -> Result<(), String> {
    path_edit(PATH_ADD, folder)
}

pub fn path_remove(folder: &Path) -> Result<(), String> {
    path_edit(PATH_REMOVE, folder)
}

pub fn in_path(folder: &Path) -> bool {
    std::env::var_os("PATH").is_some_and(|value| std::env::split_paths(&value).any(|item| same_file(&item, folder)))
}

pub fn autostart_is_on() -> bool {
    registry(&["query", AUTOSTART_KEY, "/v", AUTOSTART_VALUE]).unwrap_or(false)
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
    pub port: u16,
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
    let autostart = autostart_on(&target);
    let path = path_add(target.parent().ok_or("no folder for mu")?);
    let port = start(&target, extra)?;
    Ok(Setup { port, autostart, path })
}

pub fn remove() -> Result<bool, String> {
    stop()?;
    autostart_off().ok();
    let target = program();
    if let Some(folder) = target.parent() {
        path_remove(folder).ok();
    }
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
