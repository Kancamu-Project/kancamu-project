use crate::guard::{self, display};
use crate::store;
use crate::torrent::{self, Torrents};
use serde_json::{json, Value};
use std::fs::{self, File, OpenOptions};
use std::io::{self, Read};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, AtomicU8, Ordering};
use std::sync::{Arc, Condvar, Mutex, MutexGuard};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

pub type Failure = (u16, String);

const ITEMS_LIMIT: usize = 500;
const SEGMENT_MIN: u64 = 1024 * 1024;
const CHUNK: usize = 64 * 1024;
const RETRIES: u32 = 5;
const RESTARTS: u32 = 1;
const TICK: Duration = Duration::from_millis(250);
const SPEED_EVERY: Duration = Duration::from_secs(1);
const SAVE_EVERY: Duration = Duration::from_secs(2);
const CONNECT_TIMEOUT: Duration = Duration::from_secs(10);
const READ_TIMEOUT: Duration = Duration::from_secs(30);
const WAIT_LIMIT_MS: u64 = 30_000;
const BACK_OFF_MS: u64 = 500;
const ACTIVE_RANGE: (usize, usize, usize) = (1, 8, 3);
const CONNECTIONS_RANGE: (usize, usize, usize) = (1, 16, 4);
const LIMIT_KB_MAX: u64 = 1_000_000;
const RUN: u8 = 0;
const PAUSE: u8 = 1;
const CANCEL: u8 = 2;
const OPEN_END: u64 = u64::MAX;

#[derive(Clone, Copy, PartialEq)]
enum State {
    Queued,
    Running,
    Paused,
    Done,
    Failed,
}

impl State {
    fn name(self) -> &'static str {
        match self {
            State::Queued => "queued",
            State::Running => "running",
            State::Paused => "paused",
            State::Done => "done",
            State::Failed => "failed",
        }
    }

    fn from_name(text: &str) -> State {
        match text {
            "paused" => State::Paused,
            "done" => State::Done,
            "failed" => State::Failed,
            _ => State::Queued,
        }
    }
}

struct Item {
    id: u64,
    url: String,
    name: String,
    named: bool,
    folder: PathBuf,
    state: State,
    error: String,
    size: Option<u64>,
    ranges: bool,
    validator: String,
    created: u64,
    finished: u64,
    bounds: Vec<(u64, u64)>,
    pos: Vec<Arc<AtomicU64>>,
    stop: Arc<AtomicU8>,
    busy: bool,
    speed: u64,
    sample: (Instant, u64),
}

impl Item {
    fn done(&self) -> u64 {
        self.bounds.iter().zip(&self.pos).map(|((start, end), pos)| pos.load(Ordering::Relaxed).saturating_sub(*start).min(end.saturating_sub(*start).saturating_add(1))).sum()
    }

    fn part(&self) -> PathBuf {
        self.folder.join(format!("{}.part", self.name))
    }

    fn json(&self) -> Value {
        json!({
            "id": self.id,
            "kind": "http",
            "url": self.url,
            "name": self.name,
            "folder": display(&self.folder),
            "state": self.state.name(),
            "error": self.error,
            "size": self.size,
            "done": if self.state == State::Done { self.size.unwrap_or_else(|| self.done()) } else { self.done() },
            "speed": if self.state == State::Running { self.speed } else { 0 },
            "ranges": self.ranges,
            "connections": self.bounds.len(),
            "created": self.created,
            "finished": self.finished,
        })
    }

    fn stored(&self) -> Value {
        json!({
            "id": self.id, "url": self.url, "name": self.name, "named": self.named, "folder": display(&self.folder), "state": self.state.name(), "error": self.error,
            "size": self.size, "ranges": self.ranges, "validator": self.validator, "created": self.created, "finished": self.finished,
            "segments": self.bounds.iter().zip(&self.pos).map(|((start, end), pos)| json!([start, end, pos.load(Ordering::Relaxed)])).collect::<Vec<_>>(),
        })
    }

    fn restored(value: &Value) -> Option<Item> {
        let segments: Vec<(u64, u64, u64)> = value["segments"].as_array()?.iter().filter_map(|row| Some((row[0].as_u64()?, row[1].as_u64()?, row[2].as_u64()?))).collect();
        let state = State::from_name(value["state"].as_str()?);
        Some(Item {
            id: value["id"].as_u64()?,
            url: value["url"].as_str()?.to_string(),
            name: value["name"].as_str()?.to_string(),
            named: value["named"].as_bool().unwrap_or(false),
            folder: PathBuf::from(value["folder"].as_str()?),
            state: if state == State::Running { State::Queued } else { state },
            error: value["error"].as_str().unwrap_or("").to_string(),
            size: value["size"].as_u64(),
            ranges: value["ranges"].as_bool().unwrap_or(false),
            validator: value["validator"].as_str().unwrap_or("").to_string(),
            created: value["created"].as_u64().unwrap_or(0),
            finished: value["finished"].as_u64().unwrap_or(0),
            bounds: segments.iter().map(|(start, end, _)| (*start, *end)).collect(),
            pos: segments.iter().map(|(_, _, pos)| Arc::new(AtomicU64::new(*pos))).collect(),
            stop: Arc::new(AtomicU8::new(RUN)),
            busy: false,
            speed: 0,
            sample: (Instant::now(), 0),
        })
    }
}

struct Inner {
    items: Vec<Item>,
    next_id: u64,
    counter: u64,
    folder: Option<PathBuf>,
    max_active: usize,
    connections: usize,
    limit_kb: u64,
    seed: bool,
    dirty: bool,
}

struct Throttle {
    rate: AtomicU64,
    bucket: Mutex<(Instant, f64)>,
}

impl Throttle {
    fn take(&self, bytes: usize) {
        let rate = self.rate.load(Ordering::Relaxed) as f64;
        if rate <= 0.0 {
            return;
        }
        let wait = {
            let mut bucket = self.bucket.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
            let now = Instant::now();
            bucket.1 = (bucket.1 + now.duration_since(bucket.0).as_secs_f64() * rate).min(rate);
            bucket.0 = now;
            bucket.1 -= bytes as f64;
            if bucket.1 < 0.0 {
                -bucket.1 / rate
            } else {
                0.0
            }
        };
        if wait > 0.0 {
            std::thread::sleep(Duration::from_secs_f64(wait));
        }
    }
}

enum Fail {
    Message(String),
    Changed,
}

struct Probe {
    size: Option<u64>,
    ranges: bool,
    validator: String,
    name: String,
}

pub struct Manager {
    inner: Mutex<Inner>,
    signal: Condvar,
    agent: ureq::Agent,
    throttle: Throttle,
    torrents: Torrents,
    persist: bool,
}

fn now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|time| time.as_secs()).unwrap_or(0)
}

fn within(value: Option<u64>, range: (usize, usize, usize)) -> usize {
    value.map(|number| (number as usize).clamp(range.0, range.1)).unwrap_or(range.2)
}

fn write_at(file: &File, buffer: &[u8], offset: u64) -> io::Result<()> {
    #[cfg(windows)]
    {
        use std::os::windows::fs::FileExt;
        let mut done = 0;
        while done < buffer.len() {
            let written = file.seek_write(&buffer[done..], offset + done as u64)?;
            if written == 0 {
                return Err(io::Error::new(io::ErrorKind::WriteZero, "nothing was written"));
            }
            done += written;
        }
        Ok(())
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::FileExt;
        file.write_all_at(buffer, offset)
    }
}

fn lock(inner: &Mutex<Inner>) -> MutexGuard<'_, Inner> {
    inner.lock().unwrap_or_else(|poisoned| poisoned.into_inner())
}

fn failure_text(error: &ureq::Error) -> String {
    match error {
        ureq::Error::Status(code, _) => format!("the server answered {code}"),
        ureq::Error::Transport(transport) => format!("the connection failed: {transport}"),
    }
}

impl Manager {
    pub fn new(allow_private: bool, persist: bool) -> Arc<Manager> {
        let agent = ureq::AgentBuilder::new()
            .resolver(guard::Resolver { allow_private })
            .redirects(5)
            .timeout_connect(CONNECT_TIMEOUT)
            .timeout_read(READ_TIMEOUT)
            .user_agent(concat!("getmu/", env!("CARGO_PKG_VERSION"), " (+https://kancamu.site/getmu/)"))
            .build();
        let config = if persist { store::read("config.json") } else { None }.unwrap_or(Value::Null);
        let queue = if persist { store::read("queue.json") } else { None }.unwrap_or(Value::Null);
        let folder = config["folder"].as_str().and_then(|text| guard::usable_folder(text).ok()).or_else(|| store::default_folder().and_then(|path| guard::usable_folder(&display(&path)).ok()));
        let items: Vec<Item> = queue["items"].as_array().map(|rows| rows.iter().filter_map(Item::restored).collect()).unwrap_or_default();
        let next_id = queue["next_id"].as_u64().unwrap_or(1).max(items.iter().map(|item| item.id + 1).max().unwrap_or(1));
        let limit_kb = config["limit_kb"].as_u64().unwrap_or(0).min(LIMIT_KB_MAX);
        let manager = Arc::new(Manager {
            inner: Mutex::new(Inner {
                items,
                next_id,
                counter: 1,
                folder,
                max_active: within(config["max_active"].as_u64(), ACTIVE_RANGE),
                connections: within(config["connections"].as_u64(), CONNECTIONS_RANGE),
                limit_kb,
                seed: config["seed"].as_bool().unwrap_or(false),
                dirty: false,
            }),
            signal: Condvar::new(),
            agent,
            throttle: Throttle { rate: AtomicU64::new(limit_kb * 1024), bucket: Mutex::new((Instant::now(), 0.0)) },
            torrents: Torrents::new(persist),
            persist,
        });
        {
            let inner = lock(&manager.inner);
            manager.torrents.configure(inner.seed, inner.limit_kb);
        }
        let worker = manager.clone();
        std::thread::spawn(move || worker.schedule());
        let remembered = manager.clone();
        std::thread::spawn(move || {
            let folder = lock(&remembered.inner).folder.clone();
            if let Some(folder) = folder {
                remembered.torrents.restore(&folder);
            }
        });
        manager
    }

    fn touch(&self, inner: &mut Inner) {
        inner.counter += 1;
        inner.dirty = true;
        self.signal.notify_all();
    }

    fn save(&self, inner: &mut Inner) {
        inner.dirty = false;
        if !self.persist {
            return;
        }
        store::write("queue.json", &json!({ "next_id": inner.next_id, "items": inner.items.iter().map(Item::stored).collect::<Vec<_>>() }));
    }

    fn save_config(&self, inner: &Inner) {
        if self.persist {
            store::write(
                "config.json",
                &json!({ "folder": inner.folder.as_ref().map(|path| display(path)), "max_active": inner.max_active, "connections": inner.connections, "limit_kb": inner.limit_kb, "seed": inner.seed }),
            );
        }
    }

    fn schedule(self: Arc<Self>) {
        let (mut last_speed, mut last_save) = (Instant::now(), Instant::now());
        loop {
            std::thread::sleep(TICK);
            let torrents_active = if last_speed.elapsed() >= SPEED_EVERY { self.torrents.tick() } else { false };
            let mut guard = lock(&self.inner);
            let inner = &mut *guard;
            let mut changed = false;
            let mut running = inner.items.iter().filter(|item| item.busy).count();
            let mut started = Vec::new();
            for item in inner.items.iter_mut() {
                if running >= inner.max_active {
                    break;
                }
                if item.state == State::Queued && !item.busy {
                    item.state = State::Running;
                    item.error.clear();
                    item.busy = true;
                    item.speed = 0;
                    item.sample = (Instant::now(), item.done());
                    started.push(item.id);
                    running += 1;
                    changed = true;
                }
            }
            if last_speed.elapsed() >= SPEED_EVERY {
                let elapsed = last_speed.elapsed().as_secs_f64();
                for item in inner.items.iter_mut().filter(|item| item.state == State::Running) {
                    let done = item.done();
                    let rate = (done.saturating_sub(item.sample.1)) as f64 / elapsed;
                    item.speed = if item.speed == 0 { rate as u64 } else { (item.speed as f64 * 0.5 + rate * 0.5) as u64 };
                    item.sample = (Instant::now(), done);
                    changed = true;
                }
                last_speed = Instant::now();
                changed |= torrents_active;
            }
            if changed {
                self.touch(inner);
            }
            if inner.dirty && last_save.elapsed() >= SAVE_EVERY {
                self.save(inner);
                last_save = Instant::now();
            }
            drop(guard);
            for id in started {
                let worker = self.clone();
                std::thread::spawn(move || worker.run(id));
            }
        }
    }

    fn run(self: Arc<Self>, id: u64) {
        let outcome = self.transfer(id);
        let mut guard = lock(&self.inner);
        let inner = &mut *guard;
        let Some(index) = inner.items.iter().position(|item| item.id == id) else { return };
        inner.items[index].busy = false;
        inner.items[index].speed = 0;
        let stopped = inner.items[index].stop.load(Ordering::Relaxed);
        if stopped == CANCEL {
            let item = inner.items.remove(index);
            let _ = fs::remove_file(item.part());
        } else {
            let item = &mut inner.items[index];
            match outcome {
                Ok(true) => {
                    item.state = State::Done;
                    item.finished = now();
                }
                Ok(false) => {
                    if item.state == State::Running {
                        item.state = State::Paused;
                    }
                }
                Err(message) => {
                    item.state = State::Failed;
                    item.error = message;
                }
            }
        }
        self.touch(inner);
        self.save(inner);
    }

    fn probe(&self, url: &str) -> Result<Probe, String> {
        match self.agent.get(url).set("Range", "bytes=0-0").call() {
            Ok(response) => {
                let ranged = response.status() == 206;
                let total = response.header("Content-Range").and_then(|text| text.rsplit('/').next()).and_then(|text| text.trim().parse::<u64>().ok());
                let size = if ranged { total } else { response.header("Content-Length").and_then(|text| text.trim().parse::<u64>().ok()) };
                let etag = response.header("ETag").filter(|tag| !tag.starts_with("W/"));
                let validator = etag.or_else(|| response.header("Last-Modified")).unwrap_or("").to_string();
                let name = guard::name_of(response.header("Content-Disposition"), response.get_url());
                Ok(Probe { size, ranges: ranged && total.is_some(), validator, name })
            }
            Err(ureq::Error::Status(416, _)) => Ok(Probe { size: Some(0), ranges: true, validator: String::new(), name: guard::name_of(None, url) }),
            Err(error) => Err(failure_text(&error)),
        }
    }

    fn prepare(&self, id: u64) -> Result<(), String> {
        let (url, folder) = {
            let guard = lock(&self.inner);
            let item = guard.items.iter().find(|item| item.id == id).ok_or("the download is gone")?;
            if !item.bounds.is_empty() {
                return Ok(());
            }
            (item.url.clone(), item.folder.clone())
        };
        let probe = self.probe(&url)?;
        let mut guard = lock(&self.inner);
        let connections = guard.connections;
        let taken: Vec<String> = guard.items.iter().filter(|item| item.id != id).map(|item| item.name.clone()).collect();
        let item = guard.items.iter_mut().find(|item| item.id == id).ok_or("the download is gone")?;
        if !item.named {
            item.name = guard::unique(&folder, &probe.name, &|candidate| taken.iter().any(|name| name == candidate));
        }
        item.size = probe.size;
        item.ranges = probe.ranges;
        item.validator = probe.validator;
        let parts = match probe.size {
            Some(size) if probe.ranges && size >= SEGMENT_MIN * 2 => (size / SEGMENT_MIN).min(connections as u64).max(1),
            _ => 1,
        };
        let total = probe.size.unwrap_or(0);
        item.bounds = match probe.size {
            Some(size) if size > 0 => (0..parts).map(|index| (size * index / parts, size * (index + 1) / parts - 1)).collect(),
            _ => vec![(0, OPEN_END)],
        };
        if probe.size == Some(0) {
            item.bounds = vec![(0, 0)];
        }
        item.pos = item.bounds.iter().map(|(start, _)| Arc::new(AtomicU64::new(*start))).collect();
        let file = File::create(item.part()).map_err(|error| format!("the file cannot be made: {error}"))?;
        if total > 0 {
            file.set_len(total).map_err(|error| format!("there is no room for the file: {error}"))?;
        }
        Ok(())
    }

    fn transfer(&self, id: u64) -> Result<bool, String> {
        self.prepare(id)?;
        let mut restarts = 0;
        loop {
            let (url, part, ranges, validator, jobs, stop, empty) = {
                let mut guard = lock(&self.inner);
                let item = guard.items.iter_mut().find(|item| item.id == id).ok_or("the download is gone")?;
                if !item.ranges {
                    for (pos, (start, _)) in item.pos.iter().zip(&item.bounds) {
                        pos.store(*start, Ordering::Relaxed);
                    }
                    let file = File::create(item.part()).map_err(|error| format!("the file cannot be made: {error}"))?;
                    if let Some(size) = item.size.filter(|size| *size > 0) {
                        file.set_len(size).map_err(|error| format!("there is no room for the file: {error}"))?;
                    }
                } else if !item.part().exists() {
                    for (pos, (start, _)) in item.pos.iter().zip(&item.bounds) {
                        pos.store(*start, Ordering::Relaxed);
                    }
                    let file = File::create(item.part()).map_err(|error| format!("the file cannot be made: {error}"))?;
                    if let Some(size) = item.size {
                        let _ = file.set_len(size);
                    }
                }
                let jobs: Vec<(u64, u64, Arc<AtomicU64>)> = item.bounds.iter().zip(&item.pos).map(|((start, end), pos)| (*start, *end, pos.clone())).collect();
                (item.url.clone(), item.part(), item.ranges, item.validator.clone(), jobs, item.stop.clone(), item.size == Some(0))
            };
            if !empty {
                let results: Vec<Result<(), Fail>> = std::thread::scope(|scope| {
                    let handles: Vec<_> = jobs.iter().map(|(start, end, pos)| scope.spawn(|| self.segment(&url, &part, *start, *end, pos, &stop, &validator, ranges))).collect();
                    handles.into_iter().map(|handle| handle.join().unwrap_or(Err(Fail::Message("a part of the download stopped".to_string())))).collect()
                });
                if stop.load(Ordering::Relaxed) != RUN {
                    return Ok(false);
                }
                if results.iter().any(|result| matches!(result, Err(Fail::Changed))) {
                    restarts += 1;
                    if restarts > RESTARTS {
                        return Err("the file keeps changing on the server".to_string());
                    }
                    let mut guard = lock(&self.inner);
                    if let Some(item) = guard.items.iter_mut().find(|item| item.id == id) {
                        for (pos, (start, _)) in item.pos.iter().zip(&item.bounds) {
                            pos.store(*start, Ordering::Relaxed);
                        }
                        let _ = fs::remove_file(item.part());
                    }
                    continue;
                }
                if let Some(Err(Fail::Message(message))) = results.into_iter().find(|result| result.is_err()) {
                    return Err(message);
                }
            }
            return self.finish(id);
        }
    }

    fn finish(&self, id: u64) -> Result<bool, String> {
        let mut guard = lock(&self.inner);
        let taken: Vec<String> = guard.items.iter().filter(|item| item.id != id).map(|item| item.name.clone()).collect();
        let item = guard.items.iter_mut().find(|item| item.id == id).ok_or("the download is gone")?;
        let done = item.done();
        match item.size {
            Some(size) if size > 0 && done < size => return Err("the file is smaller than the server said".to_string()),
            None => item.size = Some(done),
            _ => {}
        }
        let part = item.part();
        let target = item.folder.join(&item.name);
        let target = if target.exists() {
            let name = guard::unique(&item.folder, &item.name, &|candidate| taken.iter().any(|name| name == candidate));
            item.name = name;
            item.folder.join(&item.name)
        } else {
            target
        };
        fs::rename(&part, &target).map_err(|error| format!("the file cannot be finished: {error}"))?;
        Ok(true)
    }

    fn segment(&self, url: &str, part: &Path, start: u64, end: u64, pos: &AtomicU64, stop: &AtomicU8, validator: &str, ranged: bool) -> Result<(), Fail> {
        let file = OpenOptions::new().write(true).open(part).map_err(|error| Fail::Message(format!("the file cannot be opened: {error}")))?;
        let mut buffer = vec![0u8; CHUNK];
        let mut failures = 0u32;
        let mut last = String::new();
        loop {
            if stop.load(Ordering::Relaxed) != RUN {
                return Ok(());
            }
            let at = pos.load(Ordering::Relaxed);
            if end != OPEN_END && at > end {
                return Ok(());
            }
            let mut request = self.agent.get(url);
            if ranged {
                let to = if end == OPEN_END { String::new() } else { end.to_string() };
                request = request.set("Range", &format!("bytes={at}-{to}"));
                if at > start && !validator.is_empty() {
                    request = request.set("If-Range", validator);
                }
            }
            match request.call() {
                Ok(response) => {
                    if ranged && response.status() != 206 {
                        return Err(Fail::Changed);
                    }
                    let mut reader = response.into_reader();
                    loop {
                        if stop.load(Ordering::Relaxed) != RUN {
                            return Ok(());
                        }
                        let current = pos.load(Ordering::Relaxed);
                        let want = if end == OPEN_END { CHUNK } else { (end + 1 - current).min(CHUNK as u64) as usize };
                        if want == 0 {
                            return Ok(());
                        }
                        match reader.read(&mut buffer[..want]) {
                            Ok(0) => break,
                            Ok(count) => {
                                write_at(&file, &buffer[..count], current).map_err(|error| Fail::Message(format!("the file cannot be written: {error}")))?;
                                pos.fetch_add(count as u64, Ordering::Relaxed);
                                self.throttle.take(count);
                            }
                            Err(error) => {
                                last = format!("the connection failed: {error}");
                                break;
                            }
                        }
                    }
                    if end == OPEN_END && last.is_empty() {
                        return Ok(());
                    }
                    if end != OPEN_END && pos.load(Ordering::Relaxed) > end {
                        return Ok(());
                    }
                    if last.is_empty() {
                        last = "the server closed the connection early".to_string();
                    }
                }
                Err(ureq::Error::Status(416, _)) => return Err(Fail::Changed),
                Err(ureq::Error::Status(code, _)) if code < 500 && code != 429 && code != 408 => return Err(Fail::Message(format!("the server answered {code}"))),
                Err(error) => last = failure_text(&error),
            }
            failures += 1;
            if failures > RETRIES {
                return Err(Fail::Message(last));
            }
            let waited = Instant::now();
            while waited.elapsed() < Duration::from_millis(BACK_OFF_MS * failures as u64) {
                if stop.load(Ordering::Relaxed) != RUN {
                    return Ok(());
                }
                std::thread::sleep(Duration::from_millis(50));
            }
        }
    }

    fn folder_for_torrent(&self) -> Result<PathBuf, Failure> {
        lock(&self.inner).folder.clone().ok_or((409, "choose the folder of the downloads first".to_string()))
    }

    pub fn add_file(&self, encoded: &str) -> Result<Value, Failure> {
        let folder = self.folder_for_torrent()?;
        let item = self.torrents.add_file(&folder, encoded)?;
        let mut guard = lock(&self.inner);
        self.touch(&mut guard);
        Ok(item)
    }

    pub fn add(&self, url: &str, name: Option<&str>) -> Result<Value, Failure> {
        if url.trim_start().to_ascii_lowercase().starts_with("magnet:") {
            let folder = self.folder_for_torrent()?;
            let item = self.torrents.add_magnet(&folder, url)?;
            let mut guard = lock(&self.inner);
            self.touch(&mut guard);
            return Ok(item);
        }
        let url = guard::check_url(url).map_err(|message| (400, message))?;
        let mut guard = lock(&self.inner);
        let inner = &mut *guard;
        if inner.items.len() >= ITEMS_LIMIT {
            return Err((409, "the list is full: remove finished downloads".to_string()));
        }
        let folder = inner.folder.clone().ok_or((409, "choose the folder of the downloads first".to_string()))?;
        let given = name.map(str::trim).filter(|text| !text.is_empty());
        let wanted = match given {
            Some(text) => guard::safe_name(text),
            None => guard::name_of(None, &url),
        };
        let taken: Vec<String> = inner.items.iter().map(|item| item.name.clone()).collect();
        let name = guard::unique(&folder, &wanted, &|candidate| taken.iter().any(|item| item == candidate));
        let id = inner.next_id;
        inner.next_id += 1;
        inner.items.push(Item {
            id,
            url,
            name,
            named: given.is_some(),
            folder,
            state: State::Queued,
            error: String::new(),
            size: None,
            ranges: false,
            validator: String::new(),
            created: now(),
            finished: 0,
            bounds: Vec::new(),
            pos: Vec::new(),
            stop: Arc::new(AtomicU8::new(RUN)),
            busy: false,
            speed: 0,
            sample: (Instant::now(), 0),
        });
        let value = inner.items.last().map(Item::json).unwrap_or(Value::Null);
        self.touch(inner);
        Ok(value)
    }

    pub fn control(&self, action: &str, id: u64) -> Result<Value, Failure> {
        if id >= torrent::ID_BASE {
            let done = self.torrents.control(action, id)?;
            let mut guard = lock(&self.inner);
            self.touch(&mut guard);
            return Ok(done);
        }
        let mut guard = lock(&self.inner);
        let inner = &mut *guard;
        let index = inner.items.iter().position(|item| item.id == id).ok_or((404, "no such download".to_string()))?;
        let item = &mut inner.items[index];
        match action {
            "pause" => {
                if matches!(item.state, State::Queued | State::Running) {
                    item.stop.store(PAUSE, Ordering::Relaxed);
                    item.state = State::Paused;
                }
            }
            "resume" => {
                if matches!(item.state, State::Paused | State::Failed) {
                    item.stop = Arc::new(AtomicU8::new(RUN));
                    item.state = State::Queued;
                    item.error.clear();
                }
            }
            "cancel" => {
                if item.busy {
                    item.stop.store(CANCEL, Ordering::Relaxed);
                    item.state = State::Paused;
                } else {
                    let removed = inner.items.remove(index);
                    if removed.state != State::Done {
                        let _ = fs::remove_file(removed.part());
                    }
                }
            }
            "remove" => {
                if item.state == State::Done || (item.state == State::Failed && !item.busy) {
                    inner.items.remove(index);
                } else {
                    return Err((409, "only a finished or a failed download is taken off the list: cancel it instead".to_string()));
                }
            }
            _ => return Err((404, "no such operation".to_string())),
        }
        self.touch(inner);
        Ok(json!({ "ok": true }))
    }

    pub fn settings(&self, body: &Value) -> Result<Value, Failure> {
        let mut guard = lock(&self.inner);
        let inner = &mut *guard;
        if let Some(value) = body["max_active"].as_u64() {
            inner.max_active = within(Some(value), ACTIVE_RANGE);
        }
        if let Some(value) = body["connections"].as_u64() {
            inner.connections = within(Some(value), CONNECTIONS_RANGE);
        }
        if let Some(value) = body["limit_kb"].as_u64() {
            inner.limit_kb = value.min(LIMIT_KB_MAX);
            self.throttle.rate.store(inner.limit_kb * 1024, Ordering::Relaxed);
        }
        if let Some(value) = body["seed"].as_bool() {
            inner.seed = value;
        }
        self.torrents.configure(inner.seed, inner.limit_kb);
        self.save_config(inner);
        self.touch(inner);
        Ok(settings_json(inner))
    }

    pub fn set_folder(&self, text: &str) -> Result<Value, Failure> {
        let real = guard::usable_folder(text).map_err(|message| (400, message))?;
        let probe = real.join(".getmu-write-test");
        File::create(&probe).map_err(|error| (403, format!("the folder cannot be written: {error}")))?;
        let _ = fs::remove_file(probe);
        let mut guard = lock(&self.inner);
        let inner = &mut *guard;
        inner.folder = Some(real.clone());
        self.save_config(inner);
        self.touch(inner);
        Ok(json!({ "ok": true, "folder": display(&real) }))
    }

    pub fn folder_text(&self) -> Option<String> {
        lock(&self.inner).folder.as_ref().map(|path| display(path))
    }

    pub fn state(&self, since: u64, wait_ms: u64) -> Value {
        let mut guard = lock(&self.inner);
        if guard.counter <= since && wait_ms > 0 {
            let limit = Duration::from_millis(wait_ms.min(WAIT_LIMIT_MS));
            let started = Instant::now();
            while guard.counter <= since {
                let left = limit.saturating_sub(started.elapsed());
                if left.is_zero() {
                    break;
                }
                guard = self.signal.wait_timeout(guard, left).unwrap_or_else(|poisoned| poisoned.into_inner()).0;
            }
        }
        json!({
            "counter": guard.counter,
            "folder": guard.folder.as_ref().map(|path| display(path)),
            "settings": settings_json(&guard),
            "items": guard.items.iter().map(Item::json).chain(self.torrents.items()).collect::<Vec<_>>(),
        })
    }

    pub fn location(&self, id: u64) -> Result<(PathBuf, bool), Failure> {
        if id >= torrent::ID_BASE {
            return self.torrents.location(id).map(|path| (path, false)).ok_or((404, "no such download".to_string()));
        }
        let guard = lock(&self.inner);
        let item = guard.items.iter().find(|item| item.id == id).ok_or((404, "no such download".to_string()))?;
        let file = item.folder.join(&item.name);
        if item.state == State::Done && file.exists() {
            Ok((file, true))
        } else {
            Ok((item.folder.clone(), false))
        }
    }
}

fn settings_json(inner: &Inner) -> Value {
    json!({ "max_active": inner.max_active, "connections": inner.connections, "limit_kb": inner.limit_kb, "seed": inner.seed })
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::AtomicUsize;
    use tiny_http::{Header, Response, Server};

    const FILL: u8 = 251;

    fn content(size: usize) -> Vec<u8> {
        (0..size).map(|index| (index % FILL as usize) as u8).collect()
    }

    fn serve(size: usize, ranges: bool, hits: Arc<AtomicUsize>) -> String {
        let server = Server::http("127.0.0.1:0").expect("a server");
        let address = format!("http://127.0.0.1:{}", server.server_addr().to_ip().expect("an address").port());
        std::thread::spawn(move || {
            for request in server.incoming_requests() {
                hits.fetch_add(1, Ordering::Relaxed);
                let data = content(size);
                let range = request.headers().iter().find(|item| item.field.as_str().as_str().eq_ignore_ascii_case("range")).map(|item| item.value.as_str().to_string());
                let name = Header::from_bytes("Content-Disposition", "attachment; filename=\"sample file.bin\"").unwrap();
                match range.filter(|_| ranges).and_then(|text| text.strip_prefix("bytes=").map(str::to_string)) {
                    Some(text) => {
                        let (from, to) = text.split_once('-').unwrap();
                        let from: usize = from.parse().unwrap();
                        let to: usize = if to.is_empty() { size - 1 } else { to.parse().unwrap() };
                        let body = data[from..=to].to_vec();
                        let response = Response::from_data(body).with_status_code(206).with_header(name).with_header(Header::from_bytes("Content-Range", format!("bytes {from}-{to}/{size}")).unwrap());
                        let _ = request.respond(response);
                    }
                    None => {
                        let _ = request.respond(Response::from_data(data).with_header(name));
                    }
                }
            }
        });
        format!("{address}/file")
    }

    fn folder(name: &str) -> PathBuf {
        let path = std::env::temp_dir().join(format!("getmu-test-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&path);
        fs::create_dir_all(&path).unwrap();
        fs::canonicalize(path).unwrap()
    }

    fn wait_for(manager: &Manager, id: u64, state: &str) -> Value {
        let started = Instant::now();
        loop {
            let snapshot = manager.state(0, 0);
            let item = snapshot["items"].as_array().unwrap().iter().find(|item| item["id"] == id).cloned();
            if let Some(item) = item {
                if item["state"] == state {
                    return item;
                }
                assert!(item["state"] != "failed" || state == "failed", "failed: {}", item["error"]);
            }
            assert!(started.elapsed() < Duration::from_secs(30), "no {state} in time");
            std::thread::sleep(Duration::from_millis(50));
        }
    }

    fn started(name: &str) -> (Arc<Manager>, PathBuf) {
        let manager = Manager::new(true, false);
        let path = folder(name);
        manager.set_folder(&display(&path)).expect("a folder");
        (manager, path)
    }

    #[test]
    fn a_file_is_downloaded_in_parts() {
        let size = 5 * 1024 * 1024 + 123;
        let url = serve(size, true, Arc::new(AtomicUsize::new(0)));
        let (manager, path) = started("parts");
        let item = manager.add(&url, None).unwrap();
        let id = item["id"].as_u64().unwrap();
        let done = wait_for(&manager, id, "done");
        assert_eq!(done["name"], "sample file.bin");
        assert_eq!(done["connections"], 4);
        assert_eq!(done["size"], size as u64);
        assert_eq!(fs::read(path.join("sample file.bin")).unwrap(), content(size));
        assert!(!path.join("sample file.bin.part").exists());
    }

    #[test]
    fn a_server_without_ranges_gives_one_connection() {
        let size = 3 * 1024 * 1024;
        let url = serve(size, false, Arc::new(AtomicUsize::new(0)));
        let (manager, path) = started("single");
        let id = manager.add(&url, Some("mine.bin")).unwrap()["id"].as_u64().unwrap();
        let done = wait_for(&manager, id, "done");
        assert_eq!(done["connections"], 1);
        assert_eq!(done["ranges"], false);
        assert_eq!(done["name"], "mine.bin");
        assert_eq!(fs::read(path.join("mine.bin")).unwrap(), content(size));
    }

    #[test]
    fn a_second_download_gets_another_name() {
        let url = serve(1024, true, Arc::new(AtomicUsize::new(0)));
        let (manager, path) = started("names");
        let first = manager.add(&url, None).unwrap()["id"].as_u64().unwrap();
        wait_for(&manager, first, "done");
        let second = manager.add(&url, None).unwrap()["id"].as_u64().unwrap();
        let done = wait_for(&manager, second, "done");
        assert_eq!(done["name"], "sample file (1).bin");
        assert!(path.join("sample file.bin").exists() && path.join("sample file (1).bin").exists());
    }

    #[test]
    fn a_paused_download_goes_on_where_it_stopped() {
        let size = 6 * 1024 * 1024;
        let url = serve(size, true, Arc::new(AtomicUsize::new(0)));
        let (manager, path) = started("pause");
        manager.settings(&json!({ "limit_kb": 2048 })).unwrap();
        let id = manager.add(&url, None).unwrap()["id"].as_u64().unwrap();
        let running = wait_for(&manager, id, "running");
        assert!(running["size"].is_null() || running["size"].is_number());
        std::thread::sleep(Duration::from_millis(800));
        manager.control("pause", id).unwrap();
        let paused = wait_for(&manager, id, "paused");
        let before = paused["done"].as_u64().unwrap();
        assert!(before < size as u64);
        manager.settings(&json!({ "limit_kb": 0 })).unwrap();
        manager.control("resume", id).unwrap();
        let done = wait_for(&manager, id, "done");
        assert_eq!(done["done"], size as u64);
        assert_eq!(fs::read(path.join("sample file.bin")).unwrap(), content(size));
    }

    #[test]
    fn a_cancelled_download_leaves_no_file() {
        let size = 6 * 1024 * 1024;
        let url = serve(size, true, Arc::new(AtomicUsize::new(0)));
        let (manager, path) = started("cancel");
        manager.settings(&json!({ "limit_kb": 1024 })).unwrap();
        let id = manager.add(&url, None).unwrap()["id"].as_u64().unwrap();
        wait_for(&manager, id, "running");
        std::thread::sleep(Duration::from_millis(500));
        manager.control("cancel", id).unwrap();
        let started = Instant::now();
        while manager.state(0, 0)["items"].as_array().unwrap().iter().any(|item| item["id"] == id) {
            assert!(started.elapsed() < Duration::from_secs(10), "the item stayed");
            std::thread::sleep(Duration::from_millis(50));
        }
        assert_eq!(fs::read_dir(&path).unwrap().count(), 0);
    }

    #[test]
    fn a_private_address_is_refused_unless_allowed() {
        let url = serve(1024, true, Arc::new(AtomicUsize::new(0)));
        let manager = Manager::new(false, false);
        let path = folder("private");
        manager.set_folder(&display(&path)).unwrap();
        let id = manager.add(&url, None).unwrap()["id"].as_u64().unwrap();
        let failed = wait_for(&manager, id, "failed");
        assert!(failed["error"].as_str().unwrap().contains("not on the internet"), "{}", failed["error"]);
        assert_eq!(fs::read_dir(&path).unwrap().count(), 0);
    }

    #[test]
    fn bad_input_is_refused() {
        let (manager, _) = started("bad");
        assert_eq!(manager.add("file:///etc/passwd", None).unwrap_err().0, 400);
        assert_eq!(manager.control("pause", 999).unwrap_err().0, 404);
        assert_eq!(manager.set_folder("relative/path").unwrap_err().0, 400);
        assert_eq!(manager.set_folder("C:\\").map(|_| 0).unwrap_or(400), 400);
    }

    #[test]
    fn the_limits_of_the_settings_hold() {
        let (manager, _) = started("limits");
        let settings = manager.settings(&json!({ "max_active": 99, "connections": 0, "limit_kb": 99999999999u64 })).unwrap();
        assert_eq!(settings["max_active"], 8);
        assert_eq!(settings["connections"], 1);
        assert_eq!(settings["limit_kb"], 1_000_000u64);
    }
}
