use crate::store::{clip, Message, Reply, MAX_TEXT};
use whatsapp_rust::prelude::*;
use whatsapp_rust::protobuf::MessageField;
use whatsapp_rust::waproto::whatsapp as wa;

const REVOKE: i32 = 0;
const MESSAGE_EDIT: i32 = 14;
const QUOTE_DEPTH: usize = 2;

#[derive(Debug, PartialEq, Default)]
pub struct Shown {
    pub kind: String,
    pub text: String,
    pub media: Vec<u8>,
    pub mime: String,
    pub size: u64,
    pub reply: Option<Reply>,
}

#[derive(Debug, PartialEq)]
pub enum Content {
    Shown(Shown),
    Reaction(String, String),
    Edit(String, String),
    Revoke(String),
    Skip,
}

pub fn into_message(shown: Shown, id: String, from_me: bool, sender: String, name: String, time: u64) -> Message {
    Message { id, from_me, sender, name, time, kind: shown.kind, text: shown.text, media: shown.media, mime: shown.mime, size: shown.size, reply: shown.reply, ..Message::default() }
}

fn text_of(value: Option<&str>) -> String {
    clip(value.unwrap_or(""), MAX_TEXT)
}

fn context_of(base: &wa::Message) -> Option<&wa::ContextInfo> {
    if let Some(item) = base.extended_text_message.as_option() {
        return item.context_info.as_option();
    }
    if let Some(item) = base.image_message.as_option() {
        return item.context_info.as_option();
    }
    if let Some(item) = base.video_message.as_option() {
        return item.context_info.as_option();
    }
    if let Some(item) = base.audio_message.as_option() {
        return item.context_info.as_option();
    }
    if let Some(item) = base.document_message.as_option() {
        return item.context_info.as_option();
    }
    if let Some(item) = base.sticker_message.as_option() {
        return item.context_info.as_option();
    }
    None
}

fn reply_of(base: &wa::Message, depth: usize) -> Option<Reply> {
    let context = context_of(base)?;
    let id = context.stanza_id.clone()?;
    let (kind, text) = match (depth < QUOTE_DEPTH, context.quoted_message.as_option()) {
        (true, Some(quoted)) => match shown_of(quoted, depth + 1) {
            Some(shown) => (shown.kind, shown.text),
            None => ("other".to_string(), String::new()),
        },
        _ => ("other".to_string(), String::new()),
    };
    Some(Reply { id, sender: context.participant.clone().unwrap_or_default(), kind, text })
}

fn shown_of(message: &wa::Message, depth: usize) -> Option<Shown> {
    let base = message.get_base_message();
    let reply = reply_of(base, depth);
    let with = |kind: &str, text: String, media: Vec<u8>, mime: Option<&str>, size: Option<u64>| Shown { kind: kind.to_string(), text, media, mime: mime.unwrap_or("").to_string(), size: size.unwrap_or(0), reply: reply.clone() };
    if let Some(text) = base.text_content() {
        return Some(with("text", clip(text, MAX_TEXT), Vec::new(), None, None));
    }
    if let Some(item) = base.image_message.as_option() {
        return Some(with("image", text_of(item.caption.as_deref()), item.encode_to_vec(), item.mimetype.as_deref(), item.file_length));
    }
    if let Some(item) = base.video_message.as_option() {
        return Some(with("video", text_of(item.caption.as_deref()), item.encode_to_vec(), item.mimetype.as_deref(), item.file_length));
    }
    if let Some(item) = base.audio_message.as_option() {
        let kind = if item.ptt.unwrap_or(false) { "voice" } else { "audio" };
        return Some(with(kind, String::new(), item.encode_to_vec(), item.mimetype.as_deref(), item.file_length));
    }
    if let Some(item) = base.document_message.as_option() {
        let name = item.file_name.as_deref().or(item.title.as_deref());
        return Some(with("document", text_of(item.caption.as_deref().or(name)), item.encode_to_vec(), item.mimetype.as_deref(), item.file_length));
    }
    if let Some(item) = base.sticker_message.as_option() {
        return Some(with("sticker", String::new(), item.encode_to_vec(), item.mimetype.as_deref(), item.file_length));
    }
    if let Some(item) = base.contact_message.as_option() {
        return Some(with("contact", text_of(item.display_name.as_deref()), Vec::new(), None, None));
    }
    if base.contacts_array_message.is_set() {
        return Some(with("contact", String::new(), Vec::new(), None, None));
    }
    if let Some(item) = base.location_message.as_option() {
        return Some(with("location", text_of(item.name.as_deref()), Vec::new(), None, None));
    }
    if base.live_location_message.is_set() {
        return Some(with("location", String::new(), Vec::new(), None, None));
    }
    if base.poll_creation_message.is_set() {
        return Some(with("poll", String::new(), Vec::new(), None, None));
    }
    Some(with("other", String::new(), Vec::new(), None, None))
}

pub fn content_of(message: &wa::Message) -> Content {
    let base = message.get_base_message();
    if let Some(item) = base.reaction_message.as_option() {
        let id = item.key.as_option().and_then(|key| key.id.clone()).unwrap_or_default();
        return Content::Reaction(id, item.text.clone().unwrap_or_default());
    }
    if let Some(item) = base.protocol_message.as_option() {
        let id = item.key.as_option().and_then(|key| key.id.clone()).unwrap_or_default();
        return match item.r#type.map(|kind| kind as i32) {
            Some(MESSAGE_EDIT) => {
                let text = item.edited_message.as_option().and_then(|edited| edited.text_content()).map(|text| clip(text, MAX_TEXT));
                match (id.is_empty(), text) {
                    (false, Some(text)) => Content::Edit(id, text),
                    _ => Content::Skip,
                }
            }
            Some(REVOKE) if !id.is_empty() => Content::Revoke(id),
            _ => Content::Skip,
        };
    }
    shown_of(message, 0).map_or(Content::Skip, Content::Shown)
}

pub fn rebuild(kind: &str, bytes: &[u8]) -> Option<wa::Message> {
    let mut message = wa::Message::default();
    match kind {
        "image" => message.image_message = MessageField::some(wa::message::ImageMessage::decode_from_slice(bytes).ok()?),
        "video" => message.video_message = MessageField::some(wa::message::VideoMessage::decode_from_slice(bytes).ok()?),
        "audio" | "voice" => message.audio_message = MessageField::some(wa::message::AudioMessage::decode_from_slice(bytes).ok()?),
        "document" => message.document_message = MessageField::some(wa::message::DocumentMessage::decode_from_slice(bytes).ok()?),
        "sticker" => message.sticker_message = MessageField::some(wa::message::StickerMessage::decode_from_slice(bytes).ok()?),
        _ => return None,
    }
    Some(message)
}

pub fn thumbnail(kind: &str, bytes: &[u8]) -> Option<Vec<u8>> {
    let message = rebuild(kind, bytes)?;
    let picture = if let Some(item) = message.image_message.as_option() {
        item.jpeg_thumbnail.clone()
    } else if let Some(item) = message.video_message.as_option() {
        item.jpeg_thumbnail.clone()
    } else if let Some(item) = message.document_message.as_option() {
        item.jpeg_thumbnail.clone()
    } else {
        None
    };
    picture.filter(|picture| !picture.is_empty())
}

pub fn quote(id: &str, sender: &str, text: &str) -> wa::ContextInfo {
    let mut context = wa::ContextInfo::default();
    context.stanza_id = Some(id.to_string());
    if !sender.is_empty() {
        context.participant = Some(sender.to_string());
    }
    context.quoted_message = MessageField::some(wa::Message::text(clip(text, MAX_TEXT)));
    context
}

pub fn reply_text(text: &str, context: wa::ContextInfo) -> wa::Message {
    let mut item = wa::message::ExtendedTextMessage::default();
    item.text = Some(text.to_string());
    item.context_info = MessageField::some(context);
    let mut message = wa::Message::default();
    message.extended_text_message = MessageField::some(item);
    message
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_text_is_shown_with_its_kind() {
        let mut message = wa::Message::default();
        message.conversation = Some("hello".to_string());
        assert_eq!(content_of(&message), Content::Shown(Shown { kind: "text".to_string(), text: "hello".to_string(), ..Shown::default() }));
        assert!(matches!(content_of(&wa::Message::default()), Content::Shown(Shown { kind, .. }) if kind == "other"));
    }

    #[test]
    fn a_reply_keeps_the_id_the_sender_and_the_quoted_text() {
        let message = reply_text("answer", quote("ID1", "6281@s.whatsapp.net", "question"));
        let Content::Shown(shown) = content_of(&message) else { panic!("shown") };
        assert_eq!(shown.text, "answer");
        assert_eq!(shown.reply, Some(Reply { id: "ID1".to_string(), sender: "6281@s.whatsapp.net".to_string(), kind: "text".to_string(), text: "question".to_string() }));
    }

    #[test]
    fn a_picture_keeps_what_is_needed_to_download_it_and_its_thumbnail() {
        let mut item = wa::message::ImageMessage::default();
        item.caption = Some("look".to_string());
        item.mimetype = Some("image/jpeg".to_string());
        item.file_length = Some(1234);
        item.jpeg_thumbnail = Some(vec![9, 8, 7]);
        item.direct_path = Some("/v/t/x".to_string());
        let mut message = wa::Message::default();
        message.image_message = MessageField::some(item);
        let Content::Shown(shown) = content_of(&message) else { panic!("shown") };
        assert_eq!((shown.kind.as_str(), shown.text.as_str(), shown.mime.as_str(), shown.size), ("image", "look", "image/jpeg", 1234));
        let again = rebuild("image", &shown.media).expect("rebuilt");
        assert_eq!(again.image_message.as_option().and_then(|item| item.direct_path.clone()), Some("/v/t/x".to_string()));
        assert_eq!(thumbnail("image", &shown.media), Some(vec![9, 8, 7]));
        assert_eq!(rebuild("text", &shown.media), None);
    }

    #[test]
    fn a_voice_message_is_told_from_audio() {
        let mut item = wa::message::AudioMessage::default();
        item.ptt = Some(true);
        let mut message = wa::Message::default();
        message.audio_message = MessageField::some(item);
        assert!(matches!(content_of(&message), Content::Shown(Shown { kind, .. }) if kind == "voice"));
    }

    #[test]
    fn a_reaction_an_edit_and_a_deletion_are_not_messages() {
        let mut key = wa::MessageKey::default();
        key.id = Some("ID1".to_string());
        let mut reaction = wa::message::ReactionMessage::default();
        reaction.key = MessageField::some(key.clone());
        reaction.text = Some("👍".to_string());
        let mut message = wa::Message::default();
        message.reaction_message = MessageField::some(reaction);
        assert_eq!(content_of(&message), Content::Reaction("ID1".to_string(), "👍".to_string()));

        let mut revoke = wa::message::ProtocolMessage::default();
        revoke.key = MessageField::some(key.clone());
        revoke.r#type = Some(wa::message::protocol_message::Type::REVOKE);
        let mut message = wa::Message::default();
        message.protocol_message = MessageField::some(revoke);
        assert_eq!(content_of(&message), Content::Revoke("ID1".to_string()));

        let mut edit = wa::message::ProtocolMessage::default();
        edit.key = MessageField::some(key);
        edit.r#type = Some(wa::message::protocol_message::Type::MESSAGE_EDIT);
        edit.edited_message = MessageField::some(wa::Message::text("new"));
        let mut message = wa::Message::default();
        message.protocol_message = MessageField::some(edit);
        assert_eq!(content_of(&message), Content::Edit("ID1".to_string(), "new".to_string()));
    }
}
