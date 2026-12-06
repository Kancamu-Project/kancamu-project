use crate::guard::display;
use crate::store;
use librqbit::api::TorrentIdOrHash;
use librqbit::limits::LimitsConfig;
use librqbit::{AddTorrent, AddTorrentOptions, AddTorrentResponse, DhtSessionConfig, ListenerOptions, ManagedTorrent, Session, SessionOptions, SessionPersistenceConfig, TorrentStatsState};
use serde_json::{json, Value};
use std::net::SocketAddr;
use std::num::NonZeroU32;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, Mutex};

pub type Failure = (u16, String);
type ManagedTorrentHandle = Arc<ManagedTorrent>;

pub const ID_BASE: u64 = 1 << 40;
const FILE_LIMIT: usize = 4 * 1024 * 1024;
const MAGNET_LIMIT: usize = 4096;
const WORKERS: usize = 2;
const ADD_SECONDS: u64 = 25;
const PERSIST_FOLDER: &str = "torrents";

pub struct Torrents {
    runtime: tokio::runtime::Runtime,
    session: Mutex<Option<Arc<Session>>>,
    persist: bool,
    seed: AtomicBool,
    limit_kb: AtomicU64,
}

fn base64_value(byte: u8) -> Option<u32> {
    match byte {
        b'A'..=b'Z' => Some((byte - b'A') as u32),
        b'a'..=b'z' => Some((byte - b'a') as u32 + 26),
        b'0'..=b'9' => Some((byte - b'0') as u32 + 52),
        b'+' | b'-' => Some(62),
        b'/' | b'_' => Some(63),
        _ => None,
    }
}

pub fn from_base64(text: &str) -> Option<Vec<u8>> {
    let mut out = Vec::with_capacity(text.len() / 4 * 3);
    let (mut bits, mut count) = (0u32, 0u32);
    for byte in text.bytes().filter(|byte| !byte.is_ascii_whitespace() && *byte != b'=') {
        bits = (bits << 6) | base64_value(byte)?;
        count += 6;
        if count >= 8 {
            count -= 8;
            out.push((bits >> count) as u8);
            bits &= (1 << count) - 1;
        }
    }
    Some(out)
}

pub fn check_magnet(text: &str) -> Result<String, String> {
    let text = text.trim();
    if text.len() > MAGNET_LIMIT || text.chars().any(|c| c.is_control() || c.is_whitespace()) || !text.starts_with("magnet:?") || !text.contains("xt=urn:btih:") {
        return Err("the magnet link is not valid".to_string());
    }
    Ok(text.to_string())
}

fn state_of(handle: &ManagedTorrentHandle) -> (&'static str, String, u64, u64, u64, u64, u64) {
    let stats = handle.stats();
    let (down, up) = stats.live.as_ref().map(|live| (live.download_speed.as_bytes(), live.upload_speed.as_bytes())).unwrap_or((0, 0));
    let state = match stats.state {
        TorrentStatsState::Initializing { .. } => "queued",
        TorrentStatsState::Live => {
            if stats.finished {
                "done"
            } else {
                "running"
            }
        }
        TorrentStatsState::Paused => {
            if stats.finished {
                "done"
            } else {
                "paused"
            }
        }
        TorrentStatsState::Error => "failed",
    };
    let error = stats.error.clone().unwrap_or_else(|| if state == "failed" { "the torrent has an error".to_string() } else { String::new() });
    (state, error, stats.total_bytes, stats.progress_bytes, down, up, stats.uploaded_bytes)
}

fn item_json(id: usize, handle: &ManagedTorrentHandle) -> Value {
    let (state, error, size, done, down, up, uploaded) = state_of(handle);
    json!({
        "id": ID_BASE + id as u64,
        "kind": "torrent",
        "url": "",
        "name": handle.name().unwrap_or_else(|| "torrent".to_string()),
        "folder": display(handle.output_folder()),
        "state": state,
        "error": if state == "failed" { error } else { String::new() },
        "size": if size > 0 { Some(size) } else { None },
        "done": if state == "done" && size > 0 { size } else { done },
        "speed": down,
        "upload_speed": up,
        "uploaded": uploaded,
        "ranges": false,
        "connections": 0,
        "created": 0,
        "finished": 0,
    })
}

impl Torrents {
    pub fn new(persist: bool) -> Torrents {
        let runtime = tokio::runtime::Builder::new_multi_thread().worker_threads(WORKERS).enable_all().build().expect("a runtime");
        Torrents { runtime, session: Mutex::new(None), persist, seed: AtomicBool::new(false), limit_kb: AtomicU64::new(0) }
    }

    fn data_folder(&self) -> Option<PathBuf> {
        if self.persist {
            store::data_folder().map(|folder| folder.join(PERSIST_FOLDER))
        } else {
            None
        }
    }

    pub fn remembered(&self) -> bool {
        self.data_folder().and_then(|folder| std::fs::read_dir(folder).ok()).map(|mut entries| entries.next().is_some()).unwrap_or(false)
    }

    fn open(&self, folder: &Path) -> Result<Arc<Session>, String> {
        let mut slot = self.session.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        if let Some(session) = slot.as_ref() {
            return Ok(session.clone());
        }
        let limit = NonZeroU32::new((self.limit_kb.load(Ordering::Relaxed) * 1024) as u32);
        let options = SessionOptions {
            dht: self.persist.then(|| DhtSessionConfig { persistence: None, ..Default::default() }),
            persistence: self.data_folder().map(|folder| SessionPersistenceConfig::Json { folder: Some(folder) }),
            fastresume: self.persist,
            listen: Some(ListenerOptions::default()),
            disable_local_service_discovery: true,
            ratelimits: LimitsConfig { download_bps: limit, upload_bps: None },
            ..Default::default()
        };
        let session = self.runtime.block_on(Session::new_with_opts(folder.to_path_buf(), options)).map_err(|error| format!("the torrents cannot start: {error}"))?;
        *slot = Some(session.clone());
        Ok(session)
    }

    fn existing(&self) -> Option<Arc<Session>> {
        self.session.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).clone()
    }

    pub fn restore(&self, folder: &Path) {
        if self.remembered() {
            let _ = self.open(folder);
        }
    }

    pub fn add(&self, folder: &Path, source: AddTorrent<'static>, peers: Option<Vec<SocketAddr>>) -> Result<Value, Failure> {
        let session = self.open(folder).map_err(|message| (500, message))?;
        let options = AddTorrentOptions { output_folder: Some(display(folder)), initial_peers: peers, ..Default::default() };
        let response = self
            .runtime
            .block_on(async { tokio::time::timeout(std::time::Duration::from_secs(ADD_SECONDS), session.add_torrent(source, Some(options))).await })
            .map_err(|_| (504, "no peer gave the information of the torrent in time: check the link, or try again".to_string()))?
            .map_err(|error| (400, format!("the torrent cannot be added: {error}")))?;
        match response {
            AddTorrentResponse::Added(id, handle) | AddTorrentResponse::AlreadyManaged(id, handle) => Ok(item_json(id, &handle)),
            AddTorrentResponse::ListOnly(_) => Err((500, "the torrent was only listed".to_string())),
        }
    }

    pub fn add_file(&self, folder: &Path, encoded: &str) -> Result<Value, Failure> {
        let bytes = from_base64(encoded).ok_or((400, "the file is not valid".to_string()))?;
        if bytes.is_empty() || bytes.len() > FILE_LIMIT || bytes.first() != Some(&b'd') {
            return Err((400, "this is not a torrent file (or it is too big)".to_string()));
        }
        self.add(folder, AddTorrent::from_bytes(bytes), None)
    }

    pub fn add_magnet(&self, folder: &Path, link: &str) -> Result<Value, Failure> {
        let link = check_magnet(link).map_err(|message| (400, message))?;
        self.add(folder, AddTorrent::from_url(link), None)
    }

    pub fn items(&self) -> Vec<Value> {
        match self.existing() {
            Some(session) => session.with_torrents(|iter| iter.map(|(id, handle)| item_json(id, handle)).collect()),
            None => Vec::new(),
        }
    }

    pub fn tick(&self) -> bool {
        let Some(session) = self.existing() else { return false };
        let seed = self.seed.load(Ordering::Relaxed);
        let handles: Vec<ManagedTorrentHandle> = session.with_torrents(|iter| iter.map(|(_, handle)| handle.clone()).collect());
        let mut active = false;
        for handle in handles {
            let stats = handle.stats();
            let live = matches!(stats.state, TorrentStatsState::Live | TorrentStatsState::Initializing { .. });
            if live && stats.finished && !seed {
                let _ = self.runtime.block_on(session.pause(&handle));
            }
            active |= live && (!stats.finished || seed);
        }
        active
    }

    pub fn control(&self, action: &str, id: u64) -> Result<Value, Failure> {
        let session = self.existing().ok_or((404, "no such download".to_string()))?;
        let tid = (id - ID_BASE) as usize;
        let handle = session.get(TorrentIdOrHash::Id(tid)).ok_or((404, "no such download".to_string()))?;
        let finished = handle.stats().finished;
        let result = match action {
            "pause" => self.runtime.block_on(session.pause(&handle)),
            "resume" => self.runtime.block_on(session.unpause(&handle)),
            "cancel" => self.runtime.block_on(session.delete(TorrentIdOrHash::Id(tid), !finished)),
            "remove" => self.runtime.block_on(session.delete(TorrentIdOrHash::Id(tid), false)),
            _ => return Err((404, "no such operation".to_string())),
        };
        result.map(|_| json!({ "ok": true })).map_err(|error| (500, format!("{error}")))
    }

    pub fn location(&self, id: u64) -> Option<PathBuf> {
        let session = self.existing()?;
        session.get(TorrentIdOrHash::Id((id - ID_BASE) as usize)).map(|handle| handle.output_folder().to_path_buf())
    }

    pub fn configure(&self, seed: bool, limit_kb: u64) {
        self.seed.store(seed, Ordering::Relaxed);
        self.limit_kb.store(limit_kb, Ordering::Relaxed);
        if let Some(session) = self.existing() {
            session.ratelimits.set_download_bps(NonZeroU32::new((limit_kb * 1024) as u32));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn base64_is_read_whole() {
        assert_eq!(from_base64("aGVsbG8=").unwrap(), b"hello");
        assert_eq!(from_base64("aGVs\nbG8").unwrap(), b"hello");
        assert_eq!(from_base64("ZA==").unwrap(), b"d");
        assert!(from_base64("a$b").is_none());
    }

    #[test]
    fn magnets_are_checked() {
        assert!(check_magnet("magnet:?xt=urn:btih:cab507494d02ebb1178b38f2e9d7be299c86b862&dn=x").is_ok());
        for bad in ["http://example.com/a.torrent", "magnet:?dn=only-a-name", "magnet:?xt=urn:btih:abc def", "file:///x.torrent", ""] {
            assert!(check_magnet(bad).is_err(), "{bad}");
        }
    }

    #[test]
    fn a_text_that_is_not_a_torrent_is_refused() {
        let torrents = Torrents::new(false);
        let folder = std::env::temp_dir();
        assert_eq!(torrents.add_file(&folder, "aGVsbG8=").unwrap_err().0, 400);
        assert_eq!(torrents.add_file(&folder, "").unwrap_err().0, 400);
        assert_eq!(torrents.add_magnet(&folder, "magnet:?dn=x").unwrap_err().0, 400);
    }

    #[test]
    fn a_broken_torrent_is_refused_without_a_panic() {
        let torrents = Torrents::new(false);
        let folder = std::env::temp_dir().join(format!("getmu-broken-{}", std::process::id()));
        std::fs::create_dir_all(&folder).unwrap();
        assert_eq!(torrents.add_file(&folder, "ZDQ6dGVzdGU=").unwrap_err().0, 400);
        assert!(torrents.items().is_empty());
    }

    #[test]
    fn a_torrent_is_downloaded_from_a_peer() {
        use librqbit::spawn_utils::BlockingSpawner;
        use librqbit::{create_torrent, CreateTorrentOptions};
        use std::time::{Duration, Instant};

        let base = std::env::temp_dir().join(format!("getmu-torrent-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&base);
        let (source, target) = (base.join("source"), base.join("target"));
        std::fs::create_dir_all(&source).unwrap();
        std::fs::create_dir_all(&target).unwrap();
        let data: Vec<u8> = (0..3 * 1024 * 1024).map(|index| (index % 251) as u8).collect();
        std::fs::write(source.join("sample.bin"), &data).unwrap();

        let seeder_runtime = tokio::runtime::Builder::new_multi_thread().worker_threads(2).enable_all().build().unwrap();
        let (bytes, address, _seeder) = seeder_runtime.block_on(async {
            let made = create_torrent(&source.join("sample.bin"), CreateTorrentOptions { name: None, trackers: Vec::new(), piece_length: Some(256 * 1024) }, &BlockingSpawner::new(2)).await.unwrap();
            let bytes = made.as_bytes().unwrap();
            let options = SessionOptions {
                dht: None,
                persistence: None,
                listen: Some(ListenerOptions { listen_addr: (std::net::Ipv4Addr::LOCALHOST, 0).into(), ..Default::default() }),
                disable_local_service_discovery: true,
                ..Default::default()
            };
            let seeder = Session::new_with_opts(source.clone(), options).await.unwrap();
            let added = seeder.add_torrent(AddTorrent::from_bytes(bytes.clone()), Some(AddTorrentOptions { overwrite: true, output_folder: Some(display(&source)), ..Default::default() })).await.unwrap();
            added.into_handle().unwrap().wait_until_completed().await.unwrap();
            let address = seeder.listen_addr().expect("a listen address");
            (bytes.to_vec(), address, seeder)
        });

        let torrents = Torrents::new(false);
        let item = torrents.add(&target, AddTorrent::from_bytes(bytes), Some(vec![address])).unwrap();
        assert_eq!(item["kind"], "torrent");
        let started = Instant::now();
        let done = loop {
            let items = torrents.items();
            let found = items.into_iter().find(|entry| entry["id"] == item["id"]).expect("the item");
            assert_ne!(found["state"], "failed", "{}", found["error"]);
            if found["state"] == "done" {
                break found;
            }
            assert!(started.elapsed() < Duration::from_secs(60), "not done in time: {found}");
            std::thread::sleep(Duration::from_millis(100));
        };
        assert_eq!(done["name"], "sample.bin");
        assert_eq!(done["size"], data.len() as u64);
        assert_eq!(std::fs::read(target.join("sample.bin")).unwrap(), data);
    }
}
