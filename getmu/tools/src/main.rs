mod engine;
mod guard;
mod store;
mod torrent;

use serde_json::{json, Value};
use std::io::Read;
use std::path::Path;
use std::process::Command;
use std::sync::Arc;
use tiny_http::{Header, Method, Request, Response, Server};

const DEFAULT_PORT: u16 = 47618;
const DEFAULT_ORIGIN: &str = "https://kancamu.site";
const THREADS: usize = 12;
const MAX_BODY: u64 = 6 * 1024 * 1024;
const TOKEN_BYTES: usize = 24;
const TOKEN_MIN: usize = 16;
const WAIT_DEFAULT_MS: u64 = 20_000;

struct Config {
    port: u16,
    origins: Vec<String>,
    token: String,
    allow_private: bool,
}

fn random_token() -> String {
    let mut bytes = [0u8; TOKEN_BYTES];
    getrandom::getrandom(&mut bytes).expect("random bytes");
    bytes.iter().map(|byte| format!("{byte:02x}")).collect()
}

fn parse_args(args: Vec<String>) -> Result<Config, String> {
    let mut port = std::env::var("GETMU_PORT").ok().and_then(|text| text.parse().ok()).unwrap_or(DEFAULT_PORT);
    let mut origins = vec![DEFAULT_ORIGIN.to_string()];
    if let Ok(list) = std::env::var("GETMU_ORIGINS") {
        origins.extend(list.split(',').map(|origin| origin.trim().trim_end_matches('/').to_string()).filter(|origin| !origin.is_empty()));
    }
    let (mut token, mut allow_private) = (None, false);
    let mut args = args.into_iter();
    while let Some(argument) = args.next() {
        match argument.as_str() {
            "--port" => port = args.next().and_then(|text| text.parse().ok()).ok_or("--port needs a number")?,
            "--origin" => origins.push(args.next().ok_or("--origin needs an address")?.trim_end_matches('/').to_string()),
            "--token" => token = Some(args.next().ok_or("--token needs a text")?),
            "--allow-private" => allow_private = true,
            other => return Err(format!("unknown option: {other}")),
        }
    }
    let token = match token {
        Some(text) if text.len() >= TOKEN_MIN => text,
        Some(_) => return Err(format!("--token needs at least {TOKEN_MIN} characters")),
        None => random_token(),
    };
    Ok(Config { port, origins, token, allow_private })
}

fn header(name: &str, value: &str) -> Header {
    Header::from_bytes(name.as_bytes(), value.as_bytes()).expect("a header")
}

fn request_header(request: &Request, name: &str) -> Option<String> {
    request.headers().iter().find(|item| item.field.as_str().as_str().eq_ignore_ascii_case(name)).map(|item| item.value.as_str().to_string())
}

fn same(a: &str, b: &str) -> bool {
    a.len() == b.len() && a.bytes().zip(b.bytes()).fold(0u8, |acc, (x, y)| acc | (x ^ y)) == 0
}

fn answer(request: Request, status: u16, body: Value, origin: Option<&str>) {
    let mut response = Response::from_string(body.to_string()).with_status_code(status);
    response.add_header(header("Content-Type", "application/json; charset=utf-8"));
    response.add_header(header("Cache-Control", "no-store"));
    response.add_header(header("X-Content-Type-Options", "nosniff"));
    if let Some(origin) = origin {
        response.add_header(header("Access-Control-Allow-Origin", origin));
        response.add_header(header("Vary", "Origin"));
    }
    let _ = request.respond(response);
}

fn number(body: &Value, name: &str) -> Result<u64, engine::Failure> {
    body[name].as_u64().ok_or((400, format!("{name} must be a number")))
}

fn reveal(manager: &engine::Manager, id: u64) -> Result<Value, engine::Failure> {
    let (path, is_file) = manager.location(id)?;
    let result = if cfg!(windows) {
        let mut command = Command::new("explorer.exe");
        if is_file {
            command.arg(format!("/select,{}", guard::display(&path)));
        } else {
            command.arg(&path);
        }
        command.spawn()
    } else if cfg!(target_os = "macos") {
        let mut command = Command::new("open");
        if is_file {
            command.arg("-R");
        }
        command.arg(&path).spawn()
    } else {
        let folder: &Path = if is_file { path.parent().unwrap_or(&path) } else { &path };
        Command::new("xdg-open").arg(folder).spawn()
    };
    result.map(|_| json!({ "ok": true })).map_err(|error| (500, format!("the folder cannot be opened: {error}")))
}

fn route(manager: &engine::Manager, path: &str, body: &Value) -> Result<Value, engine::Failure> {
    match path {
        "/state" => Ok(manager.state(body["since"].as_u64().unwrap_or(0), body["wait"].as_u64().unwrap_or(WAIT_DEFAULT_MS))),
        "/add-file" => manager.add_file(body["file"].as_str().unwrap_or("")),
        "/add" => manager.add(body["url"].as_str().unwrap_or(""), body["name"].as_str()),
        "/pause" | "/resume" | "/cancel" | "/remove" => manager.control(&path[1..], number(body, "id")?),
        "/settings" => manager.settings(body),
        "/browse" => store::browse(body["path"].as_str().unwrap_or("")),
        "/folder" => manager.set_folder(body["path"].as_str().unwrap_or("")),
        "/open" => reveal(manager, number(body, "id")?),
        _ => Err((404, "no such operation".to_string())),
    }
}

fn handle(config: &Config, manager: &engine::Manager, mut request: Request) {
    let origin = request_header(&request, "Origin");
    let allowed = origin.as_deref().filter(|origin| config.origins.iter().any(|item| item == origin));
    let host_ok = request_header(&request, "Host").map(|host| host == format!("127.0.0.1:{}", config.port) || host == format!("localhost:{}", config.port)).unwrap_or(false);
    if !host_ok {
        return answer(request, 403, json!({ "error": "wrong Host" }), None);
    }
    if origin.is_some() && allowed.is_none() {
        return answer(request, 403, json!({ "error": "this origin is not allowed (see --origin)" }), None);
    }
    if *request.method() == Method::Options {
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
    let token = request_header(&request, "Authorization").and_then(|value| value.strip_prefix("Bearer ").map(str::to_string)).unwrap_or_default();
    let path = request.url().split('?').next().unwrap_or("").to_string();
    let method = request.method().clone();
    if method == Method::Get && path == "/ping" {
        return answer(request, 200, json!({ "name": "getmu", "version": env!("CARGO_PKG_VERSION"), "folder": manager.folder_text(), "authorized": same(&token, &config.token) }), allowed);
    }
    if method == Method::Post && path == "/pair" {
        return match allowed {
            Some(_) => answer(request, 200, json!({ "token": config.token, "folder": manager.folder_text() }), allowed),
            None => answer(request, 400, json!({ "error": "pairing is for a web page: give the token with --token" }), None),
        };
    }
    if !same(&token, &config.token) {
        return answer(request, 401, json!({ "error": "the token is missing or wrong" }), allowed);
    }
    if method != Method::Post {
        return answer(request, 405, json!({ "error": "use POST" }), allowed);
    }
    let mut raw = String::new();
    if request.as_reader().take(MAX_BODY + 1).read_to_string(&mut raw).is_err() || raw.len() as u64 > MAX_BODY {
        return answer(request, 413, json!({ "error": "the request is too big or is not a text" }), allowed);
    }
    let body: Value = if raw.trim().is_empty() {
        json!({})
    } else {
        match serde_json::from_str(&raw) {
            Ok(body) => body,
            Err(_) => return answer(request, 400, json!({ "error": "the body must be JSON" }), allowed),
        }
    };
    match route(manager, &path, &body) {
        Ok(value) => answer(request, 200, value, allowed),
        Err((status, message)) => answer(request, status, json!({ "error": message }), allowed),
    }
}

fn main() {
    let config = match parse_args(std::env::args().skip(1).collect()) {
        Ok(config) => Arc::new(config),
        Err(message) => {
            eprintln!("{message}\n\nUsage: getmu [--port {DEFAULT_PORT}] [--origin <address>]... [--token <text>]");
            std::process::exit(2);
        }
    };
    let address = format!("127.0.0.1:{}", config.port);
    let server = match Server::http(&address) {
        Ok(server) => Arc::new(server),
        Err(error) => {
            eprintln!("It cannot listen on {address}: {error}\nIs another getmu already running? Use --port to choose another port.");
            std::process::exit(1);
        }
    };
    println!("getmu {} is running.", env!("CARGO_PKG_VERSION"));
    println!("  Address: http://{address}");
    println!("  Origins: {}", config.origins.join(", "));
    if config.allow_private {
        println!("  Warning: --allow-private lets it download from addresses of this computer and its network. Use it only to test.");
    }
    println!("Getmu finds this program and connects by itself. Press Ctrl+C to stop.\n");
    let manager = engine::Manager::new(config.allow_private, true);
    println!("  Folder : {}", manager.folder_text().unwrap_or_else(|| "none yet: choose it in Getmu".to_string()));
    let workers: Vec<_> = (0..THREADS)
        .map(|_| {
            let (server, config, manager) = (server.clone(), config.clone(), manager.clone());
            std::thread::spawn(move || {
                for request in server.incoming_requests() {
                    handle(&config, &manager, request);
                }
            })
        })
        .collect();
    for worker in workers {
        let _ = worker.join();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn args(list: &[&str]) -> Vec<String> {
        list.iter().map(|item| item.to_string()).collect()
    }

    #[test]
    fn the_site_is_always_allowed_and_others_are_added() {
        let config = parse_args(args(&["--port", "50000", "--origin", "http://127.0.0.1:5173/"])).expect("arguments");
        assert_eq!(config.port, 50000);
        assert_eq!(config.origins, vec!["https://kancamu.site".to_string(), "http://127.0.0.1:5173".to_string()]);
        assert!(!config.allow_private);
        assert!(config.token.len() >= TOKEN_MIN);
    }

    #[test]
    fn wrong_options_are_refused() {
        assert!(parse_args(args(&["--nope"])).is_err());
        assert!(parse_args(args(&["--port"])).is_err());
        assert!(parse_args(args(&["--token", "short"])).is_err());
    }

    #[test]
    fn tokens_are_compared_whole() {
        assert!(same("abcdef", "abcdef"));
        assert!(!same("abcdef", "abcdeg"));
        assert!(!same("abc", "abcdef"));
    }

    #[test]
    fn unknown_operations_and_bad_ids_are_refused() {
        let manager = engine::Manager::new(false, false);
        assert_eq!(route(&manager, "/nothing", &json!({})).unwrap_err().0, 404);
        assert_eq!(route(&manager, "/pause", &json!({})).unwrap_err().0, 400);
        assert_eq!(route(&manager, "/pause", &json!({ "id": 5 })).unwrap_err().0, 404);
        assert_eq!(route(&manager, "/add", &json!({ "url": "ftp://x/y" })).unwrap_err().0, 400);
        assert!(route(&manager, "/state", &json!({ "wait": 0 })).is_ok());
    }
}
