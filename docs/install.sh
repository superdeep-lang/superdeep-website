#!/bin/sh
# Superdeep source installer for Apple Silicon macOS.
# Inspect this script first. To choose a prefix, use sh install.sh --prefix /absolute/path.
install_superdeep() (
    set -eu
    umask 077
    version='0.1.0-alpha.1'
    pin='1b190c447611cbaf8a78534f8db4e561b59c8fd8aabb75f32f80780742a2d4d2'
    fail() { printf 'Superdeep: %s\n' "$*" >&2; exit 1; }
    case "$pin" in ''|*[!0-9a-f]*) fail 'The reviewed release is not available yet.' ;; esac
    [ "${#pin}" = 64 ] || fail 'Release checksum is incomplete.'
    case "$#" in
        0) prefix="${HOME:?HOME is required}/.local" ;;
        2) [ "$1" = --prefix ] || fail 'Use --prefix /absolute/path.'; prefix=$2 ;;
        *) fail 'Use --prefix /absolute/path.' ;;
    esac
    case "$prefix" in /|/usr|/bin|/usr/bin) fail 'Choose a dedicated user prefix.' ;; /*) ;; *) fail 'Use an absolute prefix.' ;; esac
    case "$(uname -s)-$(uname -m)" in
        Darwin-arm64) dependencies='curl tar mktemp cargo rustc clang install shasum' ;;
        *) fail 'This alpha installer requires Apple Silicon macOS in a native arm64 terminal. Linux validation is pending.' ;;
    esac
    for tool in $dependencies; do
        command -v "$tool" >/dev/null 2>&1 || fail "Install $tool before continuing."
    done
    rust=$(rustc --version)
    case "$rust" in
        "rustc "*) rust=${rust#rustc } ;;
        *) fail 'Cannot determine the Rust version.' ;;
    esac
    major=${rust%%.*}
    minor=${rust#*.}
    minor=${minor%%.*}
    case "$major:$minor" in *[!0-9:]*|:*|*:) fail 'Cannot determine the Rust version.' ;; esac
    if [ "$major" -lt 1 ] || { [ "$major" -eq 1 ] && [ "$minor" -lt 89 ]; }; then
        fail 'Install Rust 1.89 or newer before continuing.'
    fi
    # Use an absolute private directory. Always remove this run's files, even on error.
    base=${TMPDIR:-/tmp}
    case "$base" in /*) ;; *) fail 'TMPDIR must be absolute.' ;; esac
    work=$(mktemp -d "$base/superdeep.XXXXXXXX") || fail 'Cannot create a private build directory.'
    trap 'rm -rf "$work"' EXIT
    trap 'exit 1' HUP INT TERM
    name=superdeep-$version
    url="https://github.com/superdeep-lang/superdeep/releases/download/v$version/$name.tar.gz"
    printf 'Downloading Superdeep %s source…\n' "$version"
    curl -q --fail --silent --show-error --location --proto '=https' --proto-redir '=https' --connect-timeout 15 --max-time 240 --output "$work/source.tar.gz" "$url" || fail 'Source download failed.'
    actual=$(shasum -a 256 "$work/source.tar.gz")
    [ "${actual%% *}" = "$pin" ] || fail 'Source checksum mismatch. Stopping before extraction.'
    tar -xzf "$work/source.tar.gz" -C "$work"
    source_dir="$work/$name"
    [ -f "$source_dir/scripts/install.sh" ] || fail 'Missing source installer.'
    export CARGO_NET_OFFLINE=true CARGO_TARGET_DIR="$work/target"
    printf 'Source verified. Building offline with Rust 1.89+ and Clang…\n'
    sh "$source_dir/scripts/install.sh" --prefix "$prefix"
    for entry in deep superdeep; do
        [ "$("$prefix/bin/$entry" --version)" = "deep $version" ] || fail "Unexpected version of $entry."
    done
    printf 'Ready. Both commands are in %s/bin\n' "$prefix"
    if [ "$prefix" = "${HOME:-}/.local" ]; then
        case ":${PATH:-}:" in
            *":$prefix/bin:"*) ;;
            *) printf '%s\n' 'In this terminal run  export PATH="$HOME/.local/bin:$PATH"' ;;
        esac
    fi
    if [ "$prefix" != "${HOME:-}/.local" ]; then
        printf 'Add %s/bin to PATH to use both commands.\n' "$prefix"
    fi
    printf '%s\n' 'Try  deep init demo --agent' 'Guide  https://superdeep-lang.org/tools/'
)
# Keep this invocation last so an incomplete download cannot execute a partial body.
install_superdeep "$@"
