# Toolsmu

Toolsmu is the program of Kancamu that installs, updates, and runs its tools from a terminal (the command is `mu`), and keeps the tools that the web apps use (steamu tools, muai tools) running in the background. It is a Rust program of its own, for Windows, macOS, and Linux (x64 and ARM). Its file is `toolsmu` (`toolsmu.exe` on Windows); after `setup` its copy is `mu` (`mu.exe`). Without `setup` it is not kept on the computer: the command downloads it, runs it, and removes it.

## Install it (one command)

Windows, in PowerShell:

```powershell
irm https://kancamu.site/toolsmu/run.ps1 | iex
```

macOS and Linux, in a terminal:

```sh
curl -fsSL https://kancamu.site/toolsmu/run.sh | sh
```

The same command installs it, updates it, and starts it. It checks whether Toolsmu is already kept on the computer: if it is not, it downloads it, checks its SHA-256 against `latest.txt`, and does `setup`; if it is, it compares the SHA-256 of the kept program with the one of `latest.txt`, replaces it only when they differ, and starts it when it is not running (when the site cannot be read it only starts the kept one). Then type `mu` in a terminal.

To tell Toolsmu what to do, put the words after the command:

```powershell
& ([scriptblock]::Create((irm https://kancamu.site/toolsmu/run.ps1))) install wordcraft
```

```sh
curl -fsSL https://kancamu.site/toolsmu/run.sh | sh -s -- install wordcraft
```

With words after it, the script uses the kept Toolsmu when there is one, without looking for an update; for the help, put `help` after the command. Both scripts are short and made to be read (`irm <address>` or `curl -fsSL <address>` without the pipe shows them). They download the program into a new folder of the temporary folder of your system, check its SHA-256, run it, and delete the folder.

What Toolsmu keeps is only what it installed: the folder `kancamu/toolsmu` of your home folder (`C:\Users\<you>\kancamu\toolsmu` on Windows) has `state.json` (what is installed), `tools.json`, `downloads/`, `bin/` (the copy `mu`), and `apps/<id>/<version>/`. If you set `TOOLSMU_HOME` first, that folder is used instead. To remove everything, run `mu setup --remove` and delete that folder.

## What `setup` does

`setup` copies Toolsmu to `kancamu/toolsmu/bin/mu` (`mu.exe`), makes it start with the system, puts `mu` in the PATH, and starts it now, with no window. Nothing needs an administrator, and each system uses what it has:

| | Starts with the system | `mu` in the PATH |
| --- | --- | --- |
| Windows | the key Run of your user in the registry | the folder `bin` is added to the PATH of your user |
| macOS | a launch agent, `~/Library/LaunchAgents/site.kancamu.toolsmu.plist` | a link `~/.local/bin/mu` |
| Linux | a unit of systemd for your user, `~/.config/systemd/user/toolsmu.service`, or `~/.config/autostart/toolsmu.desktop` when there is no systemd | a link `~/.local/bin/mu` |

When `~/.local/bin` is not in your PATH, `setup` says so, and you add it in the profile of your shell. `mu setup --remove` stops Toolsmu, removes the entry and the PATH, and deletes the copy.

Toolsmu listens on `127.0.0.1:8192` only (the next ports, up to 8199, when that one is taken), answers only a page of kancamu.site (more with `--origin`) and only when the Host is this computer, and has no secret.

The web apps of Kancamu use the tools through it: `/<tool>/...` (for example `/steamu/search`). The first request that needs a tool installs it (a tool that has a `service` in `tools.json`), Toolsmu starts it on a port that it chooses and passes the request, and stops it after ten minutes without a request. `GET /ping` lists the tools and the apps and whether each is installed and running, and the installs that are running now or ended in the last minute (`installs`: id, name, stage, bytes done, total, and error, so a page can draw a progress bar), `GET /<tool>/ping` does not install anything, `POST /install/<tool>` installs any tool of the list on purpose, and `POST /run/<app>` starts an app that is installed (the native apps; the download button of the main website uses these two, and shows the command only when Toolsmu does not answer).

## Commands

| Command | What it does |
| --- | --- |
| `mu` | The help |
| `mu list` | The tools, and the version that is installed of each |
| `mu outdated` | The installed tools that have a newer version |
| `mu info <tool>` | What a tool is, where it comes from, what is installed, the latest version |
| `mu install <tool>...` | Downloads, checks the SHA-256, and installs (`--force` installs again) |
| `mu update [tool]...` | Updates the named tools, or all the installed ones |
| `mu remove <tool>...` | Removes tools |
| `mu web [app]` | Opens the website of Kancamu, or one of its apps, in the browser |
| `mu run <tool> [args]` | Runs a tool, and installs it first when it is not installed; `mu <tool>` does the same |
| `mu setup` | Keeps Toolsmu on the computer, starts it with the system, and runs it in the background (`--remove` undoes it) |
| `mu start`, `mu stop`, `mu restart`, `mu status` | Start it, stop it, stop it and start it again (to read a new list of tools at once), or show whether it runs, on which port, and its tools |
| `mu doctor` | Checks the folder and the connections |
| `mu version` | The version of Toolsmu |

The exit code is 0 when it worked, 1 when something failed, and 2 for a command that Toolsmu does not know.

## What it installs

The tools are in `tools.json` (read from kancamu.site at every command, and kept in the folder of Toolsmu for when there is no network). Each has an `id`, a `name`, and one source:

- `github`: the repository of its releases (the native ArtCraft apps). Toolsmu takes the newest release that is not a draft, picks the build for this computer and its processor, and needs the SHA-256 that the release publishes (the digest of GitHub or `SHA256SUMS.txt`). On Windows it takes the portable zip when there is one (it needs no administrator), else the MSI; on macOS it takes the disk image (`.dmg`) and copies the app out of it (the Intel build when there is none for Apple silicon); on Linux it takes the `AppImage`.
- `latest`: the path, on the site, of a `latest.txt` (steamu tools and muai tools). Its lines are `version <number>` and `<system> <sha256> <address>` for each system (`windows-x64`, `windows-arm64`, `macos-x64`, `macos-arm64`, `linux-x64`, `linux-arm64`); the address must belong to the site.

The field that tells what a tool is: `service` (the tool is a program that web apps use through Toolsmu: `portArgument` and `originArgument` are the options that give it a port and an allowed origin, and `arguments` more options). A tool with a `latest` is a program that Toolsmu keeps and runs; a tool with a `github` is a native app.

The files of a tool are in `kancamu/toolsmu/apps/<id>/<version>/`, and what is installed is in `state.json`. A file is installed only after its SHA-256 is the one that was published, and only when its address belongs to the repository of the tool or to the site.

## Build it yourself

You need [Rust](https://rustup.rs). From this folder:

```sh
cargo test
cargo build --release
```

## For the maker: a new version

`node scripts/prepare.mjs --only=toolsmu` tests and builds it for the system that you use, puts it in `bin/toolsmu-<system>` (for example `bin/toolsmu-windows-x64.exe`), and writes `latest.txt` (the version, the SHA-256 of each system, and a fingerprint of the source, so a program that did not change is not built again). When the programs of the other systems were made from older code, it says so.

The programs of every system are made by GitHub: the workflow `release programs` (`.github/workflows/release.yml`) builds the program for the six systems, runs the tests where it can, and puts the programs and `latest.txt` on `main`. It runs when a tag `toolsmu-v<version>` is pushed (the version is the one of `Cargo.toml`), or by hand from the tab Actions:

```sh
git tag toolsmu-v0.7.0 && git push origin toolsmu-v0.7.0
```

A new version is made by raising `version` in `Cargo.toml`. `toolsmu/run.ps1` and `toolsmu/run.sh` read `latest.txt`.

To try it without the real site: serve a folder with the same paths (`toolsmu/tools/tools.json`, the `latest.txt` of each tool) and set `TOOLSMU_SITE` to its address and `TOOLSMU_HOME` to a folder to throw away.
