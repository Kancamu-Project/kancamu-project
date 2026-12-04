use std::collections::HashMap;
use std::io::Read;
use std::net::TcpListener;
use std::process::{Child, Command, Stdio};
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::{Duration, Instant};

use serde_json::{Value, json};
use tiny_http::{Header, Method, Request, Response, Server};

use crate::catalog::{self, Service, Tool};
use crate::{install, platform, release, store, version};

pub const PORT: u16 = 8192;
const PORT_TRIES: u16 = 8;
const THREADS: usize = 8;
const IDLE: Duration = Duration::from_secs(600);
const SWEEP: Duration = Duration::from_secs(30);
const JOB_KEEP: Duration = Duration::from_secs(60);
const LIST_AGE: Duration = Duration::from_secs(3600);
const LIST_RETRY: Duration = Duration::from_secs(30);
const START_WAIT: Duration = Duration::from_secs(10);
const START_STEP: Duration = Duration::from_millis(100);
const TOOL_TIMEOUT: Duration = Duration::from_secs(60);
const MAX_BODY: u64 = 8 * 1024 * 1024;
const MAX_ANSWER: u64 = 32 * 1024 * 1024;
const NAME: &str = "toolsmu";
const PING: &str = "ping";
const INSTALL: &str = "install";
const RUN: &str = "run";
const STOP: &str = "stop";

pub struct Config {
    pub origins: Vec<String>,
}

struct Running {
    child: Child,
    port: u16,
    used: Instant,
}

struct Job {
    name: String,
    stage: &'static str,
    done: u64,
    total: u64,
    error: Option<String>,
    began: Instant,
    ended: Option<Instant>,
}

struct Shared {
    config: Config,
    port: u16,
    agent: ureq::Agent,
    list: Mutex<(Vec<Tool>, Option<Instant>)>,
    running: Mutex<HashMap<String, Running>>,
    jobs: Mutex<HashMap<String, Job>>,
    starting: Mutex<()>,
}

pub fn origins(extra: &[String]) -> Vec<String> {
    let mut origins = vec![catalog::site()];
    if let Ok(list) = std::env::var("TOOLSMU_ORIGINS") {
        origins.extend(list.split(',').map(str::to_string));
    }
    origins.extend(extra.iter().cloned());
    let mut clean: Vec<String> = Vec::new();
    for origin in origins.iter().map(|origin| origin.trim().trim_end_matches('/').to_string()).filter(|origin| !origin.is_empty()) {
        if !clean.contains(&origin) {
            clean.push(origin);
        }
    }
    clean
}

pub fn in_use(port: u16) -> bool {
    TcpListener::bind(("127.0.0.1", port)).is_err()
}

pub fn ping(port: u16) -> Option<Value> {
    if !in_use(port) {
        return None;
    }
    let agent = ureq::AgentBuilder::new().timeout(Duration::from_secs(2)).build();
    let value: Value = agent.get(&format!("http://127.0.0.1:{port}/{PING}")).call().ok()?.into_json().ok()?;
    (value["name"] == NAME).then_some(value)
}

pub fn running_port() -> Option<u16> {
    (PORT..PORT + PORT_TRIES).find(|port| ping(*port).is_some())
}

pub fn stop(port: u16) -> Result<(), String> {
    let agent = ureq::AgentBuilder::new().timeout(Duration::from_secs(5)).build();
    agent.post(&format!("http://127.0.0.1:{port}/{STOP}")).send_bytes(&[]).map(|_| ()).map_err(|error| error.to_string())
}

fn lock<T>(mutex: &Mutex<T>) -> MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(|poisoned| poisoned.into_inner())
}

fn header(name: &str, value: &str) -> Header {
    Header::from_bytes(name.as_bytes(), value.as_bytes()).expect("a header")
}

fn request_header(request: &Request, name: &str) -> Option<String> {
    request.headers().iter().find(|item| item.field.as_str().as_str().eq_ignore_ascii_case(name)).map(|item| item.value.as_str().to_string())
}

fn cors(response: &mut Response<std::io::Cursor<Vec<u8>>>, origin: Option<&str>) {
    if let Some(origin) = origin {
        response.add_header(header("Access-Control-Allow-Origin", origin));
        response.add_header(header("Vary", "Origin"));
    }
}

fn answer(request: Request, status: u16, body: Value, origin: Option<&str>) {
    let mut response = Response::from_string(body.to_string()).with_status_code(status);
    response.add_header(header("Content-Type", "application/json; charset=utf-8"));
    response.add_header(header("Cache-Control", "no-store"));
    response.add_header(header("X-Content-Type-Options", "nosniff"));
    cors(&mut response, origin);
    let _ = request.respond(response);
}

pub fn split(url: &str) -> (Vec<&str>, &str) {
    let (path, query) = url.split_once('?').unwrap_or((url, ""));
    (path.trim_matches('/').split('/').filter(|part| !part.is_empty()).collect(), query)
}

pub fn free_port() -> Result<u16, String> {
    let listener = TcpListener::bind("127.0.0.1:0").map_err(|error| error.to_string())?;
    listener.local_addr().map(|address| address.port()).map_err(|error| error.to_string())
}

impl Shared {
    fn cached(&self) -> Vec<Tool> {
        lock(&self.list).0.clone()
    }

    fn tools(&self) -> Vec<Tool> {
        let due = {
            let mut list = lock(&self.list);
            let wait = if list.0.is_empty() { LIST_RETRY } else { LIST_AGE };
            let due = list.1.is_none_or(|at| at.elapsed() > wait);
            if due {
                list.1 = Some(Instant::now());
            }
            due
        };
        if due {
            if let Ok(tools) = catalog::load(&self.agent) {
                lock(&self.list).0 = tools;
            }
        }
        self.cached()
    }

    fn installed(&self, id: &str) -> bool {
        store::load().installed.contains_key(id)
    }

    fn job(&self, tool: &Tool, change: impl FnOnce(&mut Job)) {
        let mut jobs = lock(&self.jobs);
        let job = jobs.entry(tool.id.clone()).or_insert_with(|| Job { name: tool.name.clone(), stage: "checking", done: 0, total: 0, error: None, began: Instant::now(), ended: None });
        change(job);
    }

    fn install(&self, tool: &Tool) -> Result<String, String> {
        let _starting = lock(&self.starting);
        lock(&self.jobs).remove(&tool.id);
        self.job(tool, |_| {});
        let result = self.install_now(tool);
        self.job(tool, |job| {
            job.ended = Some(Instant::now());
            match &result {
                Ok(_) => job.stage = "done",
                Err(message) => {
                    job.stage = "failed";
                    job.error = Some(message.clone());
                }
            }
        });
        result
    }

    fn install_now(&self, tool: &Tool) -> Result<String, String> {
        let mut state = store::load();
        let latest = release::fetch(&self.agent, tool)?;
        let previous = state.installed.get(&tool.id).cloned();
        if let Some(installed) = &previous {
            if !version::is_newer(&latest.version, &installed.version) {
                return Ok(installed.version.clone());
            }
        }
        let progress = |done: u64, total: u64| {
            self.job(tool, |job| {
                job.done = done;
                job.total = total;
                job.stage = if total > 0 && done >= total { "installing" } else { "downloading" };
            });
        };
        let installed = install::install(tool, &latest, previous.as_ref(), &progress)?;
        let number = installed.version.clone();
        state.installed.insert(tool.id.clone(), installed);
        store::save(&state)?;
        Ok(number)
    }

    fn start(&self, tool: &Tool, service: &Service) -> Result<u16, String> {
        let _starting = lock(&self.starting);
        {
            let mut running = lock(&self.running);
            if let Some(item) = running.get_mut(&tool.id) {
                if item.child.try_wait().ok().flatten().is_none() {
                    item.used = Instant::now();
                    return Ok(item.port);
                }
                running.remove(&tool.id);
            }
        }
        let state = store::load();
        let installed = state.installed.get(&tool.id).ok_or("it is not installed")?;
        let exe = install::program_of(installed).ok_or("the program was not found, install it again")?;
        let port = free_port()?;
        let mut command = Command::new(&exe);
        command.arg(&service.port_argument).arg(port.to_string());
        for origin in &self.config.origins {
            command.arg(&service.origin_argument).arg(origin);
        }
        command.args(&service.arguments).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
        if let Some(dir) = exe.parent() {
            command.current_dir(dir);
        }
        platform::hide(&mut command);
        let mut child = command.spawn().map_err(|error| error.to_string())?;
        let began = Instant::now();
        let probe = ureq::AgentBuilder::new().timeout(Duration::from_secs(2)).build();
        loop {
            if in_use(port) && probe.get(&format!("http://127.0.0.1:{port}/{PING}")).call().is_ok() {
                break;
            }
            if child.try_wait().ok().flatten().is_some() || began.elapsed() > START_WAIT {
                let _ = child.kill();
                return Err("the program did not start".to_string());
            }
            std::thread::sleep(START_STEP);
        }
        lock(&self.running).insert(tool.id.clone(), Running { child, port, used: Instant::now() });
        Ok(port)
    }

    fn forget(&self, id: &str) {
        if let Some(mut item) = lock(&self.running).remove(id) {
            let _ = item.child.kill();
            let _ = item.child.wait();
        }
    }

    fn stop_all(&self) {
        let ids: Vec<String> = lock(&self.running).keys().cloned().collect();
        for id in ids {
            self.forget(&id);
        }
    }

    fn sweep(&self) {
        lock(&self.jobs).retain(|_, job| job.ended.is_none_or(|at| at.elapsed() < JOB_KEEP));
        let idle: Vec<String> = lock(&self.running)
            .iter_mut()
            .filter_map(|(id, item)| (item.used.elapsed() > IDLE || item.child.try_wait().ok().flatten().is_some()).then(|| id.clone()))
            .collect();
        for id in idle {
            self.forget(&id);
        }
    }

    fn forward(&self, port: u16, request: &mut Request, target: &str) -> Result<(u16, Option<String>, Vec<u8>), (u16, String)> {
        let method = request.method().clone();
        let mut body = Vec::new();
        if method == Method::Post {
            request.as_reader().take(MAX_BODY + 1).read_to_end(&mut body).map_err(|_| (413, "the request is too big".to_string()))?;
            if body.len() as u64 > MAX_BODY {
                return Err((413, "the request is too big".to_string()));
            }
        }
        let url = format!("http://127.0.0.1:{port}{target}");
        let mut outgoing = self.agent.request(method.as_str(), &url);
        for name in ["Content-Type", "Authorization", "Origin"] {
            if let Some(value) = request_header(request, name) {
                outgoing = outgoing.set(name, &value);
            }
        }
        let result = if method == Method::Post { outgoing.send_bytes(&body) } else { outgoing.call() };
        let response = match result {
            Ok(response) => response,
            Err(ureq::Error::Status(_, response)) => response,
            Err(error) => return Err((502, error.to_string())),
        };
        let status = response.status();
        let kind = response.header("Content-Type").map(str::to_string);
        let mut bytes = Vec::new();
        response.into_reader().take(MAX_ANSWER).read_to_end(&mut bytes).map_err(|error| (502, error.to_string()))?;
        Ok((status, kind, bytes))
    }
}

fn describe(shared: &Shared) -> Value {
    let running = lock(&shared.running);
    let all = shared.cached();
    let tools: Vec<Value> = all.iter().filter(|tool| tool.service.is_some()).map(|tool| json!({ "id": tool.id, "name": tool.name, "description": tool.description, "installed": shared.installed(&tool.id), "running": running.contains_key(&tool.id) })).collect();
    let apps: Vec<Value> = all.iter().filter(|tool| tool.service.is_none()).map(|tool| json!({ "id": tool.id, "name": tool.name, "description": tool.description, "installed": shared.installed(&tool.id) })).collect();
    let mut installs: Vec<(Instant, Value)> = lock(&shared.jobs)
        .iter()
        .map(|(id, job)| (job.began, json!({ "id": id, "name": job.name, "stage": job.stage, "done": job.done, "total": job.total, "error": job.error })))
        .collect();
    installs.sort_by_key(|(began, _)| *began);
    let installs: Vec<Value> = installs.into_iter().map(|(_, value)| value).collect();
    json!({ "name": NAME, "version": env!("CARGO_PKG_VERSION"), "tools": tools, "apps": apps, "installs": installs })
}

fn handle(shared: &Shared, mut request: Request) {
    let origin = request_header(&request, "Origin");
    let allowed = origin.as_deref().filter(|origin| shared.config.origins.iter().any(|item| item == origin)).map(str::to_string);
    let host_ok = request_header(&request, "Host").is_some_and(|host| host == format!("127.0.0.1:{}", shared.port) || host == format!("localhost:{}", shared.port));
    if !host_ok {
        return answer(request, 403, json!({ "error": "wrong Host" }), None);
    }
    if origin.is_some() && allowed.is_none() {
        return answer(request, 403, json!({ "error": "this origin is not allowed (see --origin)" }), None);
    }
    let allowed = allowed.as_deref();
    let method = request.method().clone();
    if method == Method::Options {
        let mut response = Response::empty(204);
        if let Some(origin) = allowed {
            response.add_header(header("Access-Control-Allow-Origin", origin));
            response.add_header(header("Access-Control-Allow-Methods", "GET, POST, OPTIONS"));
            response.add_header(header("Access-Control-Allow-Headers", "authorization, content-type"));
            response.add_header(header("Access-Control-Allow-Private-Network", "true"));
            response.add_header(header("Access-Control-Max-Age", "600"));
            response.add_header(header("Vary", "Origin"));
        }
        let _ = request.respond(response);
        return;
    }
    if method != Method::Get && method != Method::Post {
        return answer(request, 405, json!({ "error": "use GET or POST" }), allowed);
    }
    let url = request.url().to_string();
    let (parts, query) = split(&url);
    match parts.as_slice() {
        [first] if *first == PING && method == Method::Get => answer(request, 200, describe(shared), allowed),
        [first] if *first == STOP && method == Method::Post => {
            if origin.is_some() {
                return answer(request, 403, json!({ "error": "only a program on this computer can stop mu" }), None);
            }
            answer(request, 200, json!({ "stopped": true }), None);
            shared.stop_all();
            std::process::exit(0);
        }
        [first, id] if *first == INSTALL && method == Method::Post => {
            let tools = shared.tools();
            let Some(tool) = catalog::find(&tools, id) else {
                return answer(request, 404, json!({ "error": "no such tool" }), allowed);
            };
            match shared.install(tool) {
                Ok(number) => answer(request, 200, json!({ "id": tool.id, "installed": true, "version": number }), allowed),
                Err(message) => answer(request, 502, json!({ "error": message }), allowed),
            }
        }
        [first, id] if *first == RUN && method == Method::Post => {
            let tools = shared.tools();
            let Some(tool) = catalog::find(&tools, id).filter(|tool| tool.service.is_none()) else {
                return answer(request, 404, json!({ "error": "no such app" }), allowed);
            };
            let state = store::load();
            let Some(installed) = state.installed.get(&tool.id) else {
                return answer(request, 409, json!({ "error": "it is not installed" }), allowed);
            };
            match install::launch(installed, &[]) {
                Ok(_) => answer(request, 200, json!({ "id": tool.id, "started": true }), allowed),
                Err(message) => answer(request, 502, json!({ "error": message }), allowed),
            }
        }
        [id, rest @ ..] => {
            let tools = shared.tools();
            let Some(tool) = catalog::find(&tools, id) else {
                return answer(request, 404, json!({ "error": "no such tool" }), allowed);
            };
            let Some(service) = &tool.service else {
                return answer(request, 404, json!({ "error": "no such tool" }), allowed);
            };
            let installed = shared.installed(&tool.id);
            if rest == [PING] && method == Method::Get && !installed {
                return answer(request, 200, json!({ "name": tool.id, "installed": false }), allowed);
            }
            if !installed {
                if let Err(message) = shared.install(tool) {
                    return answer(request, 502, json!({ "error": format!("{} cannot be installed: {message}", tool.name) }), allowed);
                }
            }
            let port = match shared.start(tool, service) {
                Ok(port) => port,
                Err(message) => return answer(request, 502, json!({ "error": format!("{} cannot start: {message}", tool.name) }), allowed),
            };
            let target = format!("/{}{}{}", rest.join("/"), if query.is_empty() { "" } else { "?" }, query);
            match shared.forward(port, &mut request, &target) {
                Ok((status, kind, bytes)) => {
                    let mut response = Response::from_data(bytes).with_status_code(status);
                    response.add_header(header("Content-Type", kind.as_deref().unwrap_or("application/json; charset=utf-8")));
                    response.add_header(header("Cache-Control", "no-store"));
                    response.add_header(header("X-Content-Type-Options", "nosniff"));
                    cors(&mut response, allowed);
                    let _ = request.respond(response);
                }
                Err((status, message)) => {
                    if status == 502 {
                        shared.forget(&tool.id);
                    }
                    answer(request, status, json!({ "error": message }), allowed);
                }
            }
        }
        _ => answer(request, 404, json!({ "error": "no such operation" }), allowed),
    }
}

pub fn serve(extra: &[String]) -> Result<(), String> {
    if let Some(port) = running_port() {
        return Err(format!("mu is already running on port {port}"));
    }
    let (server, port) = (PORT..PORT + PORT_TRIES)
        .find_map(|port| Server::http(format!("127.0.0.1:{port}")).ok().map(|server| (server, port)))
        .ok_or_else(|| format!("no port from {PORT} to {} is free", PORT + PORT_TRIES - 1))?;
    let shared = Arc::new(Shared {
        config: Config { origins: origins(extra) },
        port,
        agent: ureq::AgentBuilder::new().timeout_connect(Duration::from_secs(5)).timeout(TOOL_TIMEOUT).user_agent(concat!("toolsmu/", env!("CARGO_PKG_VERSION"))).build(),
        list: Mutex::new((Vec::new(), None)),
        running: Mutex::new(HashMap::new()),
        jobs: Mutex::new(HashMap::new()),
        starting: Mutex::new(()),
    });
    println!("Toolsmu {} on 127.0.0.1:{port}", env!("CARGO_PKG_VERSION"));
    let server = Arc::new(server);
    let loader = shared.clone();
    std::thread::spawn(move || {
        loader.tools();
    });
    let sweeper = shared.clone();
    std::thread::spawn(move || loop {
        std::thread::sleep(SWEEP);
        sweeper.sweep();
    });
    let workers: Vec<_> = (0..THREADS)
        .map(|_| {
            let (server, shared) = (server.clone(), shared.clone());
            std::thread::spawn(move || {
                for request in server.incoming_requests() {
                    handle(&shared, request);
                }
            })
        })
        .collect();
    for worker in workers {
        let _ = worker.join();
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_url_is_split_into_its_parts_and_its_query() {
        assert_eq!(split("/steamu/search?q=a&b=c"), (vec!["steamu", "search"], "q=a&b=c"));
        assert_eq!(split("/ping"), (vec!["ping"], ""));
        assert_eq!(split("/"), (Vec::<&str>::new(), ""));
        assert_eq!(split("/muai//read/"), (vec!["muai", "read"], ""));
    }

    #[test]
    fn the_origins_are_the_site_and_what_is_added_without_repeats() {
        let list = origins(&["http://127.0.0.1:5173/".to_string(), "http://127.0.0.1:5173".to_string(), " ".to_string()]);
        assert_eq!(list[0], catalog::site());
        assert_eq!(list.iter().filter(|item| item.as_str() == "http://127.0.0.1:5173").count(), 1);
        assert!(list.iter().all(|item| !item.ends_with('/') && !item.is_empty()));
    }

    #[test]
    fn the_ping_lists_the_installs_with_their_progress() {
        let shared = Shared {
            config: Config { origins: Vec::new() },
            port: 0,
            agent: ureq::AgentBuilder::new().build(),
            list: Mutex::new((Vec::new(), None)),
            running: Mutex::new(HashMap::new()),
            jobs: Mutex::new(HashMap::new()),
            starting: Mutex::new(()),
        };
        let tool = Tool { id: "app".to_string(), name: "App".to_string(), description: String::new(), github: None, latest: None, service: None };
        shared.job(&tool, |job| {
            job.stage = "downloading";
            job.done = 5;
            job.total = 10;
        });
        let ping = describe(&shared);
        assert_eq!(ping["installs"][0]["id"], "app");
        assert_eq!(ping["installs"][0]["stage"], "downloading");
        assert_eq!(ping["installs"][0]["done"], 5);
        assert_eq!(ping["installs"][0]["total"], 10);
        shared.job(&tool, |job| job.ended = Some(Instant::now() - JOB_KEEP * 2));
        shared.sweep();
        assert!(describe(&shared)["installs"].as_array().unwrap().is_empty());
    }

    #[test]
    fn a_free_port_is_given() {
        assert!(free_port().unwrap() > 0);
    }
}
