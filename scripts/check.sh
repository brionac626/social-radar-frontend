#!/usr/bin/env bash
set -eu
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/
cp -r public .next/standalone/
node_modules/.bin/playwright test
