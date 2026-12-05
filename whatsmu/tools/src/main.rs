mod actions;
mod parse;
mod store;

use actions::Answer;
use parse::Content;
use serde_json::{json, Value};
use std::collections::{HashMap, HashSet};
use std::io::Read;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use store::{user_of, Store};
use tiny_http::{Header, Method, Request, Response, Server};
use whatsapp_rust::prelude::*;
use whatsapp_rust::wacore::types::presence::{ChatActivity, ReceiptType};
use whatsapp_rust::waproto::whatsapp as wa;

const DEFAULT_PORT: u16 = 47618;
const DEFAULT_ORIGIN: &str = "https://kancamu.site";
const THREADS: usize = 8;
const MAX_BODY: u64 = 64 * 1024;
const MAX_UPLOAD: u64 = 8 * 1024 * 1024;
const MAX_WAIT_MS: u64 = 25_000;
const SAVE_EVERY: Duration = Duration::from_secs(3);

struct Config {
    port: u16,
    origins: Vec<String>,
}

pub struct App {
    pub store: Store,
    pub client: Mutex<Option<Arc<Client>>>,
    pub runtime: tokio::runtime::Handle,
    pub avatars: Mutex<HashMap<String, (Instant, Option<Vec<u8>>)>>,
    config: Config,
    folder: PathBuf,
    tried: Mutex<HashSet<String>>,
}

pub type Failure = (u16, String);

fn parse_args(args: Vec<String>) -> Result<Config, String> {
    let mut port = std::env::var("WHATSMU_PORT").ok().and_then(|text| text.parse().ok()).unwrap_or(DEFAULT_PORT);
    let mut origins = vec![DEFAULT_ORIGIN.to_string()];
    if let Ok(list) = std::env::var("WHATSMU_ORIGINS") {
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

fn data_folder() -> PathBuf {
    let home = std::env::var_os("USERPROFILE").or_else(|| std::env::var_os("HOME")).map(PathBuf::from).unwrap_or_else(|| PathBuf::from("."));
    home.join("kancamu").join("whatsmu")
}

pub fn now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|time| time.as_secs()).unwrap_or(0)
}

fn chat_key(info: &MessageInfo) -> String {
    let chat = info.source.chat.to_non_ad();
    if chat.is_lid() {
        let other = if info.source.is_from_me { info.source.recipient_alt.as_ref() } else { info.source.sender_alt.as_ref() };
        if let Some(other) = other.filter(|other| !other.is_lid()) {
            return other.to_non_ad().to_string();
        }
    }
    chat.to_string()
}

fn alias_of(info: &MessageInfo) -> Option<(String, String)> {
    let chat = info.source.chat.to_non_ad();
    if !chat.is_lid() {
        return None;
    }
    let other = if info.source.is_from_me { info.source.recipient_alt.as_ref() } else { info.source.sender_alt.as_ref() };
    let other = other.filter(|other| !other.is_lid())?;
    Some((chat.user.to_string(), other.user.to_string()))
}

fn hidden(jid: &str) -> bool {
    jid.starts_with("status@") || jid.ends_with("@broadcast") || jid.ends_with("@newsletter")
}

fn take_message(app: &App, inbound: &InboundMessage, live: bool) {
    let info = &inbound.info;
    let jid = chat_key(info);
    if hidden(&jid) {
        return;
    }
    let sender = info.source.sender.to_non_ad().to_string();
    let from_me = info.source.is_from_me;
    let content = parse::content_of(&inbound.message);
    app.store.update(|state| {
        if let Some((first, second)) = alias_of(info) {
            state.link(&first, &second);
            state.merge_aliased();
        }
        let jid = state.canonical(&jid);
        match content {
            Content::Shown(shown) => {
                let message = parse::into_message(shown, info.id.to_string(), from_me, sender, info.push_name.to_string(), info.timestamp.as_secs().max(0) as u64);
                state.add_message(&jid, message, live);
            }
            Content::Reaction(id, emoji) => {
                let who = if from_me { String::new() } else { sender };
                state.react(&jid, &id, &who, &emoji);
            }
            Content::Edit(id, text) => {
                state.change(&jid, &id, |message| {
                    message.text = text;
                    message.edited = true;
                });
            }
            Content::Revoke(id) => {
                state.change(&jid, &id, actions::mark_deleted);
            }
            Content::Skip => {}
        }
    });
}

fn take_history(app: &App, history: &wa::HistorySync) {
    app.store.update(|state| {
        for item in &history.phone_number_to_lid_mappings {
            if let (Some(phone), Some(lid)) = (item.pn_jid.as_deref(), item.lid_jid.as_deref()) {
                state.link(user_of(lid), user_of(phone));
            }
        }
        for item in &history.pushnames {
            if let (Some(id), Some(name)) = (item.id.as_deref(), item.pushname.as_deref()) {
                if !name.is_empty() && state.name_of(user_of(id)).is_none() {
                    state.names.insert(user_of(id).to_string(), name.to_string());
                }
            }
        }
        for conversation in &history.conversations {
            if let (Some(phone), Some(lid)) = (conversation.pn_jid.as_deref(), conversation.lid_jid.as_deref()) {
                state.link(user_of(lid), user_of(phone));
            }
            let jid = state.canonical(&conversation.id);
            if hidden(&jid) {
                continue;
            }
            let name = conversation.name.clone().or_else(|| conversation.display_name.clone()).unwrap_or_default();
            let time = conversation.conversation_timestamp.or(conversation.last_msg_timestamp).unwrap_or(0);
            let unread = conversation.unread_count.unwrap_or(0);
            let pinned = conversation.pinned.unwrap_or(0) > 0;
            let archived = conversation.archived.unwrap_or(false);
            {
                let chat = state.chat_mut(&jid);
                if !name.is_empty() {
                    chat.name = name;
                }
                chat.time = chat.time.max(time);
                chat.pinned = pinned;
                chat.archived = archived;
                chat.muted = conversation.mute_end_time.unwrap_or(0) > 0;
            }
            for item in &conversation.messages {
                let Some(web) = item.message.as_option() else { continue };
                let Some(body) = web.message.as_option() else { continue };
                let Content::Shown(shown) = parse::content_of(body) else { continue };
                let Some(key) = web.key.as_option() else { continue };
                let Some(id) = key.id.clone().filter(|id| !id.is_empty()) else { continue };
                let from_me = key.from_me.unwrap_or(false);
                let sender = key.participant.clone().or_else(|| web.participant.clone()).unwrap_or_else(|| if from_me { String::new() } else { jid.clone() });
                let message = parse::into_message(shown, id, from_me, sender, web.push_name.clone().unwrap_or_default(), web.message_timestamp.unwrap_or(0));
                state.add_message(&jid, message, false);
            }
            state.chat_mut(&jid).unread = unread;
        }
        state.merge_aliased();
        state.touch();
    });
}

fn qr_svg(code: &str) -> String {
    use qrcode::render::svg;
    match qrcode::QrCode::new(code.as_bytes()) {
        Ok(qr) => qr.render::<svg::Color>().min_dimensions(240, 240).dark_color(svg::Color("#0d0d0e")).light_color(svg::Color("#ffffff")).build(),
        Err(_) => String::new(),
    }
}

fn level_of(kind: &ReceiptType) -> u8 {
    match kind {
        ReceiptType::Delivered => 1,
        ReceiptType::Read => 2,
        ReceiptType::Played => 3,
        _ => 0,
    }
}

fn on_event(app: &Arc<App>, event: &Arc<Event>) {
    match &**event {
        Event::PairingQrCode(item) => {
            let svg = qr_svg(&item.code);
            app.store.update(|state| {
                state.qr = svg;
                state.status = "pairing".to_string();
                state.touch();
            });
        }
        Event::PairingCode(item) => {
            let code = item.code.clone();
            app.store.update(|state| {
                state.code = code;
                state.touch();
            });
        }
        Event::PairSuccess(item) => {
            let me = item.id.to_non_ad().to_string();
            app.store.update(|state| {
                state.me = me;
                state.qr.clear();
                state.code.clear();
                state.status = "syncing".to_string();
                state.touch();
            });
        }
        Event::Connected(_) => {
            app.store.update(|state| {
                state.qr.clear();
                state.code.clear();
                state.error.clear();
                state.status = "connected".to_string();
                state.touch();
            });
            learn_all(app);
        }
        Event::Disconnected(_) => app.store.update(|state| {
            if state.status != "pairing" {
                state.status = "connecting".to_string();
                state.touch();
            }
        }),
        Event::LoggedOut(_) => forget_and_exit(app),
        Event::Messages(batch) => {
            let live = matches!(batch.origin, BatchOrigin::Live);
            for inbound in batch.iter() {
                take_message(app, inbound, live);
            }
            learn_all(app);
        }
        Event::Receipt(item) => {
            let level = level_of(&item.r#type);
            if level > 0 && !item.source.is_from_me {
                let ids: Vec<String> = item.message_ids.iter().map(|id| id.to_string()).collect();
                let chat = item.source.chat.to_non_ad().to_string();
                app.store.update(|state| state.raise_status(&chat, &ids, level));
            }
        }
        Event::ChatPresence(item) => {
            let chat = item.source.chat.to_non_ad().to_string();
            let sender = item.source.sender.to_non_ad().to_string();
            let kind = match item.state {
                ChatActivity::Typing => "typing",
                ChatActivity::RecordingAudio => "recording",
                _ => "",
            };
            app.store.update(|state| {
                let who = state.person(&sender, "");
                state.set_typing(&chat, &who, kind, now());
            });
        }
        Event::IncomingCall(call) => {
            let chat = call.from.to_non_ad().to_string();
            let message = store::Message { id: format!("call-{}", call.stanza_id), sender: chat.clone(), time: now(), kind: "call".to_string(), ..store::Message::default() };
            app.store.update(|state| {
                let chat = state.canonical(&chat);
                state.add_message(&chat, message, true);
            });
        }
        Event::HistorySync(lazy) => {
            let app = app.clone();
            let lazy = lazy.clone();
            std::thread::spawn(move || {
                if let Some(history) = lazy.get() {
                    take_history(&app, history);
                }
                learn_all(&app);
                app.store.update(|state| {
                    if state.status == "syncing" {
                        state.status = "connected".to_string();
                        state.touch();
                    }
                });
            });
        }
        Event::ContactUpdate(item) => {
            let name = item.action.full_name.clone().filter(|name| !name.is_empty()).or_else(|| item.action.first_name.clone()).unwrap_or_default();
            let key = user_of(&item.jid.to_string()).to_string();
            let lid = item.action.lid_jid.clone().unwrap_or_default();
            let phone = item.action.pn_jid.clone().unwrap_or_default();
            app.store.update(|state| {
                state.link(user_of(&lid), user_of(&phone));
                if !name.is_empty() {
                    state.names.insert(key, name);
                }
                state.merge_aliased();
                state.touch();
            });
        }
        _ => {}
    }
}

fn learn_all(app: &Arc<App>) {
    let Some(client) = app.client.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).clone() else {
        return;
    };
    let unknown: Vec<String> = app.store.read(|state| state.chats.keys().filter(|jid| jid.ends_with("@lid") && !state.aliases.contains_key(user_of(jid))).cloned().collect());
    let pending: Vec<String> = {
        let mut tried = app.tried.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        unknown.into_iter().filter(|jid| tried.insert(jid.clone())).collect()
    };
    if pending.is_empty() {
        return;
    }
    let app = app.clone();
    let handle = app.runtime.clone();
    handle.spawn(async move {
        for jid in pending {
            let Ok(parsed) = jid.parse::<Jid>() else { continue };
            if let Ok(Some(entry)) = client.get_lid_pn_entry(&parsed).await {
                app.store.update(|state| state.link(&entry.lid, &entry.phone_number));
            }
        }
        app.store.update(|state| state.merge_aliased());
    });
}

fn forget_and_exit(app: &Arc<App>) {
    app.store.update(|state| {
        state.status = "loggedout".to_string();
        state.touch();
    });
    app.store.forget();
    let folder = app.folder.clone();
    std::thread::spawn(move || {
        std::thread::sleep(Duration::from_millis(1500));
        if let Ok(entries) = std::fs::read_dir(&folder) {
            for entry in entries.flatten() {
                if entry.file_name().to_string_lossy().starts_with("session.db") {
                    let _ = std::fs::remove_file(entry.path());
                }
            }
        }
        std::process::exit(0);
    });
}

async fn start(app: Arc<App>) {
    let database = app.folder.join("session.db");
    let backend = match SqliteStore::open(&database.to_string_lossy()).await {
        Ok(backend) => backend,
        Err(error) => return failed(&app, format!("the session cannot be opened: {error}")),
    };
    let handler = app.clone();
    let built = Bot::builder()
        .with_backend(backend)
        .on_event(move |event, _client| {
            let app = handler.clone();
            async move { on_event(&app, &event) }
        })
        .build()
        .await;
    let bot = match built {
        Ok(bot) => bot,
        Err(error) => return failed(&app, format!("it cannot start: {error}")),
    };
    *app.client.lock().unwrap_or_else(|poisoned| poisoned.into_inner()) = Some(bot.client());
    app.store.update(|state| {
        state.status = "connecting".to_string();
        state.touch();
    });
    let _ = bot.run().await;
    app.store.save();
    failed(&app, "the connection ended".to_string());
}

fn failed(app: &Arc<App>, message: String) {
    app.store.update(|state| {
        state.status = "failed".to_string();
        state.error = message;
        state.touch();
    });
}

fn header(name: &str, value: &str) -> Header {
    Header::from_bytes(name.as_bytes(), value.as_bytes()).expect("a header")
}

fn request_header(request: &Request, name: &str) -> Option<String> {
    request.headers().iter().find(|item| item.field.as_str().as_str().eq_ignore_ascii_case(name)).map(|item| item.value.as_str().to_string())
}

fn answer(request: Request, status: u16, body: Value, origin: Option<&str>) {
    respond(request, status, body.to_string().into_bytes(), "application/json; charset=utf-8", origin);
}

fn respond(request: Request, status: u16, bytes: Vec<u8>, kind: &str, origin: Option<&str>) {
    let mut response = Response::from_data(bytes).with_status_code(status);
    response.add_header(header("Content-Type", kind));
    response.add_header(header("Cache-Control", "no-store"));
    response.add_header(header("X-Content-Type-Options", "nosniff"));
    if let Some(origin) = origin {
        response.add_header(header("Access-Control-Allow-Origin", origin));
        response.add_header(header("Vary", "Origin"));
    }
    let _ = request.respond(response);
}

pub fn client_of(app: &App) -> Result<Arc<Client>, Failure> {
    app.client.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).clone().ok_or((503, "it is not connected yet".to_string()))
}

pub fn parse_jid(text: &str) -> Result<Jid, Failure> {
    let valid = !text.is_empty() && text.len() < 100 && text.chars().all(|letter| letter.is_ascii_alphanumeric() || "@.-_:".contains(letter));
    if !valid {
        return Err((400, "the chat is not valid".to_string()));
    }
    text.parse::<Jid>().map_err(|_| (400, "the chat is not valid".to_string()))
}

pub fn field(body: &Value, name: &str) -> String {
    body[name].as_str().unwrap_or("").to_string()
}

fn logout(app: &Arc<App>) -> Result<Answer, Failure> {
    let client = client_of(app)?;
    let _ = app.runtime.block_on(client.logout());
    forget_and_exit(app);
    actions::ok()
}

fn route(app: &Arc<App>, method: &Method, path: &str, query: &[(String, String)], body: &Value, raw: &[u8]) -> Result<Answer, Failure> {
    let parts: Vec<&str> = path.trim_matches('/').split('/').collect();
    let get = |name: &str| query.iter().find(|(key, _)| key == name).map(|(_, value)| value.clone()).unwrap_or_default();
    match (method, parts.as_slice()) {
        (Method::Get, ["ping"]) => Ok(Answer::Json(json!({ "name": "whatsmu", "version": env!("CARGO_PKG_VERSION") }))),
        (Method::Get, ["state"]) => {
            let since = get("since").parse().unwrap_or(0);
            let wait = get("wait").parse::<u64>().unwrap_or(0).min(MAX_WAIT_MS);
            Ok(Answer::Json(app.store.wait(since, Duration::from_millis(wait), now())))
        }
        (Method::Get, ["chat", jid]) => app.store.read(|state| state.conversation(jid, now())).map(Answer::Json).ok_or((404, "there is no such chat".to_string())),
        (Method::Get, ["media", jid, id]) => actions::media(app, jid, id),
        (Method::Get, ["thumb", jid, id]) => actions::thumb(app, jid, id),
        (Method::Get, ["avatar", jid]) => actions::avatar(app, jid),
        (Method::Get, ["group", jid]) => actions::group_info(app, jid),
        (Method::Post, ["send"]) => actions::send(app, body),
        (Method::Post, ["file"]) => actions::send_media(app, query, raw),
        (Method::Post, ["react"]) => actions::react(app, body),
        (Method::Post, ["edit"]) => actions::edit(app, body),
        (Method::Post, ["revoke"]) => actions::revoke(app, body),
        (Method::Post, ["forward"]) => actions::forward(app, body),
        (Method::Post, ["typing"]) => actions::typing(app, body),
        (Method::Post, ["read"]) => actions::read(app, body),
        (Method::Post, ["chat"]) => actions::chat_action(app, body),
        (Method::Post, ["block"]) => actions::block(app, body),
        (Method::Post, ["group"]) => actions::group(app, body),
        (Method::Post, ["pair"]) => actions::pair(app, body),
        (Method::Post, ["logout"]) => logout(app),
        _ => Err((404, "no such operation".to_string())),
    }
}

fn handle(app: &Arc<App>, mut request: Request) {
    let origin = request_header(&request, "Origin");
    let allowed = origin.as_deref().filter(|origin| app.config.origins.iter().any(|item| item == origin));
    let host_ok = request_header(&request, "Host").is_some_and(|host| host == format!("127.0.0.1:{}", app.config.port) || host == format!("localhost:{}", app.config.port));
    if !host_ok {
        return answer(request, 403, json!({ "error": "wrong Host" }), None);
    }
    if origin.is_some() && allowed.is_none() {
        return answer(request, 403, json!({ "error": "this origin is not allowed (see --origin)" }), None);
    }
    let method = request.method().clone();
    if method == Method::Options {
        let mut response = Response::empty(204);
        if let Some(origin) = allowed {
            response.add_header(header("Access-Control-Allow-Origin", origin));
            response.add_header(header("Access-Control-Allow-Methods", "GET, POST, OPTIONS"));
            response.add_header(header("Access-Control-Allow-Headers", "content-type"));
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
    let (path, raw_query) = url.split_once('?').unwrap_or((url.as_str(), ""));
    let path = percent_decode(path);
    let is_file = path.trim_matches('/') == "file";
    let mut raw = Vec::new();
    if method == Method::Post {
        let limit = if is_file { MAX_UPLOAD } else { MAX_BODY };
        if request.as_reader().take(limit + 1).read_to_end(&mut raw).is_err() || raw.len() as u64 > limit {
            return answer(request, 413, json!({ "error": "the request is too big" }), allowed);
        }
    }
    let body: Value = if is_file || raw.is_empty() { Value::Null } else { serde_json::from_slice(&raw).unwrap_or(Value::Null) };
    let query = parse_query(raw_query);
    match route(app, &method, &path, &query, &body, &raw) {
        Ok(Answer::Json(value)) => answer(request, 200, value, allowed),
        Ok(Answer::Bytes(bytes, kind)) => respond(request, 200, bytes, &kind, allowed),
        Err((status, message)) => answer(request, status, json!({ "error": message }), allowed),
    }
}

fn percent_decode(text: &str) -> String {
    let bytes = text.as_bytes();
    let mut output = Vec::with_capacity(bytes.len());
    let mut index = 0;
    while index < bytes.len() {
        if bytes[index] == b'%' && index + 2 < bytes.len() {
            if let Ok(value) = u8::from_str_radix(&text[index + 1..index + 3], 16) {
                output.push(value);
                index += 3;
                continue;
            }
        }
        output.push(bytes[index]);
        index += 1;
    }
    String::from_utf8_lossy(&output).into_owned()
}

fn parse_query(raw: &str) -> Vec<(String, String)> {
    raw.split('&')
        .filter(|pair| !pair.is_empty())
        .map(|pair| {
            let (name, value) = pair.split_once('=').unwrap_or((pair, ""));
            (percent_decode(&name.replace('+', " ")), percent_decode(&value.replace('+', " ")))
        })
        .collect()
}

fn main() {
    let config = match parse_args(std::env::args().skip(1).collect()) {
        Ok(config) => config,
        Err(message) => {
            eprintln!("{message}\n\nUsage: whatsmu [--port {DEFAULT_PORT}] [--origin <address>]...");
            std::process::exit(2);
        }
    };
    let address = format!("127.0.0.1:{}", config.port);
    let server = match Server::http(&address) {
        Ok(server) => Arc::new(server),
        Err(error) => {
            eprintln!("It cannot listen on {address}: {error}\nIs another whatsmu already running? Use --port to choose another port.");
            std::process::exit(1);
        }
    };
    let folder = data_folder();
    if let Err(error) = std::fs::create_dir_all(&folder) {
        eprintln!("It cannot make {}: {error}", folder.display());
        std::process::exit(1);
    }
    println!("whatsmu {} is running.", env!("CARGO_PKG_VERSION"));
    println!("  Address: http://{address}");
    println!("  Origins: {}", config.origins.join(", "));
    println!("  Data: {}", folder.display());
    println!("Whatsmu finds this program and connects by itself. Press Ctrl+C to stop.\n");
    let runtime = tokio::runtime::Builder::new_multi_thread().enable_all().build().expect("a runtime");
    let app = Arc::new(App { store: Store::open(&folder), client: Mutex::new(None), runtime: runtime.handle().clone(), avatars: Mutex::new(HashMap::new()), config, folder, tried: Mutex::new(HashSet::new()) });
    runtime.spawn(start(app.clone()));
    {
        let app = app.clone();
        std::thread::spawn(move || loop {
            std::thread::sleep(SAVE_EVERY);
            app.store.save();
        });
    }
    let workers: Vec<_> = (0..THREADS)
        .map(|_| {
            let (server, app) = (server.clone(), app.clone());
            std::thread::spawn(move || {
                for request in server.incoming_requests() {
                    handle(&app, request);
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
    fn a_chat_address_is_checked() {
        assert!(parse_jid("6281234@s.whatsapp.net").is_ok());
        assert!(parse_jid("120363@g.us").is_ok());
        assert!(parse_jid("").is_err());
        assert!(parse_jid("../../etc").is_err());
        assert!(parse_jid("a b@s.whatsapp.net").is_err());
    }

    #[test]
    fn the_address_is_read_with_its_percent_signs() {
        assert_eq!(percent_decode("/chat/6281%40s.whatsapp.net"), "/chat/6281@s.whatsapp.net");
        assert_eq!(percent_decode("100%"), "100%");
        assert_eq!(parse_query("since=4&wait=100"), vec![("since".to_string(), "4".to_string()), ("wait".to_string(), "100".to_string())]);
        assert_eq!(parse_query("name=my+file.pdf&caption=a%20b"), vec![("name".to_string(), "my file.pdf".to_string()), ("caption".to_string(), "a b".to_string())]);
    }

    #[test]
    fn a_receipt_becomes_a_tick_level() {
        assert_eq!(level_of(&ReceiptType::Delivered), 1);
        assert_eq!(level_of(&ReceiptType::Read), 2);
        assert_eq!(level_of(&ReceiptType::Played), 3);
        assert_eq!(level_of(&ReceiptType::Retry), 0);
    }

    #[test]
    fn the_qr_code_is_an_image() {
        assert!(qr_svg("2@abcdef,ghijkl").contains("<svg"));
    }
}
