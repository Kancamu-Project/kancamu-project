use crate::catalog::Tool;
use crate::release::{Asset, Release};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Arch {
    X64,
    X86,
    Arm64,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    Portable,
    Msi,
    Program,
}

impl Kind {
    pub fn label(self) -> &'static str {
        match self {
            Self::Portable => "portable",
            Self::Msi => "msi",
            Self::Program => "program",
        }
    }

    pub fn from_label(label: &str) -> Option<Self> {
        [Self::Portable, Self::Msi, Self::Program].into_iter().find(|kind| kind.label() == label)
    }
}

pub fn current_arch() -> Arch {
    if cfg!(target_arch = "aarch64") {
        Arch::Arm64
    } else if cfg!(target_arch = "x86") {
        Arch::X86
    } else {
        Arch::X64
    }
}

pub fn key() -> &'static str {
    if current_arch() == Arch::Arm64 { "windows-arm64" } else { "windows-x64" }
}

#[cfg(windows)]
pub fn hide(command: &mut std::process::Command) {
    use std::os::windows::process::CommandExt;
    const CREATE_NEW_PROCESS_GROUP: u32 = 0x0000_0200;
    const CREATE_NO_WINDOW: u32 = 0x0800_0000;
    command.creation_flags(CREATE_NO_WINDOW | CREATE_NEW_PROCESS_GROUP);
}

#[cfg(not(windows))]
pub fn hide(_command: &mut std::process::Command) {}

#[cfg(windows)]
pub fn spawn_detached(exe: &std::path::Path, arguments: &[String]) -> Result<(), String> {
    use std::os::windows::ffi::OsStrExt;

    #[repr(C)]
    struct StartupInfo {
        size: u32,
        reserved: *mut u16,
        desktop: *mut u16,
        title: *mut u16,
        x: u32,
        y: u32,
        width: u32,
        height: u32,
        columns: u32,
        rows: u32,
        fill: u32,
        flags: u32,
        show: u16,
        reserved_two: u16,
        reserved_three: *mut u8,
        input: isize,
        output: isize,
        error: isize,
    }

    #[repr(C)]
    struct ProcessInformation {
        process: isize,
        thread: isize,
        process_id: u32,
        thread_id: u32,
    }

    unsafe extern "system" {
        fn CreateProcessW(application: *const u16, command: *mut u16, process: *const u8, thread: *const u8, inherit: i32, flags: u32, environment: *const u8, directory: *const u16, startup: *const StartupInfo, information: *mut ProcessInformation) -> i32;
        fn CloseHandle(handle: isize) -> i32;
    }

    const CREATE_NEW_PROCESS_GROUP: u32 = 0x0000_0200;
    const CREATE_NO_WINDOW: u32 = 0x0800_0000;

    let quote = |text: &str| -> Result<String, String> { if text.contains('"') { Err("an argument has a quote".to_string()) } else { Ok(format!("\"{text}\"")) } };
    let mut line = quote(&exe.to_string_lossy())?;
    for argument in arguments {
        line.push(' ');
        line.push_str(&quote(argument)?);
    }
    let mut command: Vec<u16> = std::ffi::OsStr::new(&line).encode_wide().chain(std::iter::once(0)).collect();
    let startup = StartupInfo { size: std::mem::size_of::<StartupInfo>() as u32, reserved: std::ptr::null_mut(), desktop: std::ptr::null_mut(), title: std::ptr::null_mut(), x: 0, y: 0, width: 0, height: 0, columns: 0, rows: 0, fill: 0, flags: 0, show: 0, reserved_two: 0, reserved_three: std::ptr::null_mut(), input: 0, output: 0, error: 0 };
    let mut information = ProcessInformation { process: 0, thread: 0, process_id: 0, thread_id: 0 };
    let done = unsafe { CreateProcessW(std::ptr::null(), command.as_mut_ptr(), std::ptr::null(), std::ptr::null(), 0, CREATE_NO_WINDOW | CREATE_NEW_PROCESS_GROUP, std::ptr::null(), std::ptr::null(), &startup, &mut information) };
    if done == 0 {
        return Err(std::io::Error::last_os_error().to_string());
    }
    unsafe {
        CloseHandle(information.thread);
        CloseHandle(information.process);
    }
    Ok(())
}

#[cfg(not(windows))]
pub fn spawn_detached(exe: &std::path::Path, arguments: &[String]) -> Result<(), String> {
    std::process::Command::new(exe).args(arguments).stdin(std::process::Stdio::null()).stdout(std::process::Stdio::null()).stderr(std::process::Stdio::null()).spawn().map(|_| ()).map_err(|error| error.to_string())
}

pub fn open_address(address: &str) -> Result<(), String> {
    let mut command = if cfg!(windows) {
        let mut command = std::process::Command::new("rundll32");
        command.args(["url.dll,FileProtocolHandler", address]);
        command
    } else {
        let mut command = std::process::Command::new(if cfg!(target_os = "macos") { "open" } else { "xdg-open" });
        command.arg(address);
        command
    };
    command.stdin(std::process::Stdio::null()).stdout(std::process::Stdio::null()).stderr(std::process::Stdio::null());
    command.spawn().map(|_| ()).map_err(|error| error.to_string())
}

pub fn can_install() -> bool {
    cfg!(target_os = "windows")
}

fn arch_of(name: &str) -> Option<Arch> {
    let lower = name.to_ascii_lowercase();
    if lower.contains("x86_64") || lower.contains("x64") || lower.contains("amd64") {
        Some(Arch::X64)
    } else if lower.contains("arm64") || lower.contains("aarch64") {
        Some(Arch::Arm64)
    } else if lower.contains("x86") || lower.contains("i686") {
        Some(Arch::X86)
    } else {
        None
    }
}

fn compatible(arch: Arch) -> &'static [Arch] {
    match arch {
        Arch::X64 => &[Arch::X64, Arch::X86],
        Arch::X86 => &[Arch::X86],
        Arch::Arm64 => &[Arch::Arm64, Arch::X64, Arch::X86],
    }
}

fn belongs_to(name: &str, id: &str) -> bool {
    let plain = |text: &str| text.to_ascii_lowercase().replace(['-', '_', ' '], "");
    plain(name).starts_with(&plain(id))
}

fn kind_of(name: &str) -> Option<Kind> {
    let lower = name.to_ascii_lowercase();
    if lower.ends_with(".msi") {
        Some(Kind::Msi)
    } else if lower.ends_with(".zip") && lower.contains("portable") {
        Some(Kind::Portable)
    } else {
        None
    }
}

fn pick_github<'a>(assets: &'a [Asset], id: &str, arch: Arch) -> Option<(&'a Asset, Kind)> {
    for wanted in compatible(arch) {
        for kind in [Kind::Portable, Kind::Msi] {
            let found = assets.iter().find(|asset| {
                belongs_to(&asset.name, id) && !asset.name.to_ascii_lowercase().contains("linux") && kind_of(&asset.name) == Some(kind) && arch_of(&asset.name) == Some(*wanted)
            });
            if let Some(asset) = found {
                return Some((asset, kind));
            }
        }
    }
    None
}

pub fn pick<'a>(tool: &Tool, release: &'a Release) -> Option<(&'a Asset, Kind)> {
    if tool.github.is_some() {
        return pick_github(&release.assets, &tool.id, current_arch());
    }
    release.assets.first().map(|asset| (asset, Kind::Program))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn assets(names: &[&str]) -> Vec<Asset> {
        names.iter().map(|name| Asset { name: name.to_string(), size: 1, url: String::new(), sha256: None }).collect()
    }

    const NAMES: &[&str] = &[
        "photocraft-0.5.0-linux-x86_64.AppImage",
        "photocraft-0.5.0-macos-arm64.dmg",
        "photocraft-0.5.0-windows-x64.msi",
        "photocraft-0.5.0-windows-x64-portable.zip",
        "photocraft-0.5.0-windows-x86.msi",
        "SHA256SUMS.txt",
    ];

    #[test]
    fn portable_is_preferred_because_it_needs_no_administrator() {
        let list = assets(NAMES);
        let (asset, kind) = pick_github(&list, "photocraft", Arch::X64).unwrap();
        assert_eq!((asset.name.as_str(), kind), ("photocraft-0.5.0-windows-x64-portable.zip", Kind::Portable));
    }

    #[test]
    fn an_msi_is_used_when_there_is_no_portable_build() {
        let list = assets(&NAMES[2..3]);
        assert_eq!(pick_github(&list, "photocraft", Arch::X64).unwrap().1, Kind::Msi);
    }

    #[test]
    fn windows_on_arm_runs_the_x64_build_but_x64_never_takes_arm() {
        let list = assets(&["photocraft-0.5.0-windows-x64.msi"]);
        assert!(pick_github(&list, "photocraft", Arch::Arm64).is_some());
        let arm_only = assets(&["photocraft-0.5.0-windows-arm64.msi"]);
        assert!(pick_github(&arm_only, "photocraft", Arch::X64).is_none());
    }

    #[test]
    fn another_tool_with_a_similar_name_is_not_taken() {
        let list = assets(&["photocraft-0.5.0-windows-x64.msi"]);
        assert!(pick_github(&list, "pdfcraft", Arch::X64).is_none());
    }

    #[test]
    fn a_file_of_the_site_is_a_program() {
        let tool = Tool { id: "a".into(), name: "A".into(), description: String::new(), github: None, latest: Some("x".into()), service: None };
        let release = Release { version: "1.0.0".into(), assets: assets(&["a.exe"]) };
        assert_eq!(pick(&tool, &release).unwrap().1, Kind::Program);
    }
}
