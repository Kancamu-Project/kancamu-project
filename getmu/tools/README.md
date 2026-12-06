# getmu tools

A small program for your PC that downloads the files of **Getmu** (`https://kancamu.site/getmu/`): many parts of a file at once, pause and resume, a queue, a speed limit, and torrents.

A web page cannot write to your disk, so Getmu asks this program. It listens on `127.0.0.1` only (this PC, never the network) for the page, and it downloads from the internet for you.

## Use it

You do not run it yourself: **Toolsmu** (`toolsmu/tools/`) installs it the first time Getmu needs it, starts it in the background, and stops it when it is idle. Install Toolsmu once (Windows, macOS, or Linux); it then starts with the system and runs in the background:

```powershell
irm https://kancamu.site/toolsmu/run.ps1 | iex
```

```sh
curl -fsSL https://kancamu.site/toolsmu/run.sh | sh
```

Getmu talks to Toolsmu on `127.0.0.1:8192` (the route `/getmu/...`), and Toolsmu passes the request to this program on a port that it chooses. Toolsmu downloads the program from kancamu.site (the folder `bin/` of this one), checks the SHA-256 of `latest.txt`, and keeps it in `kancamu/toolsmu` of your home folder.

The **folder of the downloads** is chosen in Getmu (the button in the sidebar). The first time, it is your `Downloads` folder.

## Build it yourself

You need [Rust](https://rustup.rs). From this folder:

```powershell
cargo build --release
.\target\release\getmu.exe
```

Options:

| Option | What it does |
| --- | --- |
| `--port <number>` | The port (default `47618`; Toolsmu always gives it one that is free; the variable `GETMU_PORT` does the same). |
| `--origin <address>` | Another web page that may use it, for example `--origin http://127.0.0.1:5173` to try Getmu on your own computer (the variable `GETMU_ORIGINS`, with addresses separated by commas, does the same). `https://kancamu.site` is always in the list. |
| `--token <text>` | Your own token (at least 16 characters). Without it a random one is made at every start. |
| `--allow-private` | Lets it download from addresses of this computer and its network. **Only to test the program** (for example with a server on `127.0.0.1`). It says so when it starts. |

## For the maker: a new version

`node scripts/prepare.mjs --only=getmu` tests the program, builds it, copies it to `bin/getmu-windows-x64.exe`, and writes its SHA-256 and address in `latest.txt` (the program is kept when nothing in it changed since the version in `latest.txt`; `--force` builds it again). To make a new version, raise `version` in `Cargo.toml`.

## How it works

- **Parts.** It asks the server for the size and for ranges. A file of at least 2 MB on a server that gives ranges is cut in parts of at least 1 MB (at most 16, 4 by default), each part has its own connection, and all of them write to the right place of one file `name.part`. A server that does not give ranges gets one connection (and no resume).
- **Pause and resume.** The position of every part is kept, so resume goes on where it stopped (also after the program is started again: the queue is in `kancamu/getmu/queue.json`). If the server gave a validator (ETag or Last-Modified) it is sent with `If-Range`, and when the file changed the download starts again from the beginning.
- **Whole file.** The file is renamed from `name.part` to `name` only when it has the size that the server said. A file that exists is never replaced: a number is added (`name (1).ext`).
- **Retries.** A broken connection is tried again five times, a little later each time, before the download is marked as failed (and the button *Try again* goes on from the same place).
- **Speed.** The limit of speed is shared by all downloads. The number of downloads at the same time (3 by default), the connections for each file, and the limit are sent by Getmu from its settings.
- **Torrents.** A `.torrent` file (at most 4 MB) or a magnet link is run by [librqbit](https://github.com/ikatson/rqbit) (Apache-2.0). It starts only when the first torrent is added. See the next part.

## Torrents

- Getmu gives the program the **bytes** of a `.torrent` file (it never gives an address of one) or a **magnet link**. The program checks that it is a torrent file or a magnet link with a hash.
- The program listens on a port that the system chooses, so peers can connect while a torrent downloads. It does not open a port of your router (no UPnP) and it does not use the multicast of the local network.
- It does **not share a torrent after it is finished**, unless the setting *Keep sharing a torrent after it is downloaded* is on.
- **The people who share the same torrent can see your internet address.** Getmu says so before a torrent starts (the setting *Ask before a torrent starts*). Use a VPN if that matters to you. Download only what you have the right to download.
- The peers and the trackers of a torrent decide where the program connects: for them the guard of the addresses below does not apply, as in every BitTorrent client.
- A magnet link needs the information of the torrent from other peers: adding it can wait up to 25 seconds, and then it fails.
- The torrents that are kept (the session of the library) are in `kancamu/getmu/torrents`.

## What keeps it safe

- It listens on `127.0.0.1` only, and the `Host` of a request must be this PC (a defence against DNS rebinding).
- A web page can use it only from an allowed origin (`https://kancamu.site`, and what you add with `--origin`); a page from another site is refused.
- It writes files, so every request but `/ping` and `/pair` needs the token (`Authorization: Bearer <token>`). A page of an allowed origin gets the token by itself from `POST /pair`.
- **It downloads from the address that the page gives**, so: only `http://` and `https://` addresses, with no user name; every host is resolved by the program itself (also in a redirect, up to 5) and an address of this computer or of its network is refused (loopback, private, link-local, shared `100.64/10`, multicast, documentation, IPv6 unique-local and link-local, and an IPv4 address inside an IPv6 one). A page cannot reach a service of your computer or of your home network through it.
- The folder is chosen with a file explorer that shows only **names of folders** (never files). The root of a drive and your home folder are refused. The program tests that it can write in the folder you choose.
- A file name comes from the header `Content-Disposition` or from the address, and is cleaned: no path, no `<>:"/\|?*`, no control character, no reserved Windows name, at most 150 characters.
- A request is at most 6 MB (the size of a torrent file in base64), and a link at most 2048 characters. The list has at most 500 downloads.
- It keeps no account and no cookie, and sends no data about you anywhere but to the servers that you download from.

What it does **not** do: it is not a sandbox for a program that already runs on your PC with your rights, and it does not scan what it downloads.

## The operations

All are `POST` with a JSON body and the token, except the first two:

| Address | Body | Answer |
| --- | --- | --- |
| `GET /ping` | | `{ name, version, folder, authorized }` (no token needed) |
| `POST /pair` | | `{ token, folder }` for a page of an allowed origin |
| `POST /state` | `{ since?, wait? }` | `{ counter, folder, settings, items }`: it answers at once when `since` is lower than `counter`, and otherwise when something changes or after `wait` milliseconds (at most 30000) |
| `POST /add` | `{ url, name? }` | the new item (an `http(s)` address, or a magnet link: it waits up to 25 seconds for the information of the torrent) |
| `POST /add-file` | `{ file }` (a `.torrent` file in base64) | the new item |
| `POST /pause`, `/resume`, `/cancel`, `/remove` | `{ id }` | `{ ok }` (`cancel` deletes what is not whole; `remove` only takes a finished or failed item off the list) |
| `POST /settings` | `{ max_active?, connections?, limit_kb?, seed? }` | the settings (`max_active` 1 to 8, `connections` 1 to 16, `limit_kb` 0 to 1000000, `seed` true or false) |
| `POST /browse` | `{ path? }` | the names of the folders inside a folder, or the places to start from |
| `POST /folder` | `{ path }` | `{ ok, folder }` |
| `POST /open` | `{ id }` | `{ ok }`: shows the file (or the folder) in the file manager of the system |

An item is `{ id, kind ("http" or "torrent"), url, name, folder, state (queued, running, paused, done, failed), error, size, done, speed, ranges, connections, created, finished }` and, for a torrent, also `upload_speed` and `uploaded`. An error is `{ "error": "…" }` with its status (400, 401, 403, 404, 409, 413, 504 when a magnet link finds no information in time).

## What is not done

- A torrent: choosing the files inside it, a limit of the upload speed, and a queue (all torrents run at once).
- Downloading a video from a page of a site, and catching the downloads of the browser.
- A schedule.

## Tests

```powershell
cargo test
```

The tests start small servers on `127.0.0.1`, and a seeder and a downloader of a torrent in the same process.
