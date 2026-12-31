#!/usr/bin/env bash
set -eu
ref=35d29f5a313534be19ac0a6cbeb7940fe65dbf0a
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
curl -fsSL --retry 3 "https://raw.githubusercontent.com/brionac626/social-radar-docs-hub/$ref/specs/api.yaml" -o "$tmp"
if [ "${1:-}" = --check ]; then diff -u specs/api.yaml "$tmp"; else cp "$tmp" specs/api.yaml; fi
