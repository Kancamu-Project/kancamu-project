# mu

The command line of Kancamu: it installs, updates, and runs the tools of Kancamu from a terminal. A Rust program of its own (`mu.exe`, 1.6 MB), separate from the desktop app. It is not kept on the computer: the command downloads it, runs it, and removes it.

## Run it (one command)

Open PowerShell and paste the command, with what you want mu to do after it:

```powershell
& ([scriptblock]::Create((irm https://kancamu.site/tools/mu/run.ps1))) list
& ([scriptblock]::Create((irm https://kancamu.site/tools/mu/run.ps1))) install wordcraft
```

Without anything after it, `irm https://kancamu.site/tools/mu/run.ps1 | iex` shows the help. Every time, the script reads `latest.txt` from kancamu.site, downloads `mu.exe` into a new folder of the temporary folder of your system, checks that its SHA-256 is the one of `latest.txt` (it stops and runs nothing if it is not), runs it with your words, and deletes the folder when mu ends. It changes nothing else (no PATH, no setting), and it is short, made to be read (`irm <address>` without `| iex` shows it).

What mu keeps is only what it installed: the folder `kancamu\mu` of your home folder (`C:\Users\<you>\kancamu\mu`) has `state.json` (what is installed), `tools.json`, `downloads/`, and `apps/<id>/<version>/`. If you set `MU_HOME` first (`$env:MU_HOME = "D:\tools\mu"`), that folder is used instead. To remove everything, delete that folder.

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
| `mu run <tool> [args]` | Runs a tool, and installs it first when it is not installed; `mu <tool>` does the same |
| `mu doctor` | Checks the folder and the connections |
| `mu version` | The version of mu |

The exit code is 0 when it worked, 1 when something failed, and 2 for a command that mu does not know.

## What it installs

The tools are in `tools.json` (read from kancamu.site at every command, and kept in the folder of mu for when there is no network). Each has an `id`, a `name`, and one source:

- `github`: the repository of its releases (the native ArtCraft apps). mu takes the newest release that is not a draft, picks the build for this computer (the portable zip when there is one, because it needs no administrator, else the MSI), and needs the SHA-256 that the release publishes (the digest of GitHub or `SHA256SUMS.txt`).
- `latest`: the path, on the site, of a `latest.txt` (Kancamu Desktop). Its lines are `version <number>` and `<system> <sha256> <address>`; the address must belong to the site.

The fields that tell what a tool is: `kind` (`installer`: a program that mu runs and waits for, as Kancamu Desktop; `program`: a file that mu keeps and runs), `terminal` (the tool runs in the terminal, so `mu run` waits for it), `exe` and `uninstall` (where an installer puts the program and its uninstaller; `%NAME%` is a variable of the system).

The files of a tool are in `C:\Users\<you>\kancamu\mu\apps\<id>\<version>\`, and what is installed is in `state.json`. A file is installed only after its SHA-256 is the one that was published, and only when its address belongs to the repository of the tool or to the site.

## Build it yourself

You need [Rust](https://rustup.rs). From this folder:

```powershell
cargo test
cargo build --release
```

## For the maker: a new version

`node tools/scripts/prepare.mjs --only=mu` tests and builds it, puts it in `bin/mu-windows-x64.exe`, and writes `latest.txt` (the version, the SHA-256, and a fingerprint of the source, so a program that did not change is not built again). A new version is made by raising `version` in `Cargo.toml`; then it is committed with the rest. `tools/mu/run.ps1` reads that `latest.txt`.

To try it without the real site: serve a folder with the same paths (`tools/mu/tools.json`, the `latest.txt` of each tool) and set `MU_SITE` to its address and `MU_HOME` to a folder to throw away.
