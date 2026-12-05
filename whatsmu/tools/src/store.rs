use serde_json::{json, Map, Value};
use std::collections::{HashMap, VecDeque};
use std::path::{Path, PathBuf};
use std::sync::{Condvar, Mutex};
use std::time::Duration;

pub const MAX_MESSAGES: usize = 300;
pub const MAX_TEXT: usize = 8000;
pub const TYPING_SECONDS: u64 = 10;

#[derive(Clone, Debug, PartialEq, Default)]
pub struct Reply {
    pub id: String,
    pub sender: String,
    pub kind: String,
    pub text: String,
}

#[derive(Clone, Debug, PartialEq, Default)]
pub struct Message {
    pub id: String,
    pub from_me: bool,
    pub sender: String,
    pub name: String,
    pub time: u64,
    pub kind: String,
    pub text: String,
    pub media: Vec<u8>,
    pub mime: String,
    pub size: u64,
    pub reply: Option<Reply>,
    pub reactions: Vec<(String, String)>,
    pub status: u8,
    pub edited: bool,
    pub deleted: bool,
}

#[derive(Clone, Debug)]
pub struct Chat {
    pub jid: String,
    pub name: String,
    pub group: bool,
    pub time: u64,
    pub unread: u32,
    pub pinned: bool,
    pub muted: bool,
    pub archived: bool,
    pub typing: Option<(String, String, u64)>,
    pub messages: VecDeque<Message>,
}

#[derive(Default)]
pub struct State {
    pub chats: HashMap<String, Chat>,
    pub names: HashMap<String, String>,
    pub aliases: HashMap<String, String>,
    pub me: String,
    pub status: String,
    pub qr: String,
    pub code: String,
    pub error: String,
    pub seq: u64,
    pub dirty: bool,
}

pub struct Store {
    pub state: Mutex<State>,
    pub changed: Condvar,
    pub file: PathBuf,
}

pub fn user_of(jid: &str) -> &str {
    jid.split('@').next().unwrap_or(jid).split([':', '.']).next().unwrap_or(jid)
}

pub fn clip(text: &str, limit: usize) -> String {
    text.chars().take(limit).collect()
}

pub fn encode64(bytes: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(bytes.len().div_ceil(3) * 4);
    for chunk in bytes.chunks(3) {
        let value = (chunk[0] as u32) << 16 | (*chunk.get(1).unwrap_or(&0) as u32) << 8 | *chunk.get(2).unwrap_or(&0) as u32;
        out.push(TABLE[(value >> 18) as usize & 63] as char);
        out.push(TABLE[(value >> 12) as usize & 63] as char);
        out.push(if chunk.len() > 1 { TABLE[(value >> 6) as usize & 63] as char } else { '=' });
        out.push(if chunk.len() > 2 { TABLE[value as usize & 63] as char } else { '=' });
    }
    out
}

pub fn decode64(text: &str) -> Vec<u8> {
    let mut out = Vec::with_capacity(text.len() / 4 * 3);
    let mut buffer = 0u32;
    let mut bits = 0;
    for letter in text.bytes() {
        let value = match letter {
            b'A'..=b'Z' => letter - b'A',
            b'a'..=b'z' => letter - b'a' + 26,
            b'0'..=b'9' => letter - b'0' + 52,
            b'+' => 62,
            b'/' => 63,
            _ => continue,
        } as u32;
        buffer = buffer << 6 | value;
        bits += 6;
        if bits >= 8 {
            bits -= 8;
            out.push((buffer >> bits) as u8);
            buffer &= (1 << bits) - 1;
        }
    }
    out
}

fn message_json(message: &Message) -> Value {
    json!({
        "id": message.id,
        "me": message.from_me,
        "from": message.sender,
        "name": message.name,
        "time": message.time,
        "kind": message.kind,
        "text": message.text,
        "media": encode64(&message.media),
        "mime": message.mime,
        "size": message.size,
        "reply": message.reply.as_ref().map(|reply| json!([reply.id, reply.sender, reply.kind, reply.text])),
        "reactions": message.reactions.iter().map(|(sender, emoji)| json!([sender, emoji])).collect::<Vec<_>>(),
        "status": message.status,
        "edited": message.edited,
        "deleted": message.deleted,
    })
}

fn message_from(value: &Value) -> Message {
    if let Some(row) = value.as_array() {
        return Message {
            id: row[0].as_str().unwrap_or("").to_string(),
            from_me: row[1].as_bool().unwrap_or(false),
            sender: row[2].as_str().unwrap_or("").to_string(),
            name: row[3].as_str().unwrap_or("").to_string(),
            time: row[4].as_u64().unwrap_or(0),
            kind: row[5].as_str().unwrap_or("text").to_string(),
            text: row[6].as_str().unwrap_or("").to_string(),
            ..Message::default()
        };
    }
    let text = |name: &str| value[name].as_str().unwrap_or("").to_string();
    Message {
        id: text("id"),
        from_me: value["me"].as_bool().unwrap_or(false),
        sender: text("from"),
        name: text("name"),
        time: value["time"].as_u64().unwrap_or(0),
        kind: text("kind"),
        text: text("text"),
        media: decode64(value["media"].as_str().unwrap_or("")),
        mime: text("mime"),
        size: value["size"].as_u64().unwrap_or(0),
        reply: value["reply"].as_array().map(|row| Reply { id: row[0].as_str().unwrap_or("").to_string(), sender: row[1].as_str().unwrap_or("").to_string(), kind: row[2].as_str().unwrap_or("").to_string(), text: row[3].as_str().unwrap_or("").to_string() }),
        reactions: value["reactions"].as_array().into_iter().flatten().map(|row| (row[0].as_str().unwrap_or("").to_string(), row[1].as_str().unwrap_or("").to_string())).collect(),
        status: value["status"].as_u64().unwrap_or(0) as u8,
        edited: value["edited"].as_bool().unwrap_or(false),
        deleted: value["deleted"].as_bool().unwrap_or(false),
    }
}

impl State {
    pub fn touch(&mut self) {
        self.seq += 1;
        self.dirty = true;
    }

    pub fn display_name(&self, chat: &Chat) -> String {
        if chat.group && !chat.name.is_empty() {
            return chat.name.clone();
        }
        self.person(&chat.jid, &chat.name)
    }

    pub fn name_of(&self, user: &str) -> Option<&String> {
        let own = self.names.get(user).filter(|name| !name.is_empty());
        own.or_else(|| self.aliases.get(user).and_then(|other| self.names.get(other)).filter(|name| !name.is_empty()))
    }

    pub fn link(&mut self, first: &str, second: &str) {
        if first.is_empty() || second.is_empty() || first == second || self.aliases.get(first).map(String::as_str) == Some(second) {
            return;
        }
        self.aliases.insert(first.to_string(), second.to_string());
        self.aliases.insert(second.to_string(), first.to_string());
        self.touch();
    }

    pub fn canonical(&self, jid: &str) -> String {
        match (jid.strip_suffix("@lid"), jid.contains(':')) {
            (Some(_), false) => self.aliases.get(user_of(jid)).map(|phone| format!("{phone}@s.whatsapp.net")).unwrap_or_else(|| jid.to_string()),
            _ => jid.to_string(),
        }
    }

    pub fn merge_aliased(&mut self) {
        let moves: Vec<(String, String)> = self.chats.keys().filter(|jid| jid.ends_with("@lid")).map(|jid| (jid.clone(), self.canonical(jid))).filter(|(from, to)| from != to).collect();
        for (from, to) in moves {
            let Some(old) = self.chats.remove(&from) else { continue };
            let chat = self.chat_mut(&to);
            if chat.name.is_empty() {
                chat.name = old.name;
            }
            chat.time = chat.time.max(old.time);
            chat.unread += old.unread;
            chat.pinned |= old.pinned;
            chat.muted |= old.muted;
            chat.archived |= old.archived;
            for message in old.messages {
                if !chat.messages.iter().any(|item| item.id == message.id) {
                    chat.messages.push_back(message);
                }
            }
            let mut all: Vec<Message> = chat.messages.drain(..).collect();
            all.sort_by_key(|message| message.time);
            let skip = all.len().saturating_sub(MAX_MESSAGES);
            chat.messages.extend(all.into_iter().skip(skip));
            self.touch();
        }
    }

    pub fn person(&self, jid: &str, fallback: &str) -> String {
        if let Some(name) = self.name_of(user_of(jid)) {
            return name.clone();
        }
        if !fallback.is_empty() {
            return fallback.to_string();
        }
        let user = user_of(jid);
        if jid.ends_with("@s.whatsapp.net") && user.chars().all(|letter| letter.is_ascii_digit()) {
            return format!("+{user}");
        }
        user.to_string()
    }

    pub fn chat_mut(&mut self, jid: &str) -> &mut Chat {
        self.chats.entry(jid.to_string()).or_insert_with(|| Chat {
            jid: jid.to_string(),
            name: String::new(),
            group: jid.ends_with("@g.us"),
            time: 0,
            unread: 0,
            pinned: false,
            muted: false,
            archived: false,
            typing: None,
            messages: VecDeque::new(),
        })
    }

    pub fn add_message(&mut self, jid: &str, message: Message, counts_unread: bool) {
        let name = message.name.clone();
        let sender = message.sender.clone();
        let from_me = message.from_me;
        let chat = self.chat_mut(jid);
        if chat.messages.iter().any(|item| item.id == message.id) {
            return;
        }
        chat.time = chat.time.max(message.time);
        if counts_unread && !from_me {
            chat.unread += 1;
        }
        chat.typing = None;
        let position = chat.messages.iter().rposition(|item| item.time <= message.time).map(|index| index + 1).unwrap_or(0);
        chat.messages.insert(position, message);
        while chat.messages.len() > MAX_MESSAGES {
            chat.messages.pop_front();
        }
        if !from_me && !name.is_empty() && self.name_of(user_of(&sender)).is_none() {
            let key = user_of(&sender).to_string();
            self.names.insert(key, name);
        }
        self.touch();
    }

    pub fn change(&mut self, jid: &str, id: &str, work: impl FnOnce(&mut Message)) -> bool {
        let jid = self.canonical(jid);
        let found = self.chats.get_mut(&jid).and_then(|chat| chat.messages.iter_mut().find(|message| message.id == id));
        match found {
            Some(message) => {
                work(message);
                self.touch();
                true
            }
            None => false,
        }
    }

    pub fn react(&mut self, jid: &str, id: &str, sender: &str, emoji: &str) -> bool {
        let sender = sender.to_string();
        let emoji = emoji.to_string();
        self.change(jid, id, move |message| {
            message.reactions.retain(|(who, _)| *who != sender);
            if !emoji.is_empty() {
                message.reactions.push((sender, emoji));
            }
        })
    }

    pub fn raise_status(&mut self, jid: &str, ids: &[String], level: u8) {
        for id in ids {
            self.change(jid, id, |message| {
                if message.from_me && message.status < level {
                    message.status = level;
                }
            });
        }
    }

    pub fn set_typing(&mut self, jid: &str, who: &str, kind: &str, now: u64) {
        let jid = self.canonical(jid);
        if let Some(chat) = self.chats.get_mut(&jid) {
            chat.typing = if kind.is_empty() { None } else { Some((who.to_string(), kind.to_string(), now + TYPING_SECONDS)) };
            self.touch();
        }
    }

    pub fn summary(&self, now: u64) -> Value {
        let mut chats: Vec<&Chat> = self.chats.values().filter(|chat| !chat.jid.starts_with("status@") && !chat.jid.ends_with("@broadcast")).collect();
        chats.sort_by(|left, right| right.pinned.cmp(&left.pinned).then(right.time.cmp(&left.time)));
        let list: Vec<Value> = chats
            .iter()
            .map(|chat| {
                let last = chat.messages.back();
                let typing = chat.typing.as_ref().filter(|(_, _, until)| *until > now).map(|(who, kind, _)| json!([who, kind]));
                json!({
                    "jid": chat.jid,
                    "name": self.display_name(chat),
                    "group": chat.group,
                    "time": chat.time,
                    "unread": chat.unread,
                    "pinned": chat.pinned,
                    "muted": chat.muted,
                    "archived": chat.archived,
                    "typing": typing,
                    "last": last.map(|message| json!({ "id": message.id, "kind": message.kind, "text": clip(&message.text, 120), "fromMe": message.from_me, "sender": self.person(&message.sender, &message.name), "status": message.status, "deleted": message.deleted })),
                })
            })
            .collect();
        json!({
            "seq": self.seq,
            "now": now,
            "status": self.status,
            "qr": self.qr,
            "code": self.code,
            "error": self.error,
            "me": self.me,
            "chats": list,
        })
    }

    pub fn conversation(&self, jid: &str, now: u64) -> Option<Value> {
        let chat = self.chats.get(jid)?;
        let messages: Vec<Value> = chat
            .messages
            .iter()
            .map(|message| {
                let reply = message.reply.as_ref().map(|reply| json!({ "id": reply.id, "sender": self.person(&reply.sender, ""), "kind": reply.kind, "text": clip(&reply.text, 200) }));
                let reactions: Vec<Value> = message.reactions.iter().map(|(sender, emoji)| json!({ "sender": self.person(sender, ""), "emoji": emoji, "me": *sender == self.me || sender.is_empty() })).collect();
                json!({
                    "id": message.id,
                    "fromMe": message.from_me,
                    "sender": if chat.group { self.person(&message.sender, &message.name) } else { String::new() },
                    "from": if chat.group && !message.sender.is_empty() { self.canonical(&message.sender) } else { String::new() },
                    "time": message.time,
                    "kind": message.kind,
                    "text": message.text,
                    "mime": message.mime,
                    "size": message.size,
                    "hasMedia": !message.media.is_empty(),
                    "reply": reply,
                    "reactions": reactions,
                    "status": message.status,
                    "edited": message.edited,
                    "deleted": message.deleted,
                })
            })
            .collect();
        let typing = chat.typing.as_ref().filter(|(_, _, until)| *until > now).map(|(who, kind, _)| json!([who, kind]));
        Some(json!({
            "jid": chat.jid,
            "name": self.display_name(chat),
            "group": chat.group,
            "unread": chat.unread,
            "pinned": chat.pinned,
            "muted": chat.muted,
            "archived": chat.archived,
            "typing": typing,
            "messages": messages,
        }))
    }

    pub fn find(&self, jid: &str, id: &str) -> Option<&Message> {
        self.chats.get(&self.canonical(jid))?.messages.iter().find(|message| message.id == id)
    }

    pub fn to_file(&self) -> Value {
        let chats: Map<String, Value> = self
            .chats
            .iter()
            .map(|(jid, chat)| {
                let messages: Vec<Value> = chat.messages.iter().map(message_json).collect();
                (jid.clone(), json!({ "name": chat.name, "time": chat.time, "unread": chat.unread, "pinned": chat.pinned, "muted": chat.muted, "archived": chat.archived, "messages": messages }))
            })
            .collect();
        json!({ "me": self.me, "names": self.names, "aliases": self.aliases, "chats": chats })
    }

    pub fn from_file(&mut self, value: &Value) {
        self.me = value["me"].as_str().unwrap_or("").to_string();
        for (key, name) in value["names"].as_object().into_iter().flatten() {
            if let Some(name) = name.as_str() {
                self.names.insert(key.clone(), name.to_string());
            }
        }
        for (key, other) in value["aliases"].as_object().into_iter().flatten() {
            if let Some(other) = other.as_str() {
                self.aliases.insert(key.clone(), other.to_string());
            }
        }
        for (jid, item) in value["chats"].as_object().into_iter().flatten() {
            let chat = self.chat_mut(jid);
            chat.name = item["name"].as_str().unwrap_or("").to_string();
            chat.time = item["time"].as_u64().unwrap_or(0);
            chat.unread = item["unread"].as_u64().unwrap_or(0) as u32;
            chat.pinned = item["pinned"].as_bool().unwrap_or(false);
            chat.muted = item["muted"].as_bool().unwrap_or(false);
            chat.archived = item["archived"].as_bool().unwrap_or(false);
            for row in item["messages"].as_array().into_iter().flatten() {
                chat.messages.push_back(message_from(row));
            }
        }
    }
}

impl Store {
    pub fn open(folder: &Path) -> Store {
        let file = folder.join("chats.json");
        let mut state = State { status: "starting".to_string(), ..State::default() };
        if let Ok(text) = std::fs::read_to_string(&file) {
            if let Ok(value) = serde_json::from_str::<Value>(&text) {
                state.from_file(&value);
            }
        }
        Store { state: Mutex::new(state), changed: Condvar::new(), file }
    }

    pub fn update<T>(&self, work: impl FnOnce(&mut State) -> T) -> T {
        let mut state = self.state.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        let before = state.seq;
        let result = work(&mut state);
        if state.seq != before {
            self.changed.notify_all();
        }
        result
    }

    pub fn read<T>(&self, work: impl FnOnce(&State) -> T) -> T {
        let state = self.state.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        work(&state)
    }

    pub fn wait(&self, since: u64, wait: Duration, now: u64) -> Value {
        let mut state = self.state.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        if state.seq <= since && !wait.is_zero() {
            let (next, _) = self.changed.wait_timeout_while(state, wait, |state| state.seq <= since).unwrap_or_else(|poisoned| poisoned.into_inner());
            state = next;
        }
        state.summary(now)
    }

    pub fn save(&self) {
        let text = {
            let mut state = self.state.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
            if !state.dirty {
                return;
            }
            state.dirty = false;
            state.to_file().to_string()
        };
        let temporary = self.file.with_extension("json.tmp");
        if std::fs::write(&temporary, text).is_ok() {
            let _ = std::fs::rename(&temporary, &self.file);
        }
    }

    pub fn forget(&self) {
        let _ = std::fs::remove_file(&self.file);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn message(id: &str, time: u64, from_me: bool) -> Message {
        Message { id: id.to_string(), from_me, sender: "6281@s.whatsapp.net".to_string(), name: "Ana".to_string(), time, kind: "text".to_string(), text: format!("text {id}"), ..Message::default() }
    }

    #[test]
    fn messages_stay_in_time_order_without_duplicates() {
        let mut state = State::default();
        state.add_message("6281@s.whatsapp.net", message("b", 20, false), true);
        state.add_message("6281@s.whatsapp.net", message("a", 10, false), false);
        state.add_message("6281@s.whatsapp.net", message("b", 20, false), true);
        let chat = &state.chats["6281@s.whatsapp.net"];
        assert_eq!(chat.messages.iter().map(|item| item.id.as_str()).collect::<Vec<_>>(), vec!["a", "b"]);
        assert_eq!(chat.unread, 1);
        assert_eq!(chat.time, 20);
    }

    #[test]
    fn a_chat_keeps_only_the_last_messages() {
        let mut state = State::default();
        for index in 0..(MAX_MESSAGES as u64 + 20) {
            state.add_message("6281@s.whatsapp.net", message(&index.to_string(), index, true), false);
        }
        assert_eq!(state.chats["6281@s.whatsapp.net"].messages.len(), MAX_MESSAGES);
        assert_eq!(state.chats["6281@s.whatsapp.net"].messages.front().unwrap().id, "20");
    }

    #[test]
    fn names_come_from_contacts_then_from_the_sender_then_from_the_number() {
        let mut state = State::default();
        assert_eq!(state.person("6281@s.whatsapp.net", ""), "+6281");
        state.add_message("6281@s.whatsapp.net", message("a", 1, false), true);
        assert_eq!(state.person("6281@s.whatsapp.net", ""), "Ana");
        state.names.insert("6281".to_string(), "Ana Maria".to_string());
        assert_eq!(state.person("6281@s.whatsapp.net", ""), "Ana Maria");
    }

    #[test]
    fn the_name_of_a_sender_in_a_group_is_learned() {
        let mut state = State::default();
        let mut item = message("a", 1, false);
        item.sender = "1000@lid".to_string();
        item.name = "Budi".to_string();
        state.add_message("120@g.us", item, false);
        assert_eq!(state.person("1000@lid", ""), "Budi");
        assert_eq!(state.conversation("120@g.us", 0).unwrap()["messages"][0]["from"], "1000@lid");
        state.link("1000", "6282");
        assert_eq!(state.conversation("120@g.us", 0).unwrap()["messages"][0]["from"], "6282@s.whatsapp.net");
    }

    #[test]
    fn a_name_is_found_through_the_other_address_of_the_same_person() {
        let mut state = State::default();
        state.names.insert("6281".to_string(), "Ana Maria".to_string());
        assert_eq!(state.person("1000@lid", ""), "1000");
        state.link("1000", "6281");
        assert_eq!(state.person("1000@lid", ""), "Ana Maria");
        assert_eq!(state.canonical("1000@lid"), "6281@s.whatsapp.net");
        assert_eq!(state.canonical("1000:5@lid"), "1000:5@lid");
        assert_eq!(state.canonical("120@g.us"), "120@g.us");
    }

    #[test]
    fn the_chats_of_one_person_are_joined() {
        let mut state = State::default();
        state.add_message("1000@lid", message("a", 10, false), true);
        state.add_message("6281@s.whatsapp.net", message("b", 20, false), true);
        state.link("1000", "6281");
        state.merge_aliased();
        assert!(!state.chats.contains_key("1000@lid"));
        let chat = &state.chats["6281@s.whatsapp.net"];
        assert_eq!(chat.messages.iter().map(|item| item.id.as_str()).collect::<Vec<_>>(), vec!["a", "b"]);
        assert_eq!(chat.unread, 2);
    }

    #[test]
    fn a_saved_file_reads_back_the_same() {
        let mut state = State::default();
        state.me = "6280@s.whatsapp.net".to_string();
        let mut item = message("a", 5, false);
        item.media = vec![1, 2, 3, 250];
        item.reply = Some(Reply { id: "x".to_string(), sender: "6281@s.whatsapp.net".to_string(), kind: "text".to_string(), text: "hi".to_string() });
        item.reactions = vec![("6281@s.whatsapp.net".to_string(), "👍".to_string())];
        item.status = 2;
        state.add_message("120@g.us", item, true);
        let mut again = State::default();
        again.from_file(&state.to_file());
        assert_eq!(again.me, state.me);
        assert_eq!(again.chats["120@g.us"].messages, state.chats["120@g.us"].messages);
        assert!(again.chats["120@g.us"].group);
    }

    #[test]
    fn the_old_saved_rows_still_read() {
        let mut state = State::default();
        state.from_file(&json!({ "chats": { "6281@s.whatsapp.net": { "messages": [["a", false, "6281@s.whatsapp.net", "Ana", 5, "text", "hello"]] } } }));
        let message = &state.chats["6281@s.whatsapp.net"].messages[0];
        assert_eq!((message.id.as_str(), message.text.as_str(), message.status), ("a", "hello", 0));
    }

    #[test]
    fn a_reaction_is_replaced_and_removed_by_its_sender() {
        let mut state = State::default();
        state.add_message("6281@s.whatsapp.net", message("a", 1, false), false);
        assert!(state.react("6281@s.whatsapp.net", "a", "u1", "👍"));
        assert!(state.react("6281@s.whatsapp.net", "a", "u2", "❤"));
        assert!(state.react("6281@s.whatsapp.net", "a", "u1", "🔥"));
        assert_eq!(state.find("6281@s.whatsapp.net", "a").unwrap().reactions, vec![("u2".to_string(), "❤".to_string()), ("u1".to_string(), "🔥".to_string())]);
        assert!(state.react("6281@s.whatsapp.net", "a", "u2", ""));
        assert_eq!(state.find("6281@s.whatsapp.net", "a").unwrap().reactions.len(), 1);
        assert!(!state.react("6281@s.whatsapp.net", "nope", "u1", "x"));
    }

    #[test]
    fn a_tick_only_goes_up_and_only_on_own_messages() {
        let mut state = State::default();
        state.add_message("6281@s.whatsapp.net", message("a", 1, true), false);
        state.add_message("6281@s.whatsapp.net", message("b", 2, false), false);
        state.raise_status("6281@s.whatsapp.net", &["a".to_string(), "b".to_string()], 2);
        state.raise_status("6281@s.whatsapp.net", &["a".to_string()], 1);
        assert_eq!(state.find("6281@s.whatsapp.net", "a").unwrap().status, 2);
        assert_eq!(state.find("6281@s.whatsapp.net", "b").unwrap().status, 0);
    }

    #[test]
    fn typing_ends_by_itself() {
        let mut state = State::default();
        state.add_message("6281@s.whatsapp.net", message("a", 1, false), false);
        state.set_typing("6281@s.whatsapp.net", "Ana", "typing", 100);
        assert!(state.summary(105)["chats"][0]["typing"].is_array());
        assert!(state.summary(111)["chats"][0]["typing"].is_null());
    }

    #[test]
    fn the_base64_text_goes_both_ways() {
        for sample in [&b""[..], b"a", b"ab", b"abc", b"abcd", &[0, 255, 128, 7, 9]] {
            assert_eq!(decode64(&encode64(sample)), sample);
        }
        assert_eq!(encode64(b"abc"), "YWJj");
    }

    #[test]
    fn the_user_part_drops_the_server_and_the_device() {
        assert_eq!(user_of("6281:12@s.whatsapp.net"), "6281");
        assert_eq!(user_of("6281.0:3@lid"), "6281");
        assert_eq!(user_of("120363@g.us"), "120363");
    }
}
