# mu

The command line of Kancamu: it installs, updates, and runs the tools of Kancamu from a terminal. A Rust program of its own (`mu.exe`, 1.6 MB), separate from the desktop app.

## Install it (one command)

Open PowerShell and paste:

```powershell
irm https://kancamu.site/assets/tools/mu/install.ps1 | iex
```

The script reads `latest.txt` from kancamu.site, downloads `mu.exe`, checks that its SHA-256 is the one of `latest.txt` (it stops if it is not), puts it in `C:\Users\<you>\mu`, and adds that folder to the PATH of your user. Then type `mu` (in a new terminal when `mu` is not found). It changes nothing else, and it is short, made to be read (`irm <address>` without `| iex` shows it). To remove mu, delete the folder `mu` and take it out of the PATH.

If you set `MU_HOME` first (`$env:MU_HOME = "D:\tools\mu"`), that folder is used and the PATH is not changed.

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
| `mu run <tool> [args]` | Runs a tool; `mu <tool>` does the same |
| `mu self-update` | Updates mu itself, only when you run it |
| `mu doctor` | Checks the folder, the PATH, and the connections |
| `mu version` | The version of mu, and whether a newer one exists |

The exit code is 0 when it worked, 1 when something failed, and 2 for a command that mu does not know.

## What it installs

The tools are in `tools.json` (read from kancamu.site at every command, and kept in the folder of mu for when there is no network). Each has an `id`, a `name`, and one source:

- `github`: the repository of its releases (the native ArtCraft apps). mu takes the newest release that is not a draft, picks the build for this computer (the portable zip when there is one, because it needs no administrator, else the MSI), and needs the SHA-256 that the release publishes (the digest of GitHub or `SHA256SUMS.txt`).
- `latest`: the path, on the site, of a `latest.txt` (Kancamu Desktop, the muAI helper, and mu itself). Its lines are `version <number>` and `<system> <sha256> <address>`; the address must belong to the site.

The fields that tell what a tool is: `kind` (`installer`: a program that mu runs and waits for, as Kancamu Desktop; `program`: a file that mu keeps and runs), `terminal` (the tool runs in the terminal, as the muAI helper, so `mu run` waits for it), `exe` and `uninstall` (where an installer puts the program and its uninstaller; `%NAME%` is a variable of the system).

The files of a tool are in `C:\Users\<you>\mu\apps\<id>\<version>\`, and what is installed is in `state.json`. A file is installed only after its SHA-256 is the one that was published, and only when its address belongs to the repository of the tool or to the site.

## Build it yourself

You need [Rust](https://rustup.rs). From this folder:

```powershell
cargo test
cargo build --release
```

## For the maker: a new version

`node assets/tools/prepare.mjs --only=mu` tests and builds it, puts it in `bin/mu-windows-x64.exe`, and writes `latest.txt` (the version, the SHA-256, and a fingerprint of the source, so a program that did not change is not built again). A new version is made by raising `version` in `Cargo.toml`; then it is committed with the rest. `mu self-update` and `install.ps1` read that `latest.txt`.

To try it without the real site: serve a folder with the same paths (`assets/tools/mu/tools.json`, the `latest.txt` of each tool) and set `MU_SITE` to its address and `MU_HOME` to a folder to throw away.
