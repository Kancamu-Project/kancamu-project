use std::fs::{self, File};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{Duration, Instant};

use sha2::{Digest, Sha256};

use crate::catalog::Tool;
use crate::platform::{self, Kind};
use crate::release::{Asset, Release};
use crate::store::{self, Installed};

const MAX_DOWNLOAD: u64 = 2 * 1024 * 1024 * 1024;
const MAX_FILE: u64 = 4 * 1024 * 1024 * 1024;

pub type Progress<'a> = &'a dyn Fn(u64, u64);

pub fn expand(text: &str) -> String {
    let mut out = String::new();
    let mut rest = text;
    while let Some(start) = rest.find('%') {
        out.push_str(&rest[..start]);
        let after = &rest[start + 1..];
        match after.find('%') {
            Some(end) => {
                match std::env::var(&after[..end]) {
                    Ok(value) => out.push_str(&value),
                    Err(_) => out.push_str(&rest[start..start + end + 2]),
                }
                rest = &after[end + 1..];
            }
            None => {
                out.push_str(&rest[start..]);
                rest = "";
            }
        }
    }
    out.push_str(rest);
    out
}

pub fn install(tool: &Tool, release: &Release, previous: Option<&Installed>, progress: Progress) -> Result<Installed, String> {
    if !platform::can_install() {
        return Err("Installing works on Windows only for now".to_string());
    }
    let (asset, kind) = platform::pick(tool, release).ok_or("This release has no build for this computer")?;
    let hash = asset.sha256.as_deref().ok_or("The release publishes no checksum, so it is not installed")?;
    let version = release.version.clone();

    let cache = store::root().join("downloads");
    fs::create_dir_all(&cache).map_err(|error| error.to_string())?;
    let file = cache.join(safe_file_name(&asset.name));
    download(&crate::release::agent(), asset, &file, hash, progress)?;

    let installed = match kind {
        Kind::Portable => install_portable(tool, &version, &file),
        Kind::Msi => install_msi(tool, &version, &file),
        Kind::Installer => install_installer(tool, &version, &file),
        Kind::Program => install_program(tool, &version, &file, &asset.name),
    };
    if kind != Kind::Msi {
        let _ = fs::remove_file(&file);
    }
    let installed = installed?;
    if let Some(old) = previous {
        remove_old(old, &installed);
    }
    Ok(installed)
}

pub fn uninstall(tool: &Tool, installed: &Installed) -> Result<(), String> {
    match Kind::from_label(&installed.kind) {
        Some(Kind::Portable | Kind::Program) => {
            if let Some(dir) = &installed.dir {
                fs::remove_dir_all(dir).or_else(|error| if Path::new(dir).exists() { Err(error) } else { Ok(()) }).map_err(|error| error.to_string())?;
                if let Some(parent) = Path::new(dir).parent().filter(|parent| parent.ends_with(&tool.id)) {
                    let _ = fs::remove_dir(parent);
                }
            }
            Ok(())
        }
        Some(Kind::Msi) => {
            let package = installed.package.as_deref().ok_or("The installer file is gone, remove it from Apps in Windows")?;
            run_wait("msiexec", &["/x", package, "/passive", "/norestart"])
        }
        Some(Kind::Installer) => {
            let path = tool.uninstall.as_deref().map(expand).filter(|path| Path::new(path).exists()).ok_or("The uninstaller was not found, remove it from Apps in Windows")?;
            run_wait(&path, &[])
        }
        None => Err("Unknown kind of installation".to_string()),
    }
}

pub fn program_of(tool: &Tool, installed: &Installed) -> Option<PathBuf> {
    let from_list = tool.exe.as_deref().map(expand).map(PathBuf::from);
    installed.exe.as_deref().map(PathBuf::from).filter(|path| path.exists()).or(from_list.filter(|path| path.exists()))
}

pub fn launch(tool: &Tool, installed: &Installed, arguments: &[String]) -> Result<i32, String> {
    let exe = program_of(tool, installed).ok_or("The program was not found, install it again")?;
    let mut command = Command::new(&exe);
    command.args(arguments);
    if let Some(dir) = exe.parent() {
        command.current_dir(dir);
    }
    if tool.terminal {
        return command.status().map(|status| status.code().unwrap_or(1)).map_err(|error| error.to_string());
    }
    command.spawn().map(|_| 0).map_err(|error| error.to_string())
}

fn safe_file_name(name: &str) -> String {
    name.chars().map(|c| if c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_') { c } else { '_' }).collect()
}

pub fn download(agent: &ureq::Agent, asset: &Asset, destination: &Path, expected: &str, progress: Progress) -> Result<(), String> {
    let response = agent.get(&asset.url).call().map_err(|error| error.to_string())?;
    let total = response.header("Content-Length").and_then(|value| value.parse::<u64>().ok()).unwrap_or(asset.size);
    if total > MAX_DOWNLOAD {
        return Err("The download is larger than allowed".to_string());
    }
    let partial = destination.with_extension("part");
    match copy_checked(response.into_reader(), &partial, expected, total, progress) {
        Ok(()) => {
            let _ = fs::remove_file(destination);
            fs::rename(&partial, destination).map_err(|error| error.to_string())
        }
        Err(error) => {
            let _ = fs::remove_file(&partial);
            Err(error)
        }
    }
}

fn copy_checked(reader: impl Read, partial: &Path, expected: &str, total: u64, progress: Progress) -> Result<(), String> {
    let mut reader = reader.take(MAX_DOWNLOAD + 1);
    let mut file = File::create(partial).map_err(|error| error.to_string())?;
    let mut hasher = Sha256::new();
    let mut buffer = vec![0u8; 64 * 1024];
    let mut done = 0u64;
    let mut last: Option<Instant> = None;
    loop {
        let count = reader.read(&mut buffer).map_err(|error| error.to_string())?;
        if count == 0 {
            break;
        }
        done += count as u64;
        if done > MAX_DOWNLOAD {
            return Err("The download is larger than allowed".to_string());
        }
        hasher.update(&buffer[..count]);
        file.write_all(&buffer[..count]).map_err(|error| error.to_string())?;
        if last.is_none_or(|at| at.elapsed() >= Duration::from_millis(100)) {
            progress(done, total);
            last = Some(Instant::now());
        }
    }
    progress(done, total.max(done));
    file.flush().map_err(|error| error.to_string())?;
    let actual = hasher.finalize().iter().map(|byte| format!("{byte:02x}")).collect::<String>();
    if actual.eq_ignore_ascii_case(expected) { Ok(()) } else { Err("The checksum does not match, the file was discarded".to_string()) }
}

fn app_dir(tool: &Tool, version: &str) -> PathBuf {
    store::root().join("apps").join(&tool.id).join(safe_file_name(version))
}

fn install_portable(tool: &Tool, version: &str, file: &Path) -> Result<Installed, String> {
    let target = app_dir(tool, version);
    if target.exists() {
        fs::remove_dir_all(&target).map_err(|error| error.to_string())?;
    }
    fs::create_dir_all(&target).map_err(|error| error.to_string())?;
    if let Err(error) = extract(file, &target) {
        let _ = fs::remove_dir_all(&target);
        return Err(error);
    }
    let exe = find_exe(&target, tool);
    Ok(Installed { version: version.to_string(), kind: Kind::Portable.label().to_string(), dir: Some(path_text(&target)), exe: exe.map(|path| path_text(&path)), package: None })
}

fn install_program(tool: &Tool, version: &str, file: &Path, name: &str) -> Result<Installed, String> {
    let target = app_dir(tool, version);
    fs::create_dir_all(&target).map_err(|error| error.to_string())?;
    let exe = target.join(safe_file_name(name));
    fs::copy(file, &exe).map_err(|error| error.to_string())?;
    Ok(Installed { version: version.to_string(), kind: Kind::Program.label().to_string(), dir: Some(path_text(&target)), exe: Some(path_text(&exe)), package: None })
}

fn install_installer(tool: &Tool, version: &str, file: &Path) -> Result<Installed, String> {
    run_wait(&path_text(file), &[])?;
    let exe = tool.exe.as_deref().map(expand);
    Ok(Installed { version: version.to_string(), kind: Kind::Installer.label().to_string(), dir: None, exe, package: None })
}

fn install_msi(tool: &Tool, version: &str, file: &Path) -> Result<Installed, String> {
    run_wait("msiexec", &["/i", &path_text(file), "/passive", "/norestart"])?;
    let root = std::env::var_os("ProgramFiles").map(PathBuf::from).unwrap_or_default().join("ArtCraft");
    let exe = [root.join(&tool.name), root.clone()].iter().find(|dir| dir.is_dir()).and_then(|dir| find_exe(dir, tool));
    Ok(Installed { version: version.to_string(), kind: Kind::Msi.label().to_string(), dir: None, exe: exe.map(|path| path_text(&path)), package: Some(path_text(file)) })
}

fn run_wait(program: &str, arguments: &[&str]) -> Result<(), String> {
    let status = Command::new(program).args(arguments).status().map_err(|error| error.to_string())?;
    match status.code() {
        Some(0 | 3010) => Ok(()),
        Some(1602 | 1223) => Err("Cancelled".to_string()),
        Some(code) => Err(format!("The installer stopped with code {code}")),
        None => Err("The installer was stopped".to_string()),
    }
}

fn extract(file: &Path, target: &Path) -> Result<(), String> {
    let mut archive = zip::ZipArchive::new(File::open(file).map_err(|error| error.to_string())?).map_err(|error| error.to_string())?;
    let mut written = 0u64;
    for index in 0..archive.len() {
        let mut entry = archive.by_index(index).map_err(|error| error.to_string())?;
        let relative = entry.enclosed_name().ok_or("The archive has a path that leaves its folder")?;
        let out = target.join(relative);
        if entry.is_dir() {
            fs::create_dir_all(&out).map_err(|error| error.to_string())?;
            continue;
        }
        if let Some(parent) = out.parent() {
            fs::create_dir_all(parent).map_err(|error| error.to_string())?;
        }
        let mut output = File::create(&out).map_err(|error| error.to_string())?;
        written += std::io::copy(&mut (&mut entry).take(MAX_FILE), &mut output).map_err(|error| error.to_string())?;
        if written > MAX_FILE {
            return Err("The archive is larger than allowed".to_string());
        }
    }
    Ok(())
}

fn find_exe(dir: &Path, tool: &Tool) -> Option<PathBuf> {
    let plain = |text: &str| text.to_ascii_lowercase().replace(['-', '_', ' '], "");
    let wanted = [plain(&tool.id), plain(&tool.name)];
    let mut found = Vec::new();
    collect_exe(dir, 0, &mut found);
    let named = found.iter().find(|path| path.file_stem().and_then(|stem| stem.to_str()).is_some_and(|stem| wanted.contains(&plain(stem))));
    if let Some(path) = named {
        return Some(path.clone());
    }
    found.into_iter().max_by_key(|path| fs::metadata(path).map_or(0, |meta| meta.len()))
}

fn collect_exe(dir: &Path, depth: usize, found: &mut Vec<PathBuf>) {
    let Ok(entries) = fs::read_dir(dir) else {
        return;
    };
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_dir() {
            if depth < 3 {
                collect_exe(&path, depth + 1, found);
            }
        } else if path.extension().is_some_and(|extension| extension.eq_ignore_ascii_case("exe")) {
            found.push(path);
        }
    }
}

fn remove_old(old: &Installed, new: &Installed) {
    if matches!(Kind::from_label(&old.kind), Some(Kind::Portable | Kind::Program)) && old.dir != new.dir {
        if let Some(dir) = &old.dir {
            let _ = fs::remove_dir_all(dir);
        }
    }
}

fn path_text(path: &Path) -> String {
    path.to_string_lossy().into_owned()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temporary(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("mu-test-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    fn tool(id: &str, name: &str) -> Tool {
        Tool { id: id.into(), name: name.into(), description: String::new(), github: Some(format!("o/{id}")), latest: None, kind: None, exe: None, uninstall: None, terminal: false, service: None }
    }

    #[test]
    fn a_download_with_another_checksum_is_discarded() {
        let dir = temporary("hash");
        let partial = dir.join("a.part");
        let good = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
        assert!(copy_checked(&b"abc"[..], &partial, good, 3, &|_, _| {}).is_ok());
        assert!(copy_checked(&b"abd"[..], &partial, good, 3, &|_, _| {}).is_err());
    }

    #[test]
    fn the_progress_grows_and_ends_with_the_whole_size() {
        let dir = temporary("progress");
        let data = vec![7u8; 300_000];
        let hash: String = Sha256::digest(&data).iter().map(|byte| format!("{byte:02x}")).collect();
        let seen = std::cell::RefCell::new(Vec::new());
        copy_checked(&data[..], &dir.join("p.part"), &hash, data.len() as u64, &|done, total| seen.borrow_mut().push((done, total))).unwrap();
        let seen = seen.borrow();
        assert!(seen.windows(2).all(|pair| pair[0].0 <= pair[1].0));
        assert_eq!(seen.last().copied(), Some((300_000, 300_000)));
    }

    #[test]
    fn an_archive_cannot_write_outside_its_folder() {
        let dir = temporary("zip");
        let archive = dir.join("bad.zip");
        let mut writer = zip::ZipWriter::new(File::create(&archive).unwrap());
        writer.start_file("../escape.txt", zip::write::SimpleFileOptions::default()).unwrap();
        writer.write_all(b"x").unwrap();
        writer.finish().unwrap();
        let target = dir.join("out");
        fs::create_dir_all(&target).unwrap();
        assert!(extract(&archive, &target).is_err());
        assert!(!dir.join("escape.txt").exists());
    }

    #[test]
    fn the_program_named_like_the_tool_is_found() {
        let dir = temporary("exe");
        fs::create_dir_all(dir.join("bin")).unwrap();
        fs::write(dir.join("bin").join("PhotoCraft.exe"), b"1").unwrap();
        fs::write(dir.join("helper.exe"), b"larger helper file").unwrap();
        assert_eq!(find_exe(&dir, &tool("photocraft", "PhotoCraft")).unwrap().file_name().unwrap(), "PhotoCraft.exe");
    }

    #[test]
    fn variables_of_the_system_are_expanded_and_unknown_ones_are_kept() {
        unsafe { std::env::set_var("MU_TEST_FOLDER", "C:/x") };
        assert_eq!(expand("%MU_TEST_FOLDER%/a.exe"), "C:/x/a.exe");
        assert_eq!(expand("%MU_NOT_SET_AT_ALL%/a"), "%MU_NOT_SET_AT_ALL%/a");
        assert_eq!(expand("100%"), "100%");
    }
}
