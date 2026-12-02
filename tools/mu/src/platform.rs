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
    Installer,
    Program,
}

impl Kind {
    pub fn label(self) -> &'static str {
        match self {
            Self::Portable => "portable",
            Self::Msi => "msi",
            Self::Installer => "installer",
            Self::Program => "program",
        }
    }

    pub fn from_label(label: &str) -> Option<Self> {
        [Self::Portable, Self::Msi, Self::Installer, Self::Program].into_iter().find(|kind| kind.label() == label)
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
    let kind = Kind::from_label(tool.kind.as_deref().unwrap_or("program")).filter(|kind| matches!(kind, Kind::Installer | Kind::Program))?;
    release.assets.first().map(|asset| (asset, kind))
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
    fn the_kind_of_a_file_of_the_site_comes_from_the_list() {
        let tool = |kind: &str| Tool { id: "a".into(), name: "A".into(), description: String::new(), github: None, latest: Some("x".into()), kind: Some(kind.into()), exe: None, uninstall: None, terminal: false };
        let release = Release { version: "1.0.0".into(), assets: assets(&["a.exe"]) };
        assert_eq!(pick(&tool("installer"), &release).unwrap().1, Kind::Installer);
        assert_eq!(pick(&tool("program"), &release).unwrap().1, Kind::Program);
        assert!(pick(&tool("msi"), &release).is_none());
    }
}
