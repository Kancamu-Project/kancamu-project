# Hubmu

Hubmu is the program of Kancamu that installs, updates, and runs its tools from a terminal (the command is `mu`), and keeps the tools that the web apps use (steamu tools, muai tools) running in the background. A Rust program of its own (`hubmu.exe`; after `setup` its copy is `mu.exe`). Without `setup` it is not kept on the computer: the command downloads it, runs it, and removes it.

## Run it (one command)

Open PowerShell and paste the command, with what you want Hubmu to do after it:

```powershell
& ([scriptblock]::Create((irm https://kancamu.site/tools/hubmu/run.ps1))) list
& ([scriptblock]::Create((irm https://kancamu.site/tools/hubmu/run.ps1))) install wordcraft
```

Without anything after it, `irm https://kancamu.site/tools/hubmu/run.ps1 | iex` checks whether Hubmu is already kept on the computer: if it is not, it downloads Hubmu as below and does `setup` (see below); if it is, it compares the SHA-256 of the kept program with the one of `latest.txt`, downloads and replaces it only when they differ (so the same command also updates), and starts it when it is not running. With words after it, it uses the kept Hubmu when there is one, without looking for an update; for the help, put `help` after the command. Every time, the script reads `latest.txt` from kancamu.site, downloads `mu.exe` into a new folder of the temporary folder of your system, checks that its SHA-256 is the one of `latest.txt` (it stops and runs nothing if it is not), runs it with your words, and deletes the folder when Hubmu ends. It changes nothing else (no PATH, no setting), and it is short, made to be read (`irm <address>` without `| iex` shows it).

What Hubmu keeps is only what it installed: the folder `kancamu\hubmu` of your home folder (`C:\Users\<you>\kancamu\hubmu`) has `state.json` (what is installed), `tools.json`, `downloads/`, and `apps/<id>/<version>/`. If you set `HUBMU_HOME` first (`$env:HUBMU_HOME = "D:\tools\mu"`), that folder is used instead. To remove everything, delete that folder.

## Keep it running (one command)

```powershell
irm https://kancamu.site/tools/hubmu/run.ps1 | iex
```

`setup` copies Hubmu to `C:\Users\<you>\kancamu\hubmu\bin\mu.exe`, adds one entry that starts it with the system (the key Run of your user in the registry, no administrator), adds that folder to the PATH of your user (so that a new terminal understands `mu status`), and starts it now, with no window. Hubmu listens on `127.0.0.1:8192` only (the next ports, up to 8199, when that one is taken), answers only a page of kancamu.site (more with `--origin`) and only when the Host is this computer, and has no secret.

The web apps of Kancamu use the tools through it: `/<tool>/...` (for example `/steamu/search`). The first request that needs a tool installs it (a tool that has a `service` in `tools.json`), Hubmu starts it on a port that it chooses and passes the request, and stops it after ten minutes without a request. `GET /ping` lists the tools and whether each is installed and running, `GET /<tool>/ping` does not install anything, `POST /install/<tool>` installs any tool of the list on purpose, and `POST /run/<app>` starts an app that is installed (the native apps; the download button of the main website uses these two, and shows the command only when Hubmu does not answer). `mu setup --remove` stops Hubmu, removes the entry, and deletes the copy; `mu stop`, `mu start`, and `mu status` do what they say. A new version of Hubmu is the same command again.

## Commands

| Command | What it does |
| --- | --- |
| `mu` | The help, and how many tools are installed |
| `mu list` | The tools, and the version that is installed of each |
| `mu outdated` | The installed tools that have a newer version |
| `mu info <tool>` | What a tool is, where it comes from, what is installed, the latest version |
| `mu install <tool>...` | Downloads, checks the SHA-256, and installs (`--force` installs again) |
| `mu update [tool]...` | Updates the named tools, or all the installed ones |
| `mu remove <tool>...` | Removes tools |
| `mu web [app]` | Opens the website of Kancamu, or one of its apps, in the browser |
| `mu run <tool> [args]` | Runs a tool, and installs it first when it is not installed; `mu <tool>` does the same |
| `mu setup` | Keeps Hubmu on the computer, starts it with the system, and runs it in the background (`--remove` undoes it) |
| `mu start`, `mu stop`, `mu status` | Start it, stop it, or show whether it runs, on which port, and its tools |
| `mu doctor` | Checks the folder and the connections |
| `mu version` | The version of Hubmu |

The exit code is 0 when it worked, 1 when something failed, and 2 for a command that Hubmu does not know.

## What it installs

The tools are in `tools.json` (read from kancamu.site at every command, and kept in the folder of Hubmu for when there is no network). Each has an `id`, a `name`, and one source:

- `github`: the repository of its releases (the native ArtCraft apps). Hubmu takes the newest release that is not a draft, picks the build for this computer (the portable zip when there is one, because it needs no administrator, else the MSI), and needs the SHA-256 that the release publishes (the digest of GitHub or `SHA256SUMS.txt`).
- `latest`: the path, on the site, of a `latest.txt` (steamu tools and muai tools). Its lines are `version <number>` and `<system> <sha256> <address>`; the address must belong to the site.

The field that tells what a tool is: `service` (the tool is a program that web apps use through Hubmu: `portArgument` and `originArgument` are the options that give it a port and an allowed origin, and `arguments` more options). A tool with a `latest` is a program that Hubmu keeps and runs; a tool with a `github` is a native app (a portable zip, or an MSI).

The files of a tool are in `C:\Users\<you>\kancamu\hubmu\apps\<id>\<version>\`, and what is installed is in `state.json`. A file is installed only after its SHA-256 is the one that was published, and only when its address belongs to the repository of the tool or to the site.

## Build it yourself

You need [Rust](https://rustup.rs). From this folder:

```powershell
cargo test
cargo build --release
```

## For the maker: a new version

`node tools/scripts/prepare.mjs --only=hubmu` tests and builds it, puts it in `bin/hubmu-windows-x64.exe`, and writes `latest.txt` (the version, the SHA-256, and a fingerprint of the source, so a program that did not change is not built again). A new version is made by raising `version` in `Cargo.toml`; then it is committed with the rest. `tools/hubmu/run.ps1` reads that `latest.txt`.

To try it without the real site: serve a folder with the same paths (`tools/hubmu/tools.json`, the `latest.txt` of each tool) and set `HUBMU_SITE` to its address and `HUBMU_HOME` to a folder to throw away.
