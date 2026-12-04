use std::path::Path;

pub fn on(exe: &Path) -> Result<(), String> {
    system::on(exe)
}

pub fn off() -> Result<(), String> {
    system::off()
}

pub fn is_on() -> bool {
    system::is_on()
}

pub fn path_add(exe: &Path) -> Result<(), String> {
    system::path_add(exe)
}

pub fn path_remove(exe: &Path) -> Result<(), String> {
    system::path_remove(exe)
}

pub fn in_path(exe: &Path) -> bool {
    system::in_path(exe)
}

#[cfg(windows)]
mod system {
    use std::path::Path;
    use std::process::{Command, Stdio};

    const KEY: &str = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run";
    const VALUE: &str = "Kancamu Toolsmu";
    const PATH_ADD: &str = "$d = $env:MU_BIN; $items = @([Environment]::GetEnvironmentVariable('Path', 'User') -split ';' | Where-Object { $_ }); if ($items -notcontains $d) { [Environment]::SetEnvironmentVariable('Path', (($items + $d) -join ';'), 'User') }";
    const PATH_REMOVE: &str = "$d = $env:MU_BIN; $items = @([Environment]::GetEnvironmentVariable('Path', 'User') -split ';' | Where-Object { $_ -and $_.TrimEnd('\\') -ne $d }); [Environment]::SetEnvironmentVariable('Path', ($items -join ';'), 'User')";

    fn registry(arguments: &[&str]) -> Result<bool, String> {
        let mut command = Command::new("reg");
        command.args(arguments).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
        command.status().map(|status| status.success()).map_err(|error| error.to_string())
    }

    fn path_edit(script: &str, exe: &Path) -> Result<(), String> {
        let folder = exe.parent().ok_or("no folder for mu")?;
        let mut command = Command::new("powershell");
        command.args(["-NoProfile", "-NonInteractive", "-Command", script]).env("MU_BIN", folder).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
        command.status().map_err(|error| error.to_string()).and_then(|status| if status.success() { Ok(()) } else { Err("The PATH of your user could not be changed".to_string()) })
    }

    pub fn on(exe: &Path) -> Result<(), String> {
        let command = format!("\"{}\" start", exe.display());
        registry(&["add", KEY, "/v", VALUE, "/t", "REG_SZ", "/d", &command, "/f"])?.then_some(()).ok_or_else(|| "The entry that starts mu with the system could not be written".to_string())
    }

    pub fn off() -> Result<(), String> {
        registry(&["delete", KEY, "/v", VALUE, "/f"]).map(|_| ())
    }

    pub fn is_on() -> bool {
        registry(&["query", KEY, "/v", VALUE]).unwrap_or(false)
    }

    pub fn path_add(exe: &Path) -> Result<(), String> {
        path_edit(PATH_ADD, exe)
    }

    pub fn path_remove(exe: &Path) -> Result<(), String> {
        path_edit(PATH_REMOVE, exe)
    }

    pub fn in_path(exe: &Path) -> bool {
        let Some(folder) = exe.parent().and_then(|folder| std::fs::canonicalize(folder).ok()) else {
            return false;
        };
        std::env::var_os("PATH").is_some_and(|value| std::env::split_paths(&value).any(|item| std::fs::canonicalize(item).is_ok_and(|item| item == folder)))
    }
}

#[cfg(unix)]
mod system {
    use std::fs;
    use std::path::{Path, PathBuf};
    use std::process::{Command, Stdio};

    const LABEL: &str = "site.kancamu.toolsmu";
    const UNIT: &str = "toolsmu.service";
    const LINK: &str = "mu";

    fn home() -> Result<PathBuf, String> {
        std::env::var_os("HOME").map(PathBuf::from).ok_or_else(|| "HOME is not set".to_string())
    }

    fn succeeded(program: &str, arguments: &[&str]) -> bool {
        Command::new(program).args(arguments).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null()).status().is_ok_and(|status| status.success())
    }

    fn plist(home: &Path) -> PathBuf {
        home.join("Library/LaunchAgents").join(format!("{LABEL}.plist"))
    }

    fn unit(home: &Path) -> PathBuf {
        home.join(".config/systemd/user").join(UNIT)
    }

    fn desktop(home: &Path) -> PathBuf {
        home.join(".config/autostart/toolsmu.desktop")
    }

    fn bin(home: &Path) -> PathBuf {
        home.join(".local/bin")
    }

    pub fn escape(text: &str) -> String {
        text.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;")
    }

    pub fn plist_text(exe: &Path) -> String {
        format!(
            "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" \"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">\n<plist version=\"1.0\">\n<dict>\n  <key>Label</key>\n  <string>{LABEL}</string>\n  <key>ProgramArguments</key>\n  <array>\n    <string>{}</string>\n    <string>serve</string>\n  </array>\n  <key>RunAtLoad</key>\n  <true/>\n</dict>\n</plist>\n",
            escape(&exe.to_string_lossy())
        )
    }

    pub fn unit_text(exe: &Path) -> String {
        format!("[Unit]\nDescription=Toolsmu\n\n[Service]\nExecStart=\"{}\" serve\nRestart=on-failure\n\n[Install]\nWantedBy=default.target\n", exe.display())
    }

    pub fn desktop_text(exe: &Path) -> String {
        format!("[Desktop Entry]\nType=Application\nName=Toolsmu\nExec=\"{}\" serve\nTerminal=false\nX-GNOME-Autostart-enabled=true\n", exe.display())
    }

    fn write(path: &Path, text: &str) -> Result<(), String> {
        fs::create_dir_all(path.parent().ok_or("no folder for the file")?).map_err(|error| error.to_string())?;
        fs::write(path, text).map_err(|error| error.to_string())
    }

    pub fn on(exe: &Path) -> Result<(), String> {
        let home = home()?;
        if cfg!(target_os = "macos") {
            let file = plist(&home);
            write(&file, &plist_text(exe))?;
            let path = file.to_string_lossy().to_string();
            succeeded("launchctl", &["unload", &path]);
            return if succeeded("launchctl", &["load", "-w", &path]) { Ok(()) } else { Err("launchctl could not load the entry that starts mu with the system".to_string()) };
        }
        let file = unit(&home);
        write(&file, &unit_text(exe))?;
        if succeeded("systemctl", &["--user", "daemon-reload"]) && succeeded("systemctl", &["--user", "enable", UNIT]) {
            return Ok(());
        }
        let _ = fs::remove_file(&file);
        write(&desktop(&home), &desktop_text(exe))
    }

    pub fn off() -> Result<(), String> {
        let home = home()?;
        if cfg!(target_os = "macos") {
            let file = plist(&home);
            succeeded("launchctl", &["unload", "-w", &file.to_string_lossy()]);
            let _ = fs::remove_file(file);
            return Ok(());
        }
        succeeded("systemctl", &["--user", "disable", UNIT]);
        let _ = fs::remove_file(unit(&home));
        let _ = fs::remove_file(desktop(&home));
        succeeded("systemctl", &["--user", "daemon-reload"]);
        Ok(())
    }

    pub fn is_on() -> bool {
        let Ok(home) = home() else {
            return false;
        };
        plist(&home).exists() || unit(&home).exists() || desktop(&home).exists()
    }

    pub fn path_add(exe: &Path) -> Result<(), String> {
        let folder = bin(&home()?);
        fs::create_dir_all(&folder).map_err(|error| error.to_string())?;
        let link = folder.join(LINK);
        if link.symlink_metadata().is_ok() {
            fs::remove_file(&link).map_err(|error| error.to_string())?;
        }
        std::os::unix::fs::symlink(exe, &link).map_err(|error| error.to_string())?;
        if in_path(exe) { Ok(()) } else { Err(format!("{} is not in your PATH: add it in the profile of your shell", folder.display())) }
    }

    pub fn path_remove(exe: &Path) -> Result<(), String> {
        let link = bin(&home()?).join(LINK);
        if fs::read_link(&link).is_ok_and(|target| target == exe) {
            fs::remove_file(link).map_err(|error| error.to_string())?;
        }
        Ok(())
    }

    pub fn in_path(_exe: &Path) -> bool {
        let Ok(home) = home() else {
            return false;
        };
        let folder = bin(&home);
        std::env::var_os("PATH").is_some_and(|value| std::env::split_paths(&value).any(|item| item == folder))
    }
}

#[cfg(all(test, unix))]
mod tests {
    use super::system::{desktop_text, escape, plist_text, unit_text};
    use std::path::Path;

    #[test]
    fn the_entries_that_start_mu_name_the_program_and_serve() {
        let exe = Path::new("/home/a b/kancamu/toolsmu/bin/mu");
        assert!(plist_text(exe).contains("<string>/home/a b/kancamu/toolsmu/bin/mu</string>"));
        assert!(plist_text(exe).contains("<string>serve</string>"));
        assert!(unit_text(exe).contains("ExecStart=\"/home/a b/kancamu/toolsmu/bin/mu\" serve"));
        assert!(desktop_text(exe).contains("Exec=\"/home/a b/kancamu/toolsmu/bin/mu\" serve"));
    }

    #[test]
    fn a_path_in_a_plist_is_escaped() {
        assert_eq!(escape("a&b<c>"), "a&amp;b&lt;c&gt;");
    }
}
