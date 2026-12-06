use crate::itch::site_host;
use crate::text::plain;
use scraper::{ElementRef, Html, Selector};
use serde_json::{json, Value};

const DESCRIPTION_LIMIT: usize = 8000;
const EMBED_SUFFIX: &str = ".itch.zone";
const TAG_PART: &str = "/games/tag-";

fn selector(css: &str) -> Selector {
    Selector::parse(css).expect("a selector")
}

fn clean(element: ElementRef) -> String {
    element.text().collect::<String>().split_whitespace().collect::<Vec<_>>().join(" ")
}

fn first(parent: ElementRef, css: &Selector) -> Option<String> {
    parent.select(css).next().map(clean).filter(|text| !text.is_empty())
}

fn address(href: &str) -> Option<(String, String)> {
    let rest = href.strip_prefix("https://")?;
    let (host, path) = rest.split_once('/')?;
    let slug = path.split(['/', '?', '#']).next().filter(|part| !part.is_empty())?;
    Some((site_host(host)?, slug.to_string()))
}

pub fn cards(html: &str) -> Vec<Value> {
    let document = Html::parse_fragment(html);
    let cells = selector(".game_cell[data-game_id]");
    let title = selector(".game_title a.title");
    let text = selector(".game_text");
    let author = selector(".game_author a");
    let genre = selector(".game_genre");
    let platform = selector(".game_platform .icon");
    let cover = selector(".game_thumb img");
    let price = selector(".price_tag .price_value");
    let original = selector(".price_tag .original_price");
    let sale = selector(".price_tag .sale_tag");
    document
        .select(&cells)
        .filter_map(|cell| {
            let id = cell.value().attr("data-game_id")?.parse::<u64>().ok()?;
            let link = cell.select(&title).next()?;
            let url = link.value().attr("href")?;
            let (maker, slug) = address(url)?;
            let picture = cell.select(&cover).next().and_then(|image| image.value().attr("data-lazy_src").or(image.value().attr("src"))).unwrap_or("");
            let platforms: Vec<Value> = cell
                .select(&platform)
                .filter_map(|mark| {
                    let icon = mark.value().classes().find(|name| name.starts_with("icon-"))?;
                    Some(json!({ "icon": icon, "title": mark.value().attr("title").unwrap_or("") }))
                })
                .collect();
            Some(json!({
                "id": id,
                "title": clean(link),
                "author": maker,
                "slug": slug,
                "url": url,
                "text": cell.select(&text).next().and_then(|element| element.value().attr("title").map(str::to_string)).unwrap_or_default(),
                "maker": cell.select(&author).next().map(clean).unwrap_or_default(),
                "genre": first(cell, &genre).unwrap_or_default(),
                "platforms": platforms,
                "cover": picture,
                "price": first(cell, &price).unwrap_or_default(),
                "original": first(cell, &original).unwrap_or_default(),
                "sale": first(cell, &sale).unwrap_or_default(),
            }))
        })
        .collect()
}

pub fn token(html: &str) -> Option<String> {
    let document = Html::parse_document(html);
    let field = selector("[name=csrf_token]");
    document.select(&field).next().and_then(|element| element.value().attr("value")).map(str::to_string)
}

pub fn uploads(html: &str) -> Vec<Value> {
    let document = Html::parse_document(html);
    let rows = selector(".upload");
    let button = selector("a.download_btn[data-upload_id]");
    let name = selector(".upload_name .name");
    let size = selector(".upload_name .file_size");
    let mark = selector(".upload_name .download_platforms .icon");
    let date = selector(".upload_date abbr");
    document
        .select(&rows)
        .filter_map(|row| {
            let id = row.select(&button).next()?.value().attr("data-upload_id")?.parse::<u64>().ok()?;
            let platforms: Vec<Value> = row
                .select(&mark)
                .filter_map(|item| {
                    let icon = item.value().classes().find(|name| name.starts_with("icon-"))?;
                    Some(json!({ "icon": icon, "title": item.value().attr("title").unwrap_or("") }))
                })
                .collect();
            Some(json!({
                "id": id,
                "name": row.select(&name).next().and_then(|element| element.value().attr("title").map(str::to_string)).unwrap_or_default(),
                "size": first(row, &size).unwrap_or_default(),
                "platforms": platforms,
                "date": first(row, &date).unwrap_or_default(),
            }))
        })
        .collect()
}

fn number(value: Option<&str>) -> Option<u32> {
    value.and_then(|text| text.trim().parse::<f64>().ok()).map(|number| number.round() as u32).filter(|number| *number > 0)
}

fn upload_of(src: &str) -> Option<u64> {
    let rest = src.strip_prefix("https://")?;
    let (host, path) = rest.split_once('/')?;
    if !host.ends_with(EMBED_SUFFIX) {
        return None;
    }
    path.strip_prefix("html/")?.split('/').next()?.parse().ok()
}

fn embed(document: &Html) -> Value {
    let holder = selector("[data-iframe]");
    let frame = selector(".game_frame");
    let loaded = selector(".game_frame iframe[src]");
    let iframe = selector("iframe");
    let delayed = document.select(&holder).next().and_then(|element| element.value().attr("data-iframe")).map(Html::parse_fragment);
    let src = match &delayed {
        Some(fragment) => fragment.select(&iframe).next().and_then(|element| element.value().attr("src")),
        None => document.select(&loaded).next().and_then(|element| element.value().attr("src")),
    };
    let Some(src) = src else {
        return Value::Null;
    };
    let Some(upload) = upload_of(src) else {
        return Value::Null;
    };
    let size = document.select(&frame).next();
    json!({
        "upload": upload,
        "width": number(size.and_then(|element| element.value().attr("data-width"))),
        "height": number(size.and_then(|element| element.value().attr("data-height"))),
    })
}

pub fn game(html: &str) -> Option<Value> {
    let document = Html::parse_document(html);
    let title = selector("h1.game_title");
    let description = selector(".formatted_description");
    let meta_image = selector("meta[property='og:image']");
    let meta_text = selector("meta[property='og:description']");
    let rows = selector(".game_info_panel_widget tr");
    let cells = selector("td");
    let links = selector("a");
    let rating = selector(".aggregate_rating");
    let stars = selector(".star_value");
    let count = selector(".rating_count");
    let shots = selector(".screenshot_list a[href]");
    let buy = selector(".buy_row .buy_btn");
    let note = selector(".buy_row .buy_message");
    let heading = document.select(&title).next().map(clean).filter(|text| !text.is_empty())?;
    let mut info: Vec<Value> = Vec::new();
    let mut tags: Vec<Value> = Vec::new();
    let mut score = Value::Null;
    for row in document.select(&rows) {
        let mut parts = row.select(&cells);
        let (Some(name), Some(body)) = (parts.next(), parts.next()) else { continue };
        if let Some(box_) = body.select(&rating).next() {
            let value = number_float(box_.select(&stars).next().and_then(|element| element.value().attr("content")));
            let votes = number(box_.select(&count).next().and_then(|element| element.value().attr("content")));
            score = json!({ "value": value, "count": votes });
            continue;
        }
        let found: Vec<Value> = body
            .select(&links)
            .filter_map(|link| {
                let href = link.value().attr("href")?;
                let slug = href.split(TAG_PART).nth(1)?;
                Some(json!({ "slug": format!("tag-{slug}"), "label": clean(link) }))
            })
            .collect();
        if !found.is_empty() {
            tags.extend(found);
            continue;
        }
        let value = clean(body);
        if !value.is_empty() {
            info.push(json!({ "name": clean(name), "value": value }));
        }
    }
    let screenshots: Vec<&str> = document.select(&shots).filter_map(|link| link.value().attr("href")).filter(|href| href.starts_with("https://")).collect();
    let body = document.select(&description).next().map(|element| plain(&element.inner_html())).unwrap_or_default();
    Some(json!({
        "title": heading,
        "text": document.select(&meta_text).next().and_then(|element| element.value().attr("content")).unwrap_or(""),
        "cover": document.select(&meta_image).next().and_then(|element| element.value().attr("content")).unwrap_or(""),
        "description": body.chars().take(DESCRIPTION_LIMIT).collect::<String>(),
        "info": info,
        "tags": tags,
        "rating": score,
        "screenshots": screenshots,
        "buy": { "label": document.select(&buy).next().map(clean).unwrap_or_default(), "note": document.select(&note).next().map(clean).unwrap_or_default() },
        "embed": embed(&document),
    }))
}

fn number_float(value: Option<&str>) -> Value {
    value.and_then(|text| text.trim().parse::<f64>().ok()).map(|number| json!(number)).unwrap_or(Value::Null)
}

#[cfg(test)]
mod tests {
    use super::*;

    const CARD: &str = r#"<div class="game_cell has_cover lazy_images" data-game_id="42"><div class="game_thumb"><a href="https://maker-one.itch.io/the-game"><img class="lazy_loaded" data-lazy_src="https://img.itch.zone/x/315x250.png"/></a></div><div class="game_cell_data"><div class="game_title"><a class="title game_link" href="https://maker-one.itch.io/the-game">The &amp; Game</a><div class="price_tag meta_tag"><div class="original_price">$10</div><div class="price_value">$5</div><div class="sale_tag">-50%</div></div></div><div title="Short text" class="game_text">Short text</div><div class="game_author"><a href="https://maker-one.itch.io">Maker One</a></div><div class="game_genre">Puzzle</div><div class="game_platform"><span class="icon icon-windows8" title="Download for Windows"></span> <span class="icon icon-tux" title="Download for Linux"></span></div></div></div><div class="game_cell" data-game_id="7"><a class="title" href="https://elsewhere.example/x">Not itch</a></div>"#;

    #[test]
    fn a_card_becomes_a_game() {
        let items = cards(CARD);
        assert_eq!(items.len(), 1);
        let item = &items[0];
        assert_eq!(item["id"], 42);
        assert_eq!(item["title"], "The & Game");
        assert_eq!(item["author"], "maker-one");
        assert_eq!(item["slug"], "the-game");
        assert_eq!(item["maker"], "Maker One");
        assert_eq!(item["price"], "$5");
        assert_eq!(item["original"], "$10");
        assert_eq!(item["sale"], "-50%");
        assert_eq!(item["platforms"][1]["icon"], "icon-tux");
        assert_eq!(item["cover"], "https://img.itch.zone/x/315x250.png");
    }

    const PAGE: &str = r#"<html><head><meta property="og:image" content="https://img.itch.zone/c.png"/><meta property="og:description" content="Shred paper."/></head><body>
<h1 itemprop="name" class="game_title">Toss Office</h1>
<div class="html_embed_widget"><div class="game_frame" data-width="1280" data-height="720"><div data-iframe="&lt;iframe src=&quot;https://html-classic.itch.zone/html/1/index.html&quot; id=&quot;game_drop&quot;&gt;&lt;/iframe&gt;"></div></div></div>
<div class="buy_row"><div class="button_message"><a class="button buy_btn" href="/purchase">Download Now</a><span class="buy_message"><span class="sub">Name your own price</span></span></div></div>
<div class="formatted_description user_formatted"><p>Hello <b>there</b></p><ul><li>one</li></ul></div>
<div class="screenshot_list"><a href="https://img.itch.zone/s1.png"><img/></a></div>
<div class="game_info_panel_widget"><table><tbody>
<tr><td>Status</td><td><a href="https://itch.io/games/in-development">In development</a></td></tr>
<tr><td>Rating</td><td><div class="aggregate_rating"><div class="star_value" content="4.5"></div><span class="rating_count" content="221">(221)</span></div></td></tr>
<tr><td>Tags</td><td><a href="https://itch.io/games/tag-2d">2D</a>, <a href="https://itch.io/games/tag-pixel-art">Pixel Art</a></td></tr>
</tbody></table></div></body></html>"#;

    #[test]
    fn a_page_becomes_a_game_with_its_embed() {
        let game = game(PAGE).expect("a game");
        assert_eq!(game["title"], "Toss Office");
        assert_eq!(game["cover"], "https://img.itch.zone/c.png");
        assert_eq!(game["description"], "Hello there\n\n\u{2022} one");
        assert_eq!(game["embed"]["upload"], 1);
        assert_eq!(game["embed"]["width"], 1280);
        assert_eq!(game["rating"]["count"], 221);
        assert_eq!(game["tags"][1]["slug"], "tag-pixel-art");
        assert_eq!(game["info"][0]["value"], "In development");
        assert_eq!(game["info"].as_array().unwrap().len(), 1);
        assert_eq!(game["buy"]["note"], "Name your own price");
        assert_eq!(game["screenshots"][0], "https://img.itch.zone/s1.png");
    }

    #[test]
    fn an_embed_that_is_already_loaded_is_found() {
        let page = r#"<h1 class="game_title">A</h1><div class="game_frame game_loaded" data-width="750" data-height="640"><iframe src="https://html-classic.itch.zone/html/2/index.html" id="game_drop"></iframe></div>"#;
        let game = game(page).expect("a game");
        assert_eq!(game["embed"]["upload"], 2);
        assert_eq!(game["embed"]["height"], 640);
    }

    #[test]
    fn an_embed_of_another_place_is_dropped() {
        let page = PAGE.replace("html-classic.itch.zone", "evil.example");
        assert!(game(&page).expect("a game")["embed"].is_null());
    }

    #[test]
    fn the_downloads_are_listed() {
        let html = r#"<input name="csrf_token" value="tok"/><div class="upload"><a class="button download_btn" data-upload_id="9">Download</a><div class="info_column"><div class="upload_name"><strong class="name" title="a.zip">a.zip</strong> <span class="file_size"><span>2 MB</span></span> <span class="download_platforms"><span class="icon icon-windows8" title="Download for Windows"></span></span></div></div></div>"#;
        assert_eq!(token(html).as_deref(), Some("tok"));
        let list = uploads(html);
        assert_eq!(list.len(), 1);
        assert_eq!(list[0]["id"], 9);
        assert_eq!(list[0]["name"], "a.zip");
        assert_eq!(list[0]["size"], "2 MB");
        assert_eq!(list[0]["platforms"][0]["icon"], "icon-windows8");
    }
}
