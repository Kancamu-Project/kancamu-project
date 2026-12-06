# itchmu tools

A small program for your PC that gives **Itchmu** (`https://kancamu.site/itchmu/`) the games of [itch.io](https://itch.io): the lists with their filters, the search by words, a game with its pictures and details, the way to play a game made for the browser, and the files of a game that you can download.

A web page cannot read itch.io by itself (the site does not allow it), so Itchmu asks this program. It listens on `127.0.0.1` only (this PC, never the network), answers only `GET`, and asks only itch.io.

## Use it

You do not run it yourself: **Toolsmu** (`toolsmu/tools/`) installs it the first time Itchmu needs it, starts it in the background, and stops it when it is idle. Install Toolsmu once (Windows, macOS, or Linux); it then starts with the system and runs in the background:

```powershell
irm https://kancamu.site/toolsmu/run.ps1 | iex
```

```sh
curl -fsSL https://kancamu.site/toolsmu/run.sh | sh
```

Itchmu talks to Toolsmu on `127.0.0.1:8192` (the route `/itchmu/...`), and Toolsmu passes the request to this program on a port that it chooses. Toolsmu downloads the program from kancamu.site (the folder `bin/` of this one), checks the SHA-256 of `latest.txt`, and keeps it in `kancamu/toolsmu` of your home folder.

## Build it yourself

You need [Rust](https://rustup.rs). From this folder:

```powershell
cargo build --release
.\target\release\itchmu.exe
```

Options:

| Option | What it does |
| --- | --- |
| `--port <number>` | The port (default `47617`; Toolsmu always gives it one that is free; the variable `ITCHMU_PORT` does the same). |
| `--origin <address>` | Another web page that may use it, for example `--origin http://127.0.0.1:5173` to try Itchmu on your own computer (the variable `ITCHMU_ORIGINS`, with addresses separated by commas, does the same). `https://kancamu.site` is always in the list. |

## For the maker: a new version

`node scripts/prepare.mjs --only=itchmu` tests the program, builds it, copies it to `bin/itchmu-windows-x64.exe`, and writes its SHA-256 and address in `latest.txt` (the program is kept when nothing in it changed since the version in `latest.txt`; `--force` builds it again). To make a new version, raise `version` in `Cargo.toml`.

## What keeps it safe

- It listens on `127.0.0.1` only, and the `Host` of a request must be this PC (a defence against DNS rebinding).
- A web page can use it only from an allowed origin (`https://kancamu.site`, and what you add with `--origin`); a page from another site is refused.
- It asks only `itch.io` and the pages of makers under it (`name.itch.io`), never an address that the page gives. A redirect is followed only when it stays on itch.io.
- The page chooses only values that the program checks: a name of a maker is lowercase letters, digits, and `-`; a name of a game also allows `_`; a filter is a name of letters, digits, and `-` (at most 8 filters); a page is a number up to 500; a word is at most 100 characters without control characters; the id of a file is a number.
- Every text of itch.io that is HTML (the description of a game) becomes plain text. The page never shows HTML of another maker.
- It keeps the answers in memory for a short time (a minute for a list, five minutes for a game), and does not ask itch.io more than 150 times in five minutes: after that it answers `429`.
- It sends itch.io nothing but what you looked for. It keeps no account, no cookie of yours, and no record of what you look for, and it writes no file.
- A download is the short address that itch.io gives for a file when you press the button; your browser downloads it from itch.io itself.
- It never tries to pass the check that itch.io sometimes asks for. When itch.io asks for it (a list with many filters), the program answers `503` with a plain sentence, and Itchmu shows it. Use fewer filters, or open the page on itch.io.

## The operations

All are `GET`.

| Address | Parameters | Answer |
| --- | --- | --- |
| `/ping` | | `{ name, version }` |
| `/browse` | `path` (the filters of itch.io joined with `/`, for example `top-rated/free/html5`), `term` (a search by words: it does not use `path`), `page` (from 1) | `{ page, more, items: [{ id, title, author, slug, url, text, maker, genre, platforms: [{ icon, title }], cover, price, original, sale }] }` |
| `/game/<author>/<slug>` | | `{ title, text, cover, description, info: [{ name, value }], tags: [{ slug, label }], rating: { value, count }, screenshots, buy: { label, note }, embed: { upload, width, height } or null }` (`embed` is there for a game made for the browser) |
| `/uploads/<author>/<slug>` | | `{ uploads: [{ id, name, size, platforms, date }] }`, or `402` when the game must be bought or claimed on itch.io first |
| `/file/<author>/<slug>/<id>` | | `{ url }`: the address from which the browser downloads the file |

A game made for the browser is shown through `https://itch.io/embed-upload/<upload>`, the embed that itch.io itself offers to other pages; the address of the files of the game does not work on another site (itch.io refuses it).

## What is not done

- A game that must be bought or claimed (it is not downloaded here).
- Sign in, the library, collections, comments, game jams, and the devlogs.
- A search by words with filters (itch.io does not give them together).
