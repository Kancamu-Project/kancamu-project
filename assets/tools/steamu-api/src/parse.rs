use crate::text::{decode, plain};
use scraper::{ElementRef, Html, Selector};
use serde_json::{json, Map, Value};

fn selector(css: &str) -> Selector {
    Selector::parse(css).expect("a selector")
}

fn clean(element: ElementRef) -> String {
    element.text().collect::<String>().split_whitespace().collect::<Vec<_>>().join(" ")
}

fn number(value: Option<&str>) -> Option<i64> {
    value.and_then(|text| text.trim().parse().ok())
}

pub fn results(html: &str) -> Vec<Value> {
    let document = Html::parse_fragment(html);
    let rows = selector("a.search_result_row");
    let title = selector(".title");
    let capsule = selector(".search_capsule img");
    let platform = selector(".search_platforms .platform_img");
    let released = selector(".search_released");
    let review = selector(".search_review_summary");
    let price = selector(".search_price_discount_combined");
    let discount = selector(".discount_block");
    let original = selector(".discount_original_price");
    let final_price = selector(".discount_final_price");
    let plain_price = selector(".search_price");
    let prepurchase = selector(".prepurchase_tag");
    document
        .select(&rows)
        .filter_map(|row| {
            let attributes = row.value();
            let key = attributes.attr("data-ds-itemkey")?;
            let (kind, id) = key.split_once('_')?;
            let tag_ids: Value = attributes.attr("data-ds-tagids").and_then(|text| serde_json::from_str(text).ok()).unwrap_or_else(|| json!([]));
            let platforms: Vec<String> = row
                .select(&platform)
                .flat_map(|element| element.value().classes().filter(|name| *name != "platform_img").map(str::to_string).collect::<Vec<_>>())
                .collect();
            let opinion = row.select(&review).next().map(|element| {
                let tone = element.value().classes().find(|name| *name != "search_review_summary").unwrap_or("").to_string();
                let tooltip = plain(element.value().attr("data-tooltip-html").unwrap_or(""));
                let mut lines = tooltip.lines().filter(|line| !line.is_empty());
                let label = lines.next().unwrap_or("").to_string();
                let summary = lines.next().unwrap_or("").to_string();
                json!({ "tone": tone, "label": label, "summary": summary })
            });
            let cents = row.select(&price).next().and_then(|element| number(element.value().attr("data-price-final")));
            let percent = row.select(&discount).next().and_then(|element| number(element.value().attr("data-discount"))).unwrap_or(0);
            let final_text = row.select(&final_price).next().map(clean).or_else(|| row.select(&plain_price).next().map(clean)).unwrap_or_default();
            let original_text = row.select(&original).next().map(clean).unwrap_or_default();
            Some(json!({
                "kind": kind.to_ascii_lowercase(),
                "id": id.parse::<i64>().ok()?,
                "name": row.select(&title).next().map(clean).unwrap_or_default(),
                "image": row.select(&capsule).next().and_then(|element| element.value().attr("src")).unwrap_or(""),
                "platforms": platforms,
                "released": row.select(&released).next().map(clean).unwrap_or_default(),
                "review": opinion,
                "price": { "cents": cents, "discount": percent, "original": original_text, "final": final_text },
                "prepurchase": row.select(&prepurchase).next().map(clean).unwrap_or_default(),
                "tags": tag_ids,
            }))
        })
        .collect()
}

pub fn suggestions(html: &str) -> Vec<Value> {
    let document = Html::parse_fragment(html);
    let rows = selector("a.match");
    let name = selector(".match_name");
    let image = selector(".match_img img");
    let price = selector(".match_price");
    document
        .select(&rows)
        .filter_map(|row| {
            let id = number(row.value().attr("data-ds-appid"))?;
            Some(json!({
                "id": id,
                "name": row.select(&name).next().map(clean).unwrap_or_default(),
                "image": row.select(&image).next().and_then(|element| element.value().attr("src")).unwrap_or(""),
                "price": row.select(&price).next().map(clean).unwrap_or_default(),
            }))
        })
        .collect()
}

fn balanced(text: &str, open: char, close: char) -> Option<&str> {
    let start = text.find(open)?;
    let mut depth = 0usize;
    let mut quoted = false;
    let mut escaped = false;
    for (offset, character) in text[start..].char_indices() {
        if quoted {
            if escaped {
                escaped = false;
            } else if character == '\\' {
                escaped = true;
            } else if character == '"' {
                quoted = false;
            }
            continue;
        }
        if character == '"' {
            quoted = true;
        } else if character == open {
            depth += 1;
        } else if character == close {
            depth -= 1;
            if depth == 0 {
                return Some(&text[start..start + offset + character.len_utf8()]);
            }
        }
    }
    None
}

fn array_after(html: &str, marker: &str) -> Option<Value> {
    let at = html.find(marker)? + marker.len();
    serde_json::from_str(balanced(&html[at..], '[', ']')?).ok()
}

fn counts(pairs: Option<Value>) -> Value {
    let mut map = Map::new();
    for pair in pairs.and_then(|value| value.as_array().cloned()).unwrap_or_default() {
        let key = pair.get(0).map(|key| key.to_string().trim_matches('"').to_string());
        let count = pair.get(1).and_then(|count| count.as_str().map(|text| text.replace(',', "")).and_then(|text| text.parse::<i64>().ok()).or_else(|| count.as_i64()));
        if let (Some(key), Some(count)) = (key, count) {
            map.insert(key, json!(count));
        }
    }
    Value::Object(map)
}

fn toggle(value: &str) -> &str {
    if value == "__toggle" {
        "1"
    } else {
        value
    }
}

fn row_parts<'a>(row: ElementRef<'a>) -> Option<(&'a str, &'a str, &'a str)> {
    let attributes = row.value();
    Some((attributes.attr("data-param")?, attributes.attr("data-value")?, attributes.attr("data-loc")?))
}

pub fn filters(html: &str) -> Value {
    let document = Html::parse_document(html);
    let blocks = selector("[data-collapse-name]");
    let header = selector(".block_header div");
    let rows = selector(".tab_filter_control_row");
    let mut groups: Vec<Value> = Vec::new();
    let mut known: Vec<(String, String)> = Vec::new();
    for block in document.select(&blocks) {
        let id = block.value().attr("data-collapse-name").unwrap_or("").to_string();
        let title = block.select(&header).next().map(clean).unwrap_or_default();
        let mut options: Vec<Value> = Vec::new();
        let mut param = String::new();
        for row in block.select(&rows) {
            let Some((name, value, label)) = row_parts(row) else { continue };
            if name == "untags" {
                continue;
            }
            if param.is_empty() {
                param = name.to_string();
            }
            known.push((name.to_string(), value.to_string()));
            options.push(json!({ "param": name, "value": toggle(value), "label": decode(label) }));
        }
        if let Some(stops) = array_after(&block.html(), "rgPriceStopData = ") {
            groups.push(json!({ "id": id, "title": title, "type": "range", "param": "maxprice", "stops": stops }));
            if !options.is_empty() {
                groups.push(json!({ "id": "toggles", "title": "", "type": "checks", "param": param, "options": options }));
            }
        } else if !options.is_empty() {
            groups.push(json!({ "id": id, "title": title, "type": "checks", "param": param, "options": options }));
        }
    }
    let mut extra: Vec<Value> = Vec::new();
    for row in document.select(&rows) {
        let Some((name, value, label)) = row_parts(row) else { continue };
        if name == "untags" || known.iter().any(|(param, item)| param == name && item == value) {
            continue;
        }
        known.push((name.to_string(), value.to_string()));
        extra.push(json!({ "param": name, "value": toggle(value), "label": decode(label) }));
    }
    if !extra.is_empty() {
        groups.push(json!({ "id": "others", "title": "", "type": "checks", "param": "", "options": extra }));
    }
    json!({
        "groups": groups,
        "counts": {
            "tags": counts(array_after(html, "PopulateTagFacetData(")),
            "deck_compatibility": counts(array_after(html, "jsonCompatData = ")),
        },
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    const ROW: &str = r#"<a href="https://store.steampowered.com/app/1/X/" data-ds-appid="1" data-ds-itemkey="App_1" data-ds-tagids="[9,19]" class="search_result_row">
        <div class="search_capsule"><img src="https://x/c.jpg"></div>
        <div class="responsive_search_name_combined"><div class="search_name"><span class="title">Stranded &amp; Naked</span></div>
        <div class="search_platforms"><span class="platform_img win"></span><span class="platform_img mac"></span></div>
        <div class="search_released"> Dec 3, 2026 </div>
        <div class="search_reviewscore"><span class="search_review_summary positive" data-tooltip-html="Very Positive&lt;br&gt;86% of the 2,089 user reviews for this game are positive.&lt;br&gt;&lt;br&gt;Calculated."></span></div>
        <div class="search_price_discount_combined" data-price-final="5399"><div class="prepurchase_tag">Pre-Purchase</div><div class="discount_block" data-discount="10"><div class="discount_original_price">$59.99</div><div class="discount_final_price">$53.99</div></div></div></div></a>
        <a data-ds-appid="2" data-ds-itemkey="App_2" class="search_result_row"><div class="search_price"> Free </div><span class="title">B</span></a>"#;

    #[test]
    fn a_row_gives_its_fields() {
        let items = results(ROW);
        assert_eq!(items.len(), 2);
        let first = &items[0];
        assert_eq!(first["id"], 1);
        assert_eq!(first["name"], "Stranded & Naked");
        assert_eq!(first["platforms"], json!(["win", "mac"]));
        assert_eq!(first["released"], "Dec 3, 2026");
        assert_eq!(first["review"]["label"], "Very Positive");
        assert_eq!(first["review"]["tone"], "positive");
        assert_eq!(first["review"]["summary"], "86% of the 2,089 user reviews for this game are positive.");
        assert_eq!(first["price"]["cents"], 5399);
        assert_eq!(first["price"]["discount"], 10);
        assert_eq!(first["price"]["final"], "$53.99");
        assert_eq!(first["prepurchase"], "Pre-Purchase");
        assert_eq!(first["tags"], json!([9, 19]));
        assert_eq!(items[1]["price"]["final"], "Free");
    }

    #[test]
    fn filters_and_counts_are_read_from_the_page() {
        let page = r#"<div class="block" data-collapse-name="tags"><div class="block_header"><div>Narrow by tag</div></div>
            <div class="tab_filter_control_row" data-param="tags" data-value="492" data-loc="Indie"></div>
            <div class="tab_filter_control_row" data-param="untags" data-value="492" data-loc="Indie"></div></div>
            <div class="block" data-collapse-name="price"><div class="block_header"><div>Narrow by Price</div></div>
            <script>var rgPriceStopData = [{"price":"free","label":"Free"},{"price":5,"label":"Under $5.00"},{"price":null,"label":"Any Price"}];</script>
            <div class="tab_filter_control_row" data-param="specials" data-value="__toggle" data-loc="Special Offers"></div></div>
            <script>PopulateTagFacetData( [[4182,"2,454"],[492,"2321"]], 1 ); jsonCompatData = [[0,"3481"],[2,"278"]];</script>"#;
        let value = filters(page);
        assert_eq!(value["groups"][0]["options"].as_array().map(Vec::len), Some(1));
        assert_eq!(value["groups"][1]["type"], "range");
        assert_eq!(value["groups"][1]["stops"][1]["price"], 5);
        assert_eq!(value["groups"][2]["options"][0]["param"], "specials");
        assert_eq!(value["groups"][2]["options"][0]["value"], "1");
        assert_eq!(value["counts"]["tags"]["492"], 2321);
        assert_eq!(value["counts"]["tags"]["4182"], 2454);
        assert_eq!(value["counts"]["deck_compatibility"]["2"], 278);
    }

    #[test]
    fn suggestions_are_read() {
        let html = r#"<a class="match" data-ds-appid="620"><div class="match_name">Portal 2</div><div class="match_img"><img src="https://x/p.jpg"></div><div class="match_price">$9.99</div></a>"#;
        let items = suggestions(html);
        assert_eq!(items[0]["id"], 620);
        assert_eq!(items[0]["price"], "$9.99");
    }
}
