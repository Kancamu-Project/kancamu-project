use std::fs;
use std::io;
use std::net::{IpAddr, Ipv4Addr, Ipv6Addr, SocketAddr, ToSocketAddrs};
use std::path::{Path, PathBuf};

const URL_LIMIT: usize = 2048;
const NAME_LIMIT: usize = 150;
const RESERVED: &[&str] = &["con", "prn", "aux", "nul", "com1", "com2", "com3", "com4", "com5", "com6", "com7", "com8", "com9", "lpt1", "lpt2", "lpt3", "lpt4", "lpt5", "lpt6", "lpt7", "lpt8", "lpt9"];
const FALLBACK_NAME: &str = "download";

fn public_v4(ip: Ipv4Addr) -> bool {
    let o = ip.octets();
    !(ip.is_loopback()
        || ip.is_private()
        || ip.is_link_local()
        || ip.is_unspecified()
        || ip.is_broadcast()
        || ip.is_multicast()
        || ip.is_documentation()
        || o[0] == 0
        || o[0] >= 240
        || (o[0] == 100 && (64..128).contains(&o[1]))
        || (o[0] == 192 && o[1] == 0 && o[2] == 0)
        || (o[0] == 198 && (o[1] == 18 || o[1] == 19)))
}

fn public_v6(ip: Ipv6Addr) -> bool {
    let s = ip.segments();
    !(ip.is_loopback() || ip.is_unspecified() || ip.is_multicast() || (s[0] & 0xfe00) == 0xfc00 || (s[0] & 0xffc0) == 0xfe80 || (s[0] == 0x2001 && s[1] == 0x0db8))
}

pub fn public(ip: IpAddr) -> bool {
    match ip {
        IpAddr::V4(v4) => public_v4(v4),
        IpAddr::V6(v6) => v6.to_ipv4_mapped().map(public_v4).unwrap_or_else(|| public_v6(v6)),
    }
}

pub struct Resolver {
    pub allow_private: bool,
}

impl ureq::Resolver for Resolver {
    fn resolve(&self, netloc: &str) -> io::Result<Vec<SocketAddr>> {
        let found: Vec<SocketAddr> = netloc.to_socket_addrs()?.filter(|address| self.allow_private || public(address.ip())).collect();
        if found.is_empty() {
            Err(io::Error::new(io::ErrorKind::PermissionDenied, "this address is not on the internet"))
        } else {
            Ok(found)
        }
    }
}

pub fn check_url(text: &str) -> Result<String, String> {
    let text = text.trim();
    if text.is_empty() || text.len() > URL_LIMIT || text.chars().any(|c| c.is_control() || c.is_whitespace()) {
        return Err("the address is not valid".to_string());
    }
    let rest = text.strip_prefix("https://").or_else(|| text.strip_prefix("http://")).ok_or("the address must start with http:// or https://")?;
    let authority = rest.split(['/', '?', '#']).next().unwrap_or("");
    if authority.is_empty() || authority.contains('@') {
        return Err("the address is not valid".to_string());
    }
    Ok(text.to_string())
}

fn hex(byte: u8) -> Option<u8> {
    (byte as char).to_digit(16).map(|digit| digit as u8)
}

fn decode(text: &str) -> String {
    let bytes = text.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut index = 0;
    while index < bytes.len() {
        if bytes[index] == b'%' && index + 2 < bytes.len() {
            if let (Some(high), Some(low)) = (hex(bytes[index + 1]), hex(bytes[index + 2])) {
                out.push(high * 16 + low);
                index += 3;
                continue;
            }
        }
        out.push(bytes[index]);
        index += 1;
    }
    String::from_utf8_lossy(&out).to_string()
}

fn reserved(stem: &str) -> bool {
    RESERVED.contains(&stem.to_ascii_lowercase().as_str())
}

pub fn safe_name(raw: &str) -> String {
    let replaced: String = raw.chars().map(|c| if c.is_control() || "<>:\"/\\|?*".contains(c) { '_' } else { c }).collect();
    let trimmed = replaced.trim().trim_matches('.').trim();
    let mut name: String = trimmed.chars().take(NAME_LIMIT).collect();
    if name.is_empty() {
        return FALLBACK_NAME.to_string();
    }
    if reserved(name.split('.').next().unwrap_or("")) {
        name.insert(0, '_');
    }
    name
}

fn disposition_name(header: &str) -> Option<String> {
    let lower = header.to_ascii_lowercase();
    if let Some(at) = lower.find("filename*=") {
        let value = header.get(at + 10..)?.split(';').next()?.trim().trim_matches('"');
        let encoded = value.splitn(3, '\'').nth(2).unwrap_or(value);
        let name = decode(encoded);
        if !name.is_empty() {
            return Some(name);
        }
    }
    let at = lower.find("filename=")?;
    let value = header.get(at + 9..)?.split(';').next()?.trim().trim_matches('"');
    (!value.is_empty()).then(|| value.to_string())
}

pub fn name_of(disposition: Option<&str>, url: &str) -> String {
    if let Some(name) = disposition.and_then(disposition_name) {
        return safe_name(&name);
    }
    let rest = url.split_once("://").map(|(_, rest)| rest).unwrap_or(url);
    let path = rest.split(['?', '#']).next().unwrap_or("");
    let last = path.split_once('/').map(|(_, path)| path).unwrap_or("").rsplit('/').next().unwrap_or("");
    safe_name(&decode(last))
}

pub fn unique(folder: &Path, name: &str, taken: &dyn Fn(&str) -> bool) -> String {
    let busy = |candidate: &str| taken(candidate) || folder.join(candidate).exists() || folder.join(format!("{candidate}.part")).exists();
    if !busy(name) {
        return name.to_string();
    }
    let (stem, extension) = match name.rfind('.') {
        Some(at) if at > 0 => (&name[..at], &name[at..]),
        _ => (name, ""),
    };
    (1..).map(|number| format!("{stem} ({number}){extension}")).find(|candidate| !busy(candidate)).expect("a free name")
}

pub fn is_broad(root: &Path) -> bool {
    if root.parent().is_none() {
        return true;
    }
    ["USERPROFILE", "HOME"].iter().filter_map(|name| std::env::var_os(name)).filter_map(|home| fs::canonicalize(home).ok()).any(|home| home == root)
}

pub fn display(path: &Path) -> String {
    let text = path.to_string_lossy().to_string();
    text.strip_prefix(r"\\?\").map(str::to_string).unwrap_or(text)
}

pub fn usable_folder(text: &str) -> Result<PathBuf, String> {
    if text.contains('\0') || !Path::new(text).is_absolute() {
        return Err("the folder must be a whole path".to_string());
    }
    let real = fs::canonicalize(text).map_err(|_| "no such folder".to_string())?;
    if !real.is_dir() {
        return Err("it is not a folder".to_string());
    }
    if is_broad(&real) {
        return Err("the root of a drive and your home folder are refused: choose a folder inside".to_string());
    }
    Ok(real)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_internet_is_public() {
        for text in ["127.0.0.1", "10.1.2.3", "192.168.0.9", "172.16.5.5", "169.254.1.1", "100.64.0.1", "0.0.0.0", "::1", "fe80::1", "fc00::1", "::ffff:127.0.0.1", "::ffff:10.0.0.1"] {
            assert!(!public(text.parse().unwrap()), "{text}");
        }
        for text in ["8.8.8.8", "1.1.1.1", "2606:4700:4700::1111", "93.184.216.34"] {
            assert!(public(text.parse().unwrap()), "{text}");
        }
    }

    #[test]
    fn addresses_are_checked() {
        assert!(check_url("https://example.com/a.zip").is_ok());
        assert!(check_url("http://example.com").is_ok());
        for bad in ["ftp://example.com/a", "file:///etc/passwd", "https://user:pw@example.com/a", "https:///a", "https://exa mple.com", "javascript:alert(1)", ""] {
            assert!(check_url(bad).is_err(), "{bad}");
        }
        assert!(check_url(&format!("https://example.com/{}", "a".repeat(3000))).is_err());
    }

    #[test]
    fn names_are_safe() {
        for bad in ["../../etc/passwd", "..\\..\\windows\\system32", "a/b", "C:\\x", "x\u{0}y"] {
            let name = safe_name(bad);
            assert!(!name.contains('/') && !name.contains('\\') && !name.contains(':') && !name.contains('\u{0}') && !name.starts_with('.'), "{bad} -> {name}");
        }
        assert_eq!(safe_name("CON.txt"), "_CON.txt");
        assert_eq!(safe_name("  .. "), "download");
        assert_eq!(safe_name(""), "download");
        assert_eq!(safe_name(&"a".repeat(400)).len(), 150);
        assert_eq!(safe_name("my file.zip"), "my file.zip");
    }

    #[test]
    fn names_come_from_the_header_or_the_address() {
        assert_eq!(name_of(Some("attachment; filename=\"a b.zip\""), "https://x.com/z"), "a b.zip");
        assert_eq!(name_of(Some("attachment; filename*=UTF-8''%E4%BD%A0.txt"), "https://x.com/z"), "\u{4f60}.txt");
        assert!(!name_of(Some("attachment; filename=\"../evil.sh\""), "https://x.com/z").contains('/'));
        assert_eq!(name_of(None, "https://x.com/dir/file%20one.iso?x=1#y"), "file one.iso");
        assert_eq!(name_of(None, "https://x.com/"), "download");
    }

    #[test]
    fn a_free_name_is_found() {
        let folder = std::env::temp_dir().join(format!("getmu-guard-{}", std::process::id()));
        let _ = fs::remove_dir_all(&folder);
        fs::create_dir_all(&folder).unwrap();
        fs::write(folder.join("a.zip"), b"x").unwrap();
        fs::write(folder.join("a (1).zip.part"), b"x").unwrap();
        assert_eq!(unique(&folder, "b.zip", &|_| false), "b.zip");
        assert_eq!(unique(&folder, "a.zip", &|_| false), "a (2).zip");
        assert_eq!(unique(&folder, "b.zip", &|name| name == "b.zip"), "b (1).zip");
    }
}
