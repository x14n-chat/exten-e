#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
# Fail closed: legacy build still embeds private rules. Remove only after migration.
if node -e 'const m=require("./manifest.json");process.exit(m.content_scripts.some(s=>s.js.includes("snip.js"))?0:1)'; then
  echo "BLOCKED: snip.js still shipped; complete server migration first." >&2
  exit 1
fi
node --check painel.js
node --check background.js
npm test
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
for f in manifest.json painel.js painel.css hook.js background.js config.js comum.js api-client.js; do cp "$f" "$tmp/"; done
for d in icones fonte; do if [ -d "$d" ]; then cp -r "$d" "$tmp/"; fi; done
out="$PWD/Minera-Snip-Secure.zip"
rm -f "$out"
(cd "$tmp" && zip -qr "$out" .)
echo "$out"
