# steamu-api

A small program for your PC that gives **Steamu** (`https://kancamu.site/steamu/`) the data of the Steam store: the search with its filters, a game with its trailers, screenshots, and reviews.

A web page cannot read the Steam store by itself (the store does not allow it), so Steamu asks this program. It listens on `127.0.0.1` only (this PC, never the network), answers only `GET`, and asks only the hosts of Steam.

## Run it (one command)

Open a terminal (in any folder) and paste the command; **it downloads the program and runs it right away**. Steamu looks for the program by itself (every few seconds, on `127.0.0.1:47616`) and connects: you copy no address and no token.

```powershell
irm https://kancamu.site/assets/tools/steamu-api/install.ps1 | iex
```

on Windows (PowerShell). The program lives in `C:\Users\<you>\kancamu\steamu`. Every time, the script first reads `latest.txt` from kancamu.site (the version, and the SHA-256 and address of the program) and then looks in that folder:

- the program is there and its SHA-256 is the one of `latest.txt`: it is **run at once**, nothing is downloaded;
- the program is not there, or its SHA-256 is another one (a new version, or the file was changed): the script downloads it (from kancamu.site, the folder `bin/` of this one), checks that it has the SHA-256 of `latest.txt` (it stops if it has not), keeps it, and **writes the new SHA-256** in `steamu-api.json` beside it (`{ "version", "sha256", "installed" }`);
- kancamu.site cannot be reached: the program that is there is run, but only if it still has the SHA-256 that `steamu-api.json` says;
- the program is already running: the script says so and stops.

The script changes nothing but that folder (no setting, no registry, no PATH). To remove the program, delete the folder `kancamu\steamu`. If you do not want to run a script from the internet, read it first (`irm <address>` without `| iex` shows it), or build the program yourself:

## Build it yourself

You need [Rust](https://rustup.rs). From this folder:

```powershell
cargo build --release
.\target\release\steamu-api.exe
```

Options:

| Option | What it does |
| --- | --- |
| `--port <number>` | The port (default `47616`, the one Steamu looks at; the variable `STEAMU_PORT` does the same). |
| `--origin <address>` | Another web page that may use it, for example `--origin http://127.0.0.1:5173` to try Steamu on your own computer (the variable `STEAMU_ORIGINS`, with addresses separated by commas, does the same). `https://kancamu.site` is always in the list. |

## For the maker: a new version

`node assets/tools/prepare.mjs --only=steamu` tests the program, builds it, copies it to `bin/steamu-api-windows-x64.exe`, and writes its SHA-256 and address in `latest.txt` (the program is kept when nothing in it changed since the version in `latest.txt`; `--force` builds it again). To make a new version, raise `version` in `Cargo.toml`.

## What keeps it safe

- It listens on `127.0.0.1` only, and the `Host` of a request must be this PC (a defence against DNS rebinding).
- A web page can use it only from an allowed origin (`https://kancamu.site`, and what you add with `--origin`); a page from another site is refused, and answers carry the header that lets a page on the internet ask this PC.
- It asks only `store.steampowered.com` and `api.steampowered.com`, never an address that the page gives. The page chooses only the values of parameters that the program knows (a list), and every value is checked: the country is two letters, the language is one that Steam has, an id is a number, a text is at most 200 characters without control characters.
- Every text of Steam that is HTML (the description of a game, the requirements, the languages) is turned into plain text; a review loses its BBCode. The page never shows HTML of another maker.
- It keeps the answers in memory for a short time (a minute for a search, five minutes for a game, ten for the filters), and does not ask Steam for more than 240 requests in five minutes (the store allows 300): after that it answers `429`.
- It sends Steam nothing but what you searched for. It keeps no account, no cookie, no key, and no record of what you search, and it writes no file.

## The operations

All are `GET`. The parameters `cc` (the country of the prices, two letters, default `us`) and `l` (the language of Steam, default `english`) go with every one.

| Address | Parameters | Answer |
| --- | --- | --- |
| `/ping` | | `{ name, version }` |
| `/search` | `term`, `sort_by`, `filter`, `tags`, `untags`, `category1`, `category2`, `category3`, `supportedlang`, `os`, `maxprice`, `specials`, `hidef2p`, `deck_compatibility`, `controllersupport`, `accessibility`, `vrsupport`, `start`, `count` (at most 100) | `{ total, start, items: [{ kind, id, name, image, platforms, released, review: { tone, label, summary }, price: { cents, discount, original, final }, prepurchase, tags }] }` |
| `/filters` | the same as `/search`, without `start` and `count` | `{ groups: [{ id, title, type: "range" or "checks", param, options: [{ param, value, label }], stops }], counts: { tags, deck_compatibility } }` (the groups, with the counts for that search) |
| `/suggest` | `term` | `[{ id, name, image, price }]` |
| `/app/<id>` | | the game: `name`, `short_description`, `about`, `description`, `languages`, `requirements`, `screenshots`, `trailers` (short videos), `tags` (ids), `genres`, `categories`, `developers`, `publishers`, `release_date`, `price_overview`, `metacritic`, `recommendations`, `achievements`, `reviews` (the summary), and more |
| `/reviews/<id>` | `filter` (`all`, `recent`, `updated`), `review_type` (`all`, `positive`, `negative`), `language`, `num_per_page` (at most 20), `cursor` | `{ summary, reviews: [{ id, text, up, minutes, created, helpful, funny, early, free, language }], cursor }` |

An error is `{ "error": "…" }` with its status (400, 403, 404, 405, 429, 502).

The data comes from the pages and the internal API of the store (`/search/results`, `/search/`, `/search/suggest`, `/api/appdetails`, `/ajaxappreviews/<id>`, and `IStoreBrowseService/GetItems`), documented in https://github.com/Revadike/InternalSteamWebAPI/wiki.

## Tests

```powershell
cargo test
```
