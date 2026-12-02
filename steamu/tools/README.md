# steamu tools

A small program for your PC that gives **Steamu** (`https://kancamu.site/steamu/`) the data of the Steam store: the search with its filters, a game with its trailers, screenshots, and reviews.

A web page cannot read the Steam store by itself (the store does not allow it), so Steamu asks this program. It listens on `127.0.0.1` only (this PC, never the network), answers only `GET`, and asks only the hosts of Steam.

## Run it (one command)

Open a terminal (in any folder) and paste the command; **it downloads the program, runs it right away, and removes it when you stop it**: nothing stays on your computer. Steamu looks for the program by itself (every few seconds, on `127.0.0.1:47616`) and connects: you copy no address and no token.

```powershell
irm https://kancamu.site/steamu/run.ps1 | iex
```

on Windows (PowerShell). Every time, the script:

- stops at once if steamu tools is already running (Steamu connects to it by itself);
- reads `latest.txt` from kancamu.site (the version, and the SHA-256 and address of the program);
- downloads the program (from kancamu.site, the folder `bin/` of this one) into a new folder of the temporary folder of your system (`steamu-<random>`, never in your own folders), checks that it has the SHA-256 of `latest.txt` (it stops and runs nothing if it has not), and runs it;
- deletes that folder when the program stops (Ctrl+C, or when it ends). A folder that a closed terminal left is deleted by the next run.

It changes nothing else: no setting, no registry, no PATH, and no file in your own folders. Nothing is kept between two runs, so there is nothing to update or to remove. If you do not want to run a script from the internet, read it first (`irm <address>` without `| iex` shows it), or build the program yourself:

## Build it yourself

You need [Rust](https://rustup.rs). From this folder:

```powershell
cargo build --release
.\target\release\steamu.exe
```

Options:

| Option | What it does |
| --- | --- |
| `--port <number>` | The port (default `47616`, the one Steamu looks at; the variable `STEAMU_PORT` does the same). |
| `--origin <address>` | Another web page that may use it, for example `--origin http://127.0.0.1:5173` to try Steamu on your own computer (the variable `STEAMU_ORIGINS`, with addresses separated by commas, does the same). `https://kancamu.site` is always in the list. |

## For the maker: a new version

`node tools/scripts/prepare.mjs --only=steamu` tests the program, builds it, copies it to `bin/steamu-windows-x64.exe`, and writes its SHA-256 and address in `latest.txt` (the program is kept when nothing in it changed since the version in `latest.txt`; `--force` builds it again). To make a new version, raise `version` in `Cargo.toml`.

## What keeps it safe

- It listens on `127.0.0.1` only, and the `Host` of a request must be this PC (a defence against DNS rebinding).
- A web page can use it only from an allowed origin (`https://kancamu.site`, and what you add with `--origin`); a page from another site is refused, and answers carry the header that lets a page on the internet ask this PC.
- It asks only `store.steampowered.com` and `api.steampowered.com`, never an address that the page gives. The page chooses only the values of parameters that the program knows (a list), and every value is checked: the country is two letters, the language is one that Steam has, an id is a number, a text is at most 200 characters without control characters.
- Every text of Steam that is HTML (the description of a game, the requirements, the languages) is turned into plain text; a review loses its BBCode. The page never shows HTML of another maker.
- It keeps the answers in memory for a short time (a minute for a search, five minutes for a game, ten for the filters), and does not ask Steam for more than 240 requests in five minutes (the store allows 300): after that it answers `429`.
- It sends Steam nothing but what you searched for. It keeps no account, no cookie, no key, and no record of what you search, and it writes no file (the script only keeps the program in a temporary folder while it runs).

## The operations

All are `GET`. The parameters `cc` (the country of the prices, two letters, default `us`) and `l` (the language of Steam, default `english`) go with every one.

| Address | Parameters | Answer |
| --- | --- | --- |
| `/ping` | | `{ name, version }` |
| `/search` | `term`, `sort_by`, `filter`, `tags`, `untags`, `category1`, `category2`, `category3`, `supportedlang`, `os`, `maxprice`, `specials`, `hidef2p`, `deck_compatibility`, `controllersupport`, `accessibility`, `vrsupport`, `start`, `count` (at most 100) | `{ total, start, items: [{ kind, id, name, image, platforms, released, review: { tone, label, summary }, price: { cents, discount, original, final }, prepurchase, tags }] }` |
| `/filters` | the same as `/search`, without `start` and `count` | `{ groups: [{ id, title, type: "range" or "checks", param, options: [{ param, value, label }], stops }] (the price group is a range with stops, and its options are the two switches of the store: discounts and events, and hide free to play), counts: { tags, deck_compatibility } }` (the groups, with the counts for that search) |
| `/suggest` | `term` | `[{ id, name, image, price }]` |
| `/app/<id>` | | the game: `name`, `short_description`, `about`, `description`, `languages`, `requirements`, `screenshots`, `trailers` (short videos), `tags` (ids), `genres`, `categories`, `developers`, `publishers`, `release_date`, `price_overview`, `metacritic`, `recommendations`, `achievements`, `reviews` (the summary), and more |
| `/reviews/<id>` | `filter` (`all`, `recent`, `updated`), `review_type` (`all`, `positive`, `negative`), `language`, `num_per_page` (at most 20), `cursor` | `{ summary, reviews: [{ id, text, up, minutes, created, helpful, funny, early, free, language }], cursor }` |

An error is `{ "error": "…" }` with its status (400, 403, 404, 405, 429, 502).

The data comes from the pages and the internal API of the store (`/search/results`, `/search/`, `/search/suggest`, `/api/appdetails`, `/ajaxappreviews/<id>`, and `IStoreBrowseService/GetItems`), documented in https://github.com/Revadike/InternalSteamWebAPI/wiki.

## Tests

```powershell
cargo test
```
