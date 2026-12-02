mod parse;
mod steam;
mod text;

use serde_json::{json, Value};
use std::sync::Arc;
use tiny_http::{Header, Method, Request, Response, Server};

const DEFAULT_PORT: u16 = 47616;
const DEFAULT_ORIGIN: &str = "https://kancamu.site";
const THREADS: usize = 6;

struct Config {
    port: u16,
    origins: Vec<String>,
}

fn parse_args(args: Vec<String>) -> Result<Config, String> {
    let mut port = std::env::var("STEAMU_PORT").ok().and_then(|text| text.parse().ok()).unwrap_or(DEFAULT_PORT);
    let mut origins = vec![DEFAULT_ORIGIN.to_string()];
    if let Ok(list) = std::env::var("STEAMU_ORIGINS") {
        origins.extend(list.split(',').map(|origin| origin.trim().trim_end_matches('/').to_string()).filter(|origin| !origin.is_empty()));
    }
    let mut args = args.into_iter();
    while let Some(argument) = args.next() {
        match argument.as_str() {
            "--port" => port = args.next().and_then(|text| text.parse().ok()).ok_or("--port needs a number")?,
            "--origin" => origins.push(args.next().ok_or("--origin needs an address")?.trim_end_matches('/').to_string()),
            other => return Err(format!("unknown option: {other}")),
        }
    }
    Ok(Config { port, origins })
}

fn header(name: &str, value: &str) -> Header {
    Header::from_bytes(name.as_bytes(), value.as_bytes()).expect("a header")
}

fn request_header(request: &Request, name: &str) -> Option<String> {
    request.headers().iter().find(|item| item.field.as_str().as_str().eq_ignore_ascii_case(name)).map(|item| item.value.as_str().to_string())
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

fn route(steam: &steam::Steam, path: &str, query: &steam::Query) -> Result<Value, steam::Failure> {
    let parts: Vec<&str> = path.trim_matches('/').split('/').collect();
    let id = |text: Option<&&str>| text.and_then(|text| text.parse::<u64>().ok()).ok_or((400, "the id of the app is not a number".to_string()));
    match parts.as_slice() {
        ["ping"] => Ok(json!({ "name": "steamu-api", "version": env!("CARGO_PKG_VERSION") })),
        ["search"] => steam.search(query),
        ["filters"] => steam.filters(query),
        ["suggest"] => steam.suggest(query),
        ["app", app] => steam.app(id(Some(app))?, query),
        ["reviews", app] => steam.reviews(id(Some(app))?, query),
        _ => Err((404, "no such operation".to_string())),
    }
}

fn handle(config: &Config, steam: &steam::Steam, request: Request) {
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
            response.add_header(header("Access-Control-Allow-Methods", "GET, OPTIONS"));
            response.add_header(header("Access-Control-Allow-Private-Network", "true"));
            response.add_header(header("Access-Control-Max-Age", "600"));
            response.add_header(header("Vary", "Origin"));
        }
        let _ = request.respond(response);
        return;
    }
    if *request.method() != Method::Get {
        return answer(request, 405, json!({ "error": "use GET" }), allowed);
    }
    let url = request.url().to_string();
    let (path, raw) = url.split_once('?').unwrap_or((url.as_str(), ""));
    let query: steam::Query = form_urlencoded::parse(raw.as_bytes()).map(|(name, value)| (name.into_owned(), value.into_owned())).collect();
    match route(steam, path, &query) {
        Ok(body) => answer(request, 200, body, allowed),
        Err((status, message)) => answer(request, status, json!({ "error": message }), allowed),
    }
}

fn main() {
    let config = match parse_args(std::env::args().skip(1).collect()) {
        Ok(config) => Arc::new(config),
        Err(message) => {
            eprintln!("{message}\n\nUsage: steamu-api [--port {DEFAULT_PORT}] [--origin <address>]...");
            std::process::exit(2);
        }
    };
    let address = format!("127.0.0.1:{}", config.port);
    let server = match Server::http(&address) {
        Ok(server) => Arc::new(server),
        Err(error) => {
            eprintln!("It cannot listen on {address}: {error}\nIs another steamu-api already running? Use --port to choose another port.");
            std::process::exit(1);
        }
    };
    println!("steamu-api {} is running.", env!("CARGO_PKG_VERSION"));
    println!("  Address: http://{address}");
    println!("  Origins: {}", config.origins.join(", "));
    println!("Steamu finds this program and connects by itself. Press Ctrl+C to stop.\n");
    let steam = Arc::new(steam::Steam::new());
    let workers: Vec<_> = (0..THREADS)
        .map(|_| {
            let (server, config, steam) = (server.clone(), config.clone(), steam.clone());
            std::thread::spawn(move || {
                for request in server.incoming_requests() {
                    handle(&config, &steam, request);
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
    }

    #[test]
    fn a_wrong_option_is_refused() {
        assert!(parse_args(args(&["--nope"])).is_err());
        assert!(parse_args(args(&["--port"])).is_err());
    }

    #[test]
    fn unknown_operations_and_bad_ids_are_refused() {
        let steam = steam::Steam::new();
        assert_eq!(route(&steam, "/nothing", &Vec::new()).unwrap_err().0, 404);
        assert_eq!(route(&steam, "/app/abc", &Vec::new()).unwrap_err().0, 400);
        assert_eq!(route(&steam, "/ping", &Vec::new()).expect("ping")["name"], "steamu-api");
        assert_eq!(route(&steam, "/suggest", &Vec::new()).unwrap_err().0, 400);
    }
}
