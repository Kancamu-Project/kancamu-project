# whatsmu tools

A small program for your PC that links **Whatsmu** (`https://kancamu.site/whatsmu/`) to your WhatsApp account, so you can read and send messages in a browser tab.

A web page cannot be a WhatsApp device, so Whatsmu asks this program. It is built on [whatsapp-rust](https://github.com/oxidezap/whatsapp-rust) (MIT), listens on `127.0.0.1` only (this PC, never the network), and talks to WhatsApp and to nothing else.

> **Unofficial.** This is not a product of WhatsApp or Meta. Using an unofficial client can break the Terms of Service of WhatsApp, and the account can be blocked. Try it with a spare number first.

## Use it

You do not run it yourself: **Toolsmu** (`toolsmu/tools/`) installs it the first time Whatsmu needs it, starts it in the background, and stops it when it is idle. Install Toolsmu once (Windows, macOS, or Linux); it then starts with the system and runs in the background:

```powershell
irm https://kancamu.site/toolsmu/run.ps1 | iex
```

```sh
curl -fsSL https://kancamu.site/toolsmu/run.sh | sh
```

Whatsmu talks to Toolsmu on `127.0.0.1:8192` (the route `/whatsmu/...`), and Toolsmu passes the request to this program on a port that it chooses. Toolsmu downloads the program from kancamu.site (the folder `bin/` of this one), checks the SHA-256 of `latest.txt`, and keeps it in `kancamu/toolsmu` of your home folder.

The first time, Whatsmu shows a QR code: on your phone open WhatsApp, tap **Settings**, then **Linked devices**, then **Link a device**, and scan it (or link with the phone number and type the code). The first sync brings your recent chats.

## Build it yourself

You need [Rust](https://rustup.rs) 1.95 or newer. From this folder:

```powershell
cargo build --release
.\target\release\whatsmu.exe
```

Options:

| Option | What it does |
| --- | --- |
| `--port <number>` | The port (default `47618`; Toolsmu always gives it one that is free; the variable `WHATSMU_PORT` does the same). |
| `--origin <address>` | Another web page that may use it, for example `--origin http://127.0.0.1:5173` to try Whatsmu on your own computer (the variable `WHATSMU_ORIGINS`, with addresses separated by commas, does the same). `https://kancamu.site` is always in the list. |

## For the maker: a new version

`node scripts/prepare.mjs --only=whatsmu` tests the program, builds it, copies it to `bin/whatsmu-windows-x64.exe`, and writes its SHA-256 and address in `latest.txt` (the program is kept when nothing in it changed since the version in `latest.txt`; `--force` builds it again). To make a new version, raise `version` in `Cargo.toml`.

## What it keeps

It writes only in `kancamu/whatsmu` of your home folder:

- `session.db`: the session of your linked device (the keys of the end-to-end encryption). Anyone who has this file can read your chats, so keep the folder private.
- `chats.json`: the chats and the last 300 messages of each chat that the program has seen, so the list is not empty when it starts again.

A **Log out** in Whatsmu logs the device out of WhatsApp, deletes both files, and stops the program. It keeps no account on a server, no cookie, and no record of what you do.

## What keeps it safe

- It listens on `127.0.0.1` only, and the `Host` of a request must be this PC (a defence against DNS rebinding).
- A web page can use it only from an allowed origin (`https://kancamu.site`, and what you add with `--origin`); a page from another site is refused.
- Every value from the page is checked: the address of a chat is letters, digits, and a few signs, a phone number is 7 to 15 digits, a text is at most 8000 characters, and a request is at most 64 KB.
- It sends WhatsApp only what you send, and it asks no other host.

## The operations

| Address | Answer |
| --- | --- |
| `GET /ping` | `{ name, version }` |
| `GET /state?since=<number>&wait=<ms>` | Waits (at most 25 seconds) until its counter is higher than `since`, then answers `{ seq, status, qr, code, error, me, chats: [{ jid, name, group, time, unread, pinned, last }] }`. `status` is `starting`, `connecting`, `pairing`, `syncing`, `connected`, `failed`, or `loggedout`; `qr` is an SVG image of the code to scan. |
| `GET /chat/<jid>` | `{ jid, name, group, unread, messages: [{ id, fromMe, sender, time, kind, text }] }`; `kind` is `text`, `image`, `video`, `audio`, `voice`, `document`, `sticker`, `contact`, `location`, `poll`, or `other`. |
| `POST /send` | `{ to, text }` sends a text. |
| `POST /read` | `{ jid }` marks the chat as read. |
| `POST /pair` | `{ phone }` asks for a code to type on the phone; answers `{ code }`. |
| `POST /logout` | Logs the device out and stops the program. |

## What it does not do yet

Photos, videos, voice messages, documents, and stickers are shown by their kind and caption, not downloaded. Calls, status, polls, reactions, edits, and deleted messages are not shown.
