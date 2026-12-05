use crate::parse::{self, Content};
use crate::store::{user_of, Message, MAX_TEXT};
use crate::{client_of, field, now, parse_jid, App, Failure};
use serde_json::{json, Value};
use std::time::Duration;
use whatsapp_rust::media::{self, AudioOptions, DocumentOptions, ImageOptions, VideoOptions};
use whatsapp_rust::pair_code::PairCodeOptions;
use whatsapp_rust::prelude::*;
use whatsapp_rust::send::RevokeType;
use whatsapp_rust::wacore_binary::JidExt;
use whatsapp_rust::wacore::download::MediaType;
use whatsapp_rust::wacore::types::presence::ChatActivity;
use whatsapp_rust::waproto::whatsapp as wa;

pub const AVATAR_KEEP: Duration = Duration::from_secs(3600);
pub const AVATAR_HOSTS: [&str; 2] = [".whatsapp.net", ".fbcdn.net"];
pub const MAX_PICTURE: u64 = 4 * 1024 * 1024;

pub enum Answer {
    Json(Value),
    Bytes(Vec<u8>, String),
}

pub fn ok() -> Result<Answer, Failure> {
    Ok(Answer::Json(json!({ "ok": true })))
}

fn found(app: &App, jid: &str, id: &str) -> Result<Message, Failure> {
    app.store.read(|state| state.find(jid, id).cloned()).ok_or((404, "there is no such message".to_string()))
}

fn mime_or(mime: &str, fallback: &str) -> String {
    if mime.is_empty() { fallback.to_string() } else { mime.to_string() }
}

fn store_sent(app: &App, chat: &Jid, result: &SendResult) {
    let Content::Shown(shown) = parse::content_of(&result.message) else {
        return;
    };
    let key = chat.to_non_ad().to_string();
    let message = parse::into_message(shown, result.message_id.to_string(), true, String::new(), String::new(), now());
    app.store.update(|state| {
        let key = state.canonical(&key);
        state.add_message(&key, message, false);
    });
}

fn quote_of(app: &App, chat: &str, id: &str) -> Option<wa::ContextInfo> {
    if id.is_empty() {
        return None;
    }
    let original = app.store.read(|state| state.find(chat, id).cloned())?;
    let author = if original.from_me {
        app.store.read(|state| state.me.clone())
    } else if original.sender.is_empty() {
        chat.to_string()
    } else {
        original.sender.clone()
    };
    Some(parse::quote(id, &author, &original.text))
}

pub fn send(app: &App, body: &Value) -> Result<Answer, Failure> {
    let to = field(body, "to");
    let text = field(body, "text");
    if text.trim().is_empty() || text.chars().count() > MAX_TEXT {
        return Err((400, "the text is empty or too long".to_string()));
    }
    let jid = parse_jid(&to)?;
    let client = client_of(app)?;
    let message = match quote_of(app, &to, &field(body, "quote")) {
        Some(context) => parse::reply_text(&text, context),
        None => wa::Message::text(text),
    };
    let result = app.runtime.block_on(client.send_message(jid.clone(), message)).map_err(|error| (502, error.to_string()))?;
    store_sent(app, &jid, &result);
    ok()
}

pub fn send_media(app: &App, query: &[(String, String)], data: &[u8]) -> Result<Answer, Failure> {
    let get = |name: &str| query.iter().find(|(key, _)| key == name).map(|(_, value)| value.clone()).unwrap_or_default();
    if data.is_empty() {
        return Err((400, "the file is empty".to_string()));
    }
    let to = get("to");
    let jid = parse_jid(&to)?;
    let mime = get("mime");
    let name = get("name");
    let caption: String = get("caption").chars().take(MAX_TEXT).collect();
    let context = quote_of(app, &to, &get("quote")).map(Box::new);
    let client = client_of(app)?;
    let voice = get("voice") == "1";
    let group = mime.split('/').next().unwrap_or("");
    let upload_type = match group {
        "image" => MediaType::Image,
        "video" => MediaType::Video,
        "audio" => MediaType::Audio,
        _ => MediaType::Document,
    };
    let upload = app.runtime.block_on(client.upload(data.to_vec(), upload_type, Default::default())).map_err(|error| (502, error.to_string()))?;
    let caption = if caption.is_empty() { None } else { Some(caption) };
    let message = match group {
        "image" => {
            let mut options = ImageOptions::default();
            options.caption = caption;
            options.mimetype = Some(mime_or(&mime, "image/jpeg"));
            options.context_info = context;
            media::image_message(upload, options)
        }
        "video" => {
            let mut options = VideoOptions::default();
            options.caption = caption;
            options.mimetype = Some(mime_or(&mime, "video/mp4"));
            options.context_info = context;
            media::video_message(upload, options)
        }
        "audio" => {
            let mut options = AudioOptions::default();
            options.mimetype = Some(mime_or(&mime, "audio/ogg; codecs=opus"));
            options.ptt = Some(voice);
            options.context_info = context;
            media::audio_message(upload, options)
        }
        _ => {
            let mut options = DocumentOptions::default();
            options.caption = caption;
            options.mimetype = Some(mime_or(&mime, "application/octet-stream"));
            options.file_name = if name.is_empty() { None } else { Some(name) };
            options.context_info = context;
            media::document_message(upload, options)
        }
    };
    let result = app.runtime.block_on(client.send_message(jid.clone(), message)).map_err(|error| (502, error.to_string()))?;
    store_sent(app, &jid, &result);
    ok()
}

async fn download_any(client: &Client, message: &wa::Message) -> Result<Vec<u8>, String> {
    if let Some(item) = message.image_message.as_option() {
        return client.download(item, Default::default()).await.map_err(|error| error.to_string());
    }
    if let Some(item) = message.video_message.as_option() {
        return client.download(item, Default::default()).await.map_err(|error| error.to_string());
    }
    if let Some(item) = message.audio_message.as_option() {
        return client.download(item, Default::default()).await.map_err(|error| error.to_string());
    }
    if let Some(item) = message.document_message.as_option() {
        return client.download(item, Default::default()).await.map_err(|error| error.to_string());
    }
    if let Some(item) = message.sticker_message.as_option() {
        return client.download(item, Default::default()).await.map_err(|error| error.to_string());
    }
    Err("this message has no file".to_string())
}

pub fn media(app: &App, jid: &str, id: &str) -> Result<Answer, Failure> {
    let item = found(app, jid, id)?;
    let message = parse::rebuild(&item.kind, &item.media).ok_or((404, "this message has no file".to_string()))?;
    let client = client_of(app)?;
    let bytes = app.runtime.block_on(download_any(&client, &message)).map_err(|error| (502, error))?;
    Ok(Answer::Bytes(bytes, mime_or(&item.mime, "application/octet-stream")))
}

pub fn thumb(app: &App, jid: &str, id: &str) -> Result<Answer, Failure> {
    let item = found(app, jid, id)?;
    let bytes = parse::thumbnail(&item.kind, &item.media).ok_or((404, "there is no picture".to_string()))?;
    Ok(Answer::Bytes(bytes, "image/jpeg".to_string()))
}

fn allowed_host(url: &str) -> bool {
    let rest = url.strip_prefix("https://").unwrap_or("");
    let host = rest.split(['/', '?', ':']).next().unwrap_or("");
    !host.is_empty() && AVATAR_HOSTS.iter().any(|suffix| host.ends_with(suffix))
}

fn fetch_picture(app: &App, jid: &Jid) -> Option<Vec<u8>> {
    use whatsapp_rust::wacore::iq::contacts::{ProfilePictureLookup, ProfilePictureType};
    use whatsapp_rust::{ProfilePictureRequest, ProfilePictureTarget};
    let client = client_of(app).ok()?;
    let target = if jid.is_group() { ProfilePictureTarget::Group(jid) } else { ProfilePictureTarget::Contact(jid) };
    let lookup = app.runtime.block_on(client.pictures().lookup(ProfilePictureRequest::new(target, ProfilePictureType::Preview))).ok()?;
    let ProfilePictureLookup::Found(picture) = lookup else { return None };
    if !allowed_host(&picture.url) {
        return None;
    }
    let mut response = ureq::get(&picture.url).call().ok()?;
    response.body_mut().with_config().limit(MAX_PICTURE).read_to_vec().ok()
}

pub fn avatar(app: &App, jid: &str) -> Result<Answer, Failure> {
    let parsed = parse_jid(jid)?;
    let cached = app.avatars.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).get(jid).filter(|(at, _)| at.elapsed() < AVATAR_KEEP).cloned();
    let picture = match cached {
        Some((_, picture)) => picture,
        None => {
            let picture = fetch_picture(app, &parsed);
            app.avatars.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).insert(jid.to_string(), (std::time::Instant::now(), picture.clone()));
            picture
        }
    };
    picture.map(|bytes| Answer::Bytes(bytes, "image/jpeg".to_string())).ok_or((404, "there is no picture".to_string()))
}

fn key_of(item: &Message, chat: &Jid) -> wa::MessageKey {
    let mut key = wa::MessageKey::default();
    key.remote_jid = Some(chat.to_non_ad().to_string());
    key.from_me = Some(item.from_me);
    key.id = Some(item.id.clone());
    if chat.is_group() && !item.from_me && !item.sender.is_empty() {
        key.participant = Some(item.sender.clone());
    }
    key
}

pub fn react(app: &App, body: &Value) -> Result<Answer, Failure> {
    let (jid, id, emoji) = (field(body, "jid"), field(body, "id"), field(body, "emoji"));
    if emoji.chars().count() > 8 {
        return Err((400, "the reaction is too long".to_string()));
    }
    let chat = parse_jid(&jid)?;
    let item = found(app, &jid, &id)?;
    let client = client_of(app)?;
    app.runtime.block_on(client.send_reaction_raw(chat.clone(), key_of(&item, &chat), &emoji)).map_err(|error| (502, error.to_string()))?;
    app.store.update(|state| state.react(&jid, &id, "", &emoji));
    ok()
}

pub fn edit(app: &App, body: &Value) -> Result<Answer, Failure> {
    let (jid, id, text) = (field(body, "jid"), field(body, "id"), field(body, "text"));
    if text.trim().is_empty() || text.chars().count() > MAX_TEXT {
        return Err((400, "the text is empty or too long".to_string()));
    }
    let chat = parse_jid(&jid)?;
    let item = found(app, &jid, &id)?;
    if !item.from_me {
        return Err((403, "only your own messages can be edited".to_string()));
    }
    let client = client_of(app)?;
    app.runtime.block_on(client.edit_message_raw(chat, id.clone(), wa::Message::text(text.clone()), EditOptions::default())).map_err(|error| (502, error.to_string()))?;
    app.store.update(|state| {
        state.change(&jid, &id, |message| {
            message.text = text;
            message.edited = true;
        })
    });
    ok()
}

pub fn revoke(app: &App, body: &Value) -> Result<Answer, Failure> {
    let (jid, id) = (field(body, "jid"), field(body, "id"));
    let chat = parse_jid(&jid)?;
    let item = found(app, &jid, &id)?;
    let kind = if item.from_me {
        RevokeType::Sender
    } else {
        RevokeType::Admin { original_sender: parse_jid(&item.sender)? }
    };
    let client = client_of(app)?;
    app.runtime.block_on(client.revoke_message_raw(chat, id.clone(), kind)).map_err(|error| (502, error.to_string()))?;
    app.store.update(|state| state.change(&jid, &id, |message| mark_deleted(message)));
    ok()
}

pub fn mark_deleted(message: &mut Message) {
    message.deleted = true;
    message.text.clear();
    message.media.clear();
    message.reply = None;
    message.reactions.clear();
}

pub fn forward(app: &App, body: &Value) -> Result<Answer, Failure> {
    let (to, jid, id) = (field(body, "to"), field(body, "jid"), field(body, "id"));
    let target = parse_jid(&to)?;
    let item = found(app, &jid, &id)?;
    let message = match parse::rebuild(&item.kind, &item.media) {
        Some(message) => message,
        None if item.kind == "text" && !item.text.is_empty() => wa::Message::text(item.text.clone()),
        None => return Err((400, "this message cannot be forwarded".to_string())),
    };
    let client = client_of(app)?;
    let result = app.runtime.block_on(client.forward_message(target.clone(), &message)).map_err(|error| (502, error.to_string()))?;
    store_sent(app, &target, &result);
    ok()
}

pub fn typing(app: &App, body: &Value) -> Result<Answer, Failure> {
    let chat = parse_jid(&field(body, "jid"))?;
    let state = match field(body, "state").as_str() {
        "typing" => ChatActivity::Typing,
        "recording" => ChatActivity::RecordingAudio,
        _ => ChatActivity::Idle,
    };
    let client = client_of(app)?;
    app.runtime.block_on(client.chatstate().send(&chat, state)).map_err(|error| (502, error.to_string()))?;
    ok()
}

pub fn read(app: &App, body: &Value) -> Result<Answer, Failure> {
    let jid = field(body, "jid");
    let last = app.store.update(|state| {
        let chat = state.chats.get_mut(&jid)?;
        let unread = chat.unread;
        chat.unread = 0;
        let last = chat.messages.iter().rev().find(|message| !message.from_me).map(|message| (message.id.clone(), message.sender.clone()));
        if unread > 0 {
            state.touch();
        }
        last.filter(|_| unread > 0)
    });
    if let (Some((id, sender)), Ok(client), Ok(chat)) = (last, client_of(app), parse_jid(&jid)) {
        let sender = if jid.ends_with("@g.us") { sender.parse::<Jid>().ok() } else { None };
        let _ = app.runtime.block_on(client.mark_as_read(&chat, sender.as_ref(), &[id.as_str()]));
    }
    ok()
}

pub fn chat_action(app: &App, body: &Value) -> Result<Answer, Failure> {
    let jid = field(body, "jid");
    let action = field(body, "action");
    let chat = parse_jid(&jid)?;
    let client = client_of(app)?;
    let actions = client.chat_actions();
    let result = match action.as_str() {
        "pin" => app.runtime.block_on(actions.pin_chat(&chat)),
        "unpin" => app.runtime.block_on(actions.unpin_chat(&chat)),
        "mute" => app.runtime.block_on(actions.mute_chat(&chat)),
        "unmute" => app.runtime.block_on(actions.unmute_chat(&chat)),
        "archive" => app.runtime.block_on(actions.archive_chat(&chat, None)),
        "unarchive" => app.runtime.block_on(actions.unarchive_chat(&chat, None)),
        "unread" => app.runtime.block_on(actions.mark_chat_as_read(&chat, false, None)),
        "delete" => app.runtime.block_on(actions.delete_chat(&chat, false, None)),
        _ => return Err((400, "no such action".to_string())),
    };
    result.map_err(|error| (502, error.to_string()))?;
    app.store.update(|state| {
        if action == "delete" {
            state.chats.remove(&jid);
        } else if let Some(item) = state.chats.get_mut(&jid) {
            match action.as_str() {
                "pin" => item.pinned = true,
                "unpin" => item.pinned = false,
                "mute" => item.muted = true,
                "unmute" => item.muted = false,
                "archive" => item.archived = true,
                "unarchive" => item.archived = false,
                _ => item.unread = item.unread.max(1),
            }
        }
        state.touch();
    });
    ok()
}

pub fn block(app: &App, body: &Value) -> Result<Answer, Failure> {
    let chat = parse_jid(&field(body, "jid"))?;
    let client = client_of(app)?;
    let result = if body["block"].as_bool().unwrap_or(true) { app.runtime.block_on(client.blocking().block(&chat)) } else { app.runtime.block_on(client.blocking().unblock(&chat)) };
    result.map_err(|error| (502, error.to_string()))?;
    ok()
}

pub fn pair(app: &App, body: &Value) -> Result<Answer, Failure> {
    let phone: String = field(body, "phone").chars().filter(|letter| letter.is_ascii_digit()).collect();
    if phone.len() < 7 || phone.len() > 15 {
        return Err((400, "the phone number is not valid".to_string()));
    }
    let client = client_of(app)?;
    let options = PairCodeOptions { phone_number: phone, ..Default::default() };
    let code = app.runtime.block_on(client.pair_with_code(options)).map_err(|error| (502, error.to_string()))?;
    app.store.update(|state| {
        state.code = code.clone();
        state.touch();
    });
    Ok(Answer::Json(json!({ "code": code })))
}

fn people(items: &[Value]) -> Vec<Jid> {
    items
        .iter()
        .filter_map(|item| item.as_str())
        .map(|text| {
            let digits: String = text.chars().filter(|letter| letter.is_ascii_digit()).collect();
            if text.contains('@') { text.parse::<Jid>().ok() } else if digits.len() >= 7 && digits.len() <= 15 { Some(Jid::pn(digits)) } else { None }
        })
        .flatten()
        .collect()
}

pub fn group_info(app: &App, jid: &str) -> Result<Answer, Failure> {
    let chat = parse_jid(jid)?;
    if !chat.is_group() {
        return Err((400, "this chat is not a group".to_string()));
    }
    let client = client_of(app)?;
    let mut meta = app.runtime.block_on(client.groups().fetch_metadata(&chat)).map_err(|error| (502, error.to_string()))?;
    app.runtime.block_on(client.groups().resolve_participant_addresses(&mut meta));
    let members = app.store.update(|state| {
        meta.participants
            .iter()
            .map(|member| {
                if let Some(phone) = &member.phone_number {
                    state.link(user_of(&member.jid.to_string()), user_of(&phone.to_string()));
                }
                let fallback = member.phone_number.as_ref().map(|phone| format!("+{}", phone.user)).unwrap_or_default();
                let name = state.person(&member.jid.to_string(), &fallback);
                let picture = member.phone_number.as_ref().unwrap_or(&member.jid).to_non_ad().to_string();
                json!({ "jid": member.jid.to_non_ad().to_string(), "picture": picture, "name": name, "admin": member.is_admin(), "owner": member.is_super_admin() })
            })
            .collect::<Vec<Value>>()
    });
    Ok(Answer::Json(json!({
        "jid": jid,
        "subject": meta.subject.clone().unwrap_or_default(),
        "description": meta.description.clone().unwrap_or_default(),
        "locked": meta.is_locked,
        "announce": meta.is_announcement,
        "created": meta.creation_time.unwrap_or(0),
        "members": members,
    })))
}

pub fn group(app: &App, body: &Value) -> Result<Answer, Failure> {
    let action = field(body, "action");
    let client = client_of(app)?;
    let groups = client.groups();
    let subject = field(body, "subject");
    if action == "create" {
        let members = people(body["people"].as_array().map(Vec::as_slice).unwrap_or(&[]));
        let options = whatsapp_rust::wacore::iq::groups::GroupCreateOptions::builder().subject(subject.clone()).participants(members.into_iter().map(|jid| whatsapp_rust::wacore::iq::groups::GroupParticipantOptions::builder().jid(jid).build()).collect()).build();
        let created = app.runtime.block_on(groups.create_group(options)).map_err(|error| (502, error.to_string()))?;
        let jid = created.metadata.id.to_non_ad().to_string();
        app.store.update(|state| {
            state.chat_mut(&jid).name = subject;
            state.touch();
        });
        return Ok(Answer::Json(json!({ "jid": jid })));
    }
    let jid = field(body, "jid");
    let chat = parse_jid(&jid)?;
    if !chat.is_group() {
        return Err((400, "this chat is not a group".to_string()));
    }
    let members = people(body["people"].as_array().map(Vec::as_slice).unwrap_or(&[]));
    let failed = |error: whatsapp_rust::GroupError| (502, error.to_string());
    match action.as_str() {
        "subject" => {
            let valid = whatsapp_rust::wacore::iq::groups::GroupSubject::new(subject.clone()).map_err(|error| (400, error.to_string()))?;
            app.runtime.block_on(groups.set_subject(chat, valid)).map_err(failed)?;
            app.store.update(|state| {
                state.chat_mut(&jid).name = subject;
                state.touch();
            });
        }
        "add" => {
            app.runtime.block_on(groups.add_participants(chat, &members)).map_err(failed)?;
        }
        "remove" => {
            app.runtime.block_on(groups.remove_participants(chat, &members)).map_err(failed)?;
        }
        "promote" => {
            app.runtime.block_on(groups.promote_participants(chat, &members)).map_err(failed)?;
        }
        "demote" => {
            app.runtime.block_on(groups.demote_participants(chat, &members)).map_err(failed)?;
        }
        "leave" => {
            app.runtime.block_on(groups.leave(chat)).map_err(failed)?;
        }
        "invite" => {
            let link = app.runtime.block_on(groups.get_invite_link(chat, body["reset"].as_bool().unwrap_or(false))).map_err(failed)?;
            return Ok(Answer::Json(json!({ "link": link })));
        }
        _ => return Err((400, "no such action".to_string())),
    }
    ok()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_picture_host_is_checked() {
        assert!(allowed_host("https://pps.whatsapp.net/v/t61/x.jpg?a=1"));
        assert!(allowed_host("https://scontent.fbcdn.net/x"));
        assert!(!allowed_host("http://pps.whatsapp.net/x"));
        assert!(!allowed_host("https://evil.example/whatsapp.net"));
        assert!(!allowed_host("https://whatsapp.net.evil.example/x"));
    }

    #[test]
    fn people_are_phone_numbers_or_addresses() {
        let list = people(&[json!("+62 812-3456-7890"), json!("120363@g.us"), json!("12"), json!(5)]);
        assert_eq!(list.len(), 2);
        assert_eq!(list[0].to_string(), "6281234567890@s.whatsapp.net");
    }

    #[test]
    fn a_deleted_message_loses_its_content() {
        let mut message = Message { text: "secret".to_string(), media: vec![1], reactions: vec![("a".to_string(), "x".to_string())], ..Message::default() };
        mark_deleted(&mut message);
        assert!(message.deleted && message.text.is_empty() && message.media.is_empty() && message.reactions.is_empty());
    }
}
