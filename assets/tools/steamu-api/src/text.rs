pub fn decode(value: &str) -> String {
    let mut out = String::with_capacity(value.len());
    let mut rest = value;
    while let Some(start) = rest.find('&') {
        out.push_str(&rest[..start]);
        let tail = &rest[start..];
        match tail.find(';').filter(|end| *end <= 10) {
            Some(end) => match entity(&tail[1..end]) {
                Some(character) => {
                    out.push(character);
                    rest = &tail[end + 1..];
                }
                None => {
                    out.push('&');
                    rest = &tail[1..];
                }
            },
            None => {
                out.push('&');
                rest = &tail[1..];
            }
        }
    }
    out.push_str(rest);
    out
}

fn entity(name: &str) -> Option<char> {
    match name {
        "amp" => Some('&'),
        "lt" => Some('<'),
        "gt" => Some('>'),
        "quot" => Some('"'),
        "apos" => Some('\''),
        "nbsp" => Some(' '),
        "reg" => Some('\u{ae}'),
        "copy" => Some('\u{a9}'),
        "trade" => Some('\u{2122}'),
        _ => {
            let digits = name.strip_prefix('#')?;
            let code = match digits.strip_prefix(['x', 'X']) {
                Some(hex) => u32::from_str_radix(hex, 16).ok()?,
                None => digits.parse().ok()?,
            };
            char::from_u32(code)
        }
    }
}

const BREAKS: &[&str] = &["br", "p", "li", "div", "tr", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "table"];

pub fn plain(html: &str) -> String {
    let mut out = String::with_capacity(html.len());
    let mut chars = html.char_indices().peekable();
    while let Some((index, character)) = chars.next() {
        if character != '<' {
            out.push(character);
            continue;
        }
        let Some(end) = html[index..].find('>') else {
            out.push(character);
            continue;
        };
        let tag = html[index + 1..index + end].trim_start_matches('/').trim();
        let name: String = tag.chars().take_while(|c| c.is_ascii_alphanumeric()).collect::<String>().to_ascii_lowercase();
        let closing = html[index + 1..].starts_with('/');
        if name == "li" {
            if !closing {
                out.push_str("\n\u{2022} ");
            }
        } else if BREAKS.contains(&name.as_str()) {
            out.push('\n');
        }
        while let Some((next, _)) = chars.peek() {
            if *next < index + end + 1 {
                chars.next();
            } else {
                break;
            }
        }
    }
    let decoded = decode(&out);
    let mut lines: Vec<String> = Vec::new();
    for line in decoded.lines() {
        let line = line.split_whitespace().collect::<Vec<_>>().join(" ");
        if line.is_empty() && lines.last().map(|last| last.is_empty()).unwrap_or(true) {
            continue;
        }
        lines.push(line);
    }
    while lines.last().map(|last| last.is_empty()).unwrap_or(false) {
        lines.pop();
    }
    lines.join("\n")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn entities_are_decoded() {
        assert_eq!(decode("Stranded &amp; Naked &#39;x&#39; &#x41; &unknown; &"), "Stranded & Naked 'x' A &unknown; &");
    }

    #[test]
    fn html_becomes_plain_text() {
        assert_eq!(plain("<strong>Minimum:</strong><br><ul><li><strong>OS:</strong> Windows 7</li><li>RAM: 2 GB</li></ul>"), "Minimum:\n\n\u{2022} OS: Windows 7\n\u{2022} RAM: 2 GB");
    }

    #[test]
    fn scripts_and_blank_runs_are_kept_small() {
        assert_eq!(plain("a<p></p><p></p><p>b &lt;3</p>"), "a\n\nb <3");
    }
}

pub fn bbcode(value: &str) -> String {
    let mut out = String::with_capacity(value.len());
    let mut rest = value;
    while let Some(start) = rest.find('[') {
        out.push_str(&rest[..start]);
        let tail = &rest[start..];
        match tail.find(']').filter(|end| is_tag(&tail[1..*end])) {
            Some(end) => {
                if &tail[1..end] == "*" {
                    out.push_str("\n\u{2022} ");
                } else if matches!(tail[1..end].trim_start_matches('/'), "p" | "h1" | "h2" | "h3" | "list" | "quote" | "table" | "tr") {
                    out.push('\n');
                }
                rest = &tail[end + 1..];
            }
            None => {
                out.push('[');
                rest = &tail[1..];
            }
        }
    }
    out.push_str(rest);
    out.lines().map(|line| line.split_whitespace().collect::<Vec<_>>().join(" ")).collect::<Vec<_>>().join("\n").trim().to_string()
}

fn is_tag(inside: &str) -> bool {
    let name = inside.trim_start_matches('/').split('=').next().unwrap_or("");
    inside == "*" || (!name.is_empty() && name.len() <= 12 && name.chars().all(|c| c.is_ascii_alphanumeric()))
}

#[cfg(test)]
mod bbcode_tests {
    use super::*;

    #[test]
    fn tags_are_taken_out_and_text_in_brackets_stays() {
        let given = "[h1]Good[/h1] [b]game[/b] [url=https://x]link[/url] [not a tag] [*] one";
        assert_eq!(bbcode(given), "Good\ngame link [not a tag]\n\u{2022} one");
    }
}
