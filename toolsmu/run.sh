#!/bin/sh
set -eu

main() {
  site="${TOOLSMU_SITE:-https://kancamu.site}"
  site="${site%/}"
  root="${TOOLSMU_HOME:-$HOME/kancamu/toolsmu}"
  resident="$root/bin/mu"

  case "$(uname -s)" in
    Linux) system=linux ;;
    Darwin) system=macos ;;
    *) echo "toolsmu: on Windows use PowerShell: irm https://kancamu.site/toolsmu/run.ps1 | iex" >&2; return 1 ;;
  esac
  case "$(uname -m)" in
    x86_64 | amd64) cpu=x64 ;;
    arm64 | aarch64) cpu=arm64 ;;
    *) echo "toolsmu: there is no program for $(uname -m)" >&2; return 1 ;;
  esac
  key="${TOOLSMU_PLATFORM:-$system-$cpu}"

  if command -v sha256sum >/dev/null 2>&1; then hash() { sha256sum "$1" | cut -d' ' -f1; }
  elif command -v shasum >/dev/null 2>&1; then hash() { shasum -a 256 "$1" | cut -d' ' -f1; }
  else echo "toolsmu: sha256sum or shasum is needed to check the program" >&2; return 1; fi

  folder=""
  cleanup() { [ -z "$folder" ] || rm -rf "$folder"; }
  trap cleanup EXIT INT TERM

  read_latest() {
    latest="$(curl -fsSL "$site/toolsmu/tools/latest.txt")" || return 1
    entry="$(printf '%s\n' "$latest" | awk -v key="$key" '$1 == key { print $2 " " $3; exit }')"
    [ -n "$entry" ] || return 1
    expected="${entry%% *}"
    address="${entry#* }"
  }

  download() {
    folder="$(mktemp -d "${TMPDIR:-/tmp}/toolsmu-XXXXXXXX")"
    bin="$folder/toolsmu"
    curl -fsSL "$address" -o "$bin"
    got="$(hash "$bin")"
    if [ "$got" != "$expected" ]; then
      echo "toolsmu: the program that was downloaded is not the expected one (SHA-256 $got, expected $expected). It was not run." >&2
      return 1
    fi
    chmod +x "$bin"
  }

  if [ -x "$resident" ]; then
    if [ "$#" -eq 0 ]; then
      if read_latest && [ "$(hash "$resident")" != "$expected" ]; then
        download
        "$bin" setup
        return
      fi
      "$resident" start
      return
    fi
    if [ "$1" = "setup" ]; then
      folder="$(mktemp -d "${TMPDIR:-/tmp}/toolsmu-XXXXXXXX")"
      cp "$resident" "$folder/toolsmu"
      "$folder/toolsmu" "$@"
      return
    fi
    "$resident" "$@"
    return
  fi

  if ! read_latest; then
    echo "toolsmu: latest.txt cannot be read from $site, or it has no program for $key" >&2
    return 1
  fi
  download
  if [ "$#" -eq 0 ]; then set -- setup; fi
  "$bin" "$@"
}

main "$@"
