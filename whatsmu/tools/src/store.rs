use serde_json::{json, Map, Value};
use std::collections::{HashMap, VecDeque};
use std::path::{Path, PathBuf};
use std::sync::{Condvar, Mutex};
use std::time::Duration;

pub const MAX_MESSAGES: usize = 300;
pub const MAX_TEXT: usize = 8000;

#[derive(Clone, Debug, PartialEq)]
pub struct Message {
    pub id: String,
    pub from_me: bool,
    pub sender: String,
    pub name: String,
    pub time: u64,
    pub kind: String,
    pub text: String,
}

#[derive(Clone, Debug)]
pub struct Chat {
    pub jid: String,
    pub name: String,
    pub group: bool,
    pub time: u64,
    pub unread: u32,
    pub pinned: bool,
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
        let position = chat.messages.iter().rposition(|item| item.time <= message.time).map(|index| index + 1).unwrap_or(0);
        chat.messages.insert(position, message);
        while chat.messages.len() > MAX_MESSAGES {
            chat.messages.pop_front();
        }
        if !from_me && !name.is_empty() && !jid.ends_with("@g.us") && self.name_of(user_of(&sender)).is_none() {
            let key = user_of(&sender).to_string();
            self.names.insert(key, name);
        }
        self.touch();
    }

    pub fn summary(&self) -> Value {
        let mut chats: Vec<&Chat> = self.chats.values().filter(|chat| !chat.jid.starts_with("status@") && !chat.jid.ends_with("@broadcast")).collect();
        chats.sort_by(|left, right| right.pinned.cmp(&left.pinned).then(right.time.cmp(&left.time)));
        let list: Vec<Value> = chats
            .iter()
            .map(|chat| {
                let last = chat.messages.back();
                json!({
                    "jid": chat.jid,
                    "name": self.display_name(chat),
                    "group": chat.group,
                    "time": chat.time,
                    "unread": chat.unread,
                    "pinned": chat.pinned,
                    "last": last.map(|message| json!({ "kind": message.kind, "text": clip(&message.text, 120), "fromMe": message.from_me, "sender": self.person(&message.sender, &message.name) })),
                })
            })
            .collect();
        json!({
            "seq": self.seq,
            "status": self.status,
            "qr": self.qr,
            "code": self.code,
            "error": self.error,
            "me": self.me,
            "chats": list,
        })
    }

    pub fn conversation(&self, jid: &str) -> Option<Value> {
        let chat = self.chats.get(jid)?;
        let messages: Vec<Value> = chat
            .messages
            .iter()
            .map(|message| {
                json!({
                    "id": message.id,
                    "fromMe": message.from_me,
                    "sender": if chat.group { self.person(&message.sender, &message.name) } else { String::new() },
                    "time": message.time,
                    "kind": message.kind,
                    "text": message.text,
                })
            })
            .collect();
        Some(json!({ "jid": chat.jid, "name": self.display_name(chat), "group": chat.group, "unread": chat.unread, "messages": messages }))
    }

    pub fn to_file(&self) -> Value {
        let chats: Map<String, Value> = self
            .chats
            .iter()
            .map(|(jid, chat)| {
                let messages: Vec<Value> = chat
                    .messages
                    .iter()
                    .map(|message| json!([message.id, message.from_me, message.sender, message.name, message.time, message.kind, message.text]))
                    .collect();
                (jid.clone(), json!({ "name": chat.name, "time": chat.time, "unread": chat.unread, "pinned": chat.pinned, "messages": messages }))
            })
            .collect();
        json!({ "me": self.me, "names": self.names, "aliases": self.aliases, "chats": chats })
    }

    pub fn from_file(&mut self, value: &Value) {
        self.me = value["me"].as_str().unwrap_or("").to_string();
        if let Some(names) = value["names"].as_object() {
            for (key, name) in names {
                if let Some(name) = name.as_str() {
                    self.names.insert(key.clone(), name.to_string());
                }
            }
        }
        if let Some(aliases) = value["aliases"].as_object() {
            for (key, other) in aliases {
                if let Some(other) = other.as_str() {
                    self.aliases.insert(key.clone(), other.to_string());
                }
            }
        }
        if let Some(chats) = value["chats"].as_object() {
            for (jid, item) in chats {
                let chat = self.chat_mut(jid);
                chat.name = item["name"].as_str().unwrap_or("").to_string();
                chat.time = item["time"].as_u64().unwrap_or(0);
                chat.unread = item["unread"].as_u64().unwrap_or(0) as u32;
                chat.pinned = item["pinned"].as_bool().unwrap_or(false);
                for row in item["messages"].as_array().into_iter().flatten() {
                    chat.messages.push_back(Message {
                        id: row[0].as_str().unwrap_or("").to_string(),
                        from_me: row[1].as_bool().unwrap_or(false),
                        sender: row[2].as_str().unwrap_or("").to_string(),
                        name: row[3].as_str().unwrap_or("").to_string(),
                        time: row[4].as_u64().unwrap_or(0),
                        kind: row[5].as_str().unwrap_or("text").to_string(),
                        text: row[6].as_str().unwrap_or("").to_string(),
                    });
                }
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

    pub fn wait(&self, since: u64, wait: Duration) -> Value {
        let mut state = self.state.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        if state.seq <= since && !wait.is_zero() {
            let (next, _) = self.changed.wait_timeout_while(state, wait, |state| state.seq <= since).unwrap_or_else(|poisoned| poisoned.into_inner());
            state = next;
        }
        state.summary()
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
        Message { id: id.to_string(), from_me, sender: "6281@s.whatsapp.net".to_string(), name: "Ana".to_string(), time, kind: "text".to_string(), text: format!("text {id}") }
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
        state.add_message("120@g.us", message("a", 5, false), true);
        let mut again = State::default();
        again.from_file(&state.to_file());
        assert_eq!(again.me, state.me);
        assert_eq!(again.chats["120@g.us"].messages, state.chats["120@g.us"].messages);
        assert!(again.chats["120@g.us"].group);
    }

    #[test]
    fn the_user_part_drops_the_server_and_the_device() {
        assert_eq!(user_of("6281:12@s.whatsapp.net"), "6281");
        assert_eq!(user_of("6281.0:3@lid"), "6281");
        assert_eq!(user_of("120363@g.us"), "120363");
    }
}
