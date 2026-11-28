# desktop

The website in its own window (Tauri, Rust). It opens https://kancamu.site, and the website can ask it to install, update, open and remove the native ArtCraft apps. Everything else is the website. See Desktop app in the README of the repository for what the website may ask and how.

## Build it yourself

On Windows you need Rust with the MSVC toolchain and the C++ build tools of Visual Studio. The window uses WebView2, which Windows 11 has. From this folder:

```
cargo test
cargo run
cargo build --release
```

The website talks to the app with five commands (`native_status`, `native_install`, `native_cancel`, `native_open`, `native_remove`) and listens to one event, `native-progress`; `capabilities/site.json` allows exactly these, and only from the addresses of the site. `native_install` gives the progress while it downloads and can be cancelled until it installs.

The program is `target/release/desktop.exe`. The installer of Windows (NSIS, per user, no administrator) is made with `cargo install tauri-cli --version "^2" --locked` once and then `cargo tauri build --bundles nsis`; it is `target/release/bundle/nsis/Kancamu_<version>_x64-setup.exe`, and `prepare.mjs` does this and copies it to `bin/Kancamu-windows-x64-setup.exe`. Windows needs `icons/icon.ico` to build it: it is the favicon of the site made bigger, pixel by pixel.

## The program and latest.txt

There is no workflow: `node assets/tools/prepare.mjs` (step `desktop`) runs the tests, builds the program for the system it runs on, copies it to `bin/`, and writes its SHA-256 and its address in `latest.txt`; the program, `latest.txt`, and `.gitattributes` are then committed with the rest, and kancamu.site serves them. It keeps a fingerprint of everything that makes the program (`src/`, `Cargo.toml`, `Cargo.lock`, `build.rs`, `tauri.conf.json`, `capabilities/`, `permissions/`, `icons/`) in the lines `source` of `latest.txt`, so a program that did not change is not built and not committed again (each program is about 9 MB in the history). `--force` builds it again.

To make a new version, raise `version` in `Cargo.toml` and in `tauri.conf.json` (the step stops if they differ), and run it.

`latest.txt` has the line `version <version>`, one line per system: `<system> <sha256> <address>`, and the lines `source <system> <fingerprint>`. Check a download with `Get-FileHash` (Windows) or `sha256sum` against it.

For now the program is made for Windows x64 only, because installing native apps works on Windows only and the program is built on the computer that runs the script. A program for another system is made by running the script on that system (it adds its line to `latest.txt`) and by adding it to `desktop.downloads` in `data.js`.
