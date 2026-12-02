#!/bin/sh
set -eu

main() {
  site="${MUAI_SITE:-https://kancamu.site/muai/tools}"
  site="${site%/}"

  os="$(uname -s)"; machine="$(uname -m)"
  case "$os" in
    Linux) system=linux ;;
    Darwin) system=macos ;;
    *) echo "muai: on Windows use PowerShell: irm https://kancamu.site/muai/run.ps1 | iex" >&2; return 1 ;;
  esac
  case "$machine" in
    x86_64 | amd64) cpu=x64 ;;
    arm64 | aarch64) cpu=arm64 ;;
    *) echo "muai: there is no program for $machine" >&2; return 1 ;;
  esac
  key="${MUAI_PLATFORM:-$system-$cpu}"

  if command -v sha256sum >/dev/null 2>&1; then hash() { sha256sum "$1" | cut -d' ' -f1; }
  elif command -v shasum >/dev/null 2>&1; then hash() { shasum -a 256 "$1" | cut -d' ' -f1; }
  else echo "muai: sha256sum or shasum is needed to check the program" >&2; return 1; fi

  if curl -fsS -m 2 "http://127.0.0.1:47615/ping" 2>/dev/null | grep -q '"muai"'; then
    echo "muai is already running: the app connects to it by itself."
    return 0
  fi

  if ! latest="$(curl -fsSL "$site/latest.txt")"; then
    echo "muai: latest.txt cannot be read from $site" >&2
    return 1
  fi
  version="$(printf '%s\n' "$latest" | awk '$1 == "version" { print $2; exit }')"
  entry="$(printf '%s\n' "$latest" | awk -v key="$key" '$1 == key { print $2 " " $3; exit }')"
  [ -n "$entry" ] || { echo "muai: there is no program for $key in latest.txt" >&2; return 1; }
  expected="${entry%% *}"
  address="${entry#* }"

  folder="$(mktemp -d "${TMPDIR:-/tmp}/muai-XXXXXXXX")"
  trap 'rm -rf "$folder"' EXIT INT TERM
  bin="$folder/muai"
  echo "Downloading muai $version (it is removed when you stop it) ..."
  curl -fsSL "$address" -o "$bin"
  got="$(hash "$bin")"
  if [ "$got" != "$expected" ]; then
    echo "muai: the program that was downloaded is not the expected one (SHA-256 $got, expected $expected). It was not run." >&2
    return 1
  fi
  chmod +x "$bin"

  echo "Running muai $version. The app connects to it by itself. Press Ctrl+C to stop it and remove it."
  if (: </dev/tty) 2>/dev/null; then "$bin" ${MUAI_DIR:+--dir "$MUAI_DIR"} </dev/tty; else "$bin" ${MUAI_DIR:+--dir "$MUAI_DIR"}; fi
}

main "$@"
