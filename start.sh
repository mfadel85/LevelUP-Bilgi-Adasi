#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
if [ ! -d "node_modules" ]; then
  npm install
fi
if [ ! -d "web/dist" ]; then
  npm run build
fi
node server/src/index.ts
