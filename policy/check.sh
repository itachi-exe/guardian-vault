#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
mkdir "$scratch/realm"
cp gnowork.toml "$scratch/"
cp realm/{gnomod.toml,vault.gno,vault_test.gno,policy_test.gno} "$scratch/realm/"
patch --batch --fuzz=0 -d "$scratch" -p1 < policy/time-window.patch
cd "$scratch"
gno lint ./realm
gno test -v ./realm
