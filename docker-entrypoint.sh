#!/bin/sh
# Seed the data volume on first start only. Later starts keep it.
# A new seed prints a notice. It never replaces saved data.
set -e
DB_PATH="${SQLITE_PATH:-/app/data/dev.db}"
SEED=/app/seed/dev.db
SEED_SHA="$(cat /app/seed/dev.db.sha256)"
mkdir -p "$(dirname "$DB_PATH")"
if [ ! -f "$DB_PATH" ]; then
  cp "$SEED" "$DB_PATH"
  chmod u+w "$DB_PATH"
  echo "$SEED_SHA" > "$(dirname "$DB_PATH")/.seed-sha256"
  echo "Seeded listing data at $DB_PATH"
else
  OLD_SHA="$(cat "$(dirname "$DB_PATH")/.seed-sha256" 2>/dev/null || echo none)"
  if [ "$OLD_SHA" != "$SEED_SHA" ]; then
    echo "Notice: this image carries new seed data."
    echo "Your saved data was kept. To use the new seed, run:"
    echo "  ./prototype reset-data"
  fi
fi
# Data-layout guard: fail in plain words, never corrupt saved data.
node -e "
const db = require('better-sqlite3')(process.argv[1], { readonly: true });
const t = db.prepare(\"select name from sqlite_master where type='table' and name='locations'\").get();
if (!t) { console.error('Saved data has the wrong layout: no locations table.'); console.error('Back it up, then run ./prototype reset-data.'); process.exit(1); }
" "$DB_PATH" || exit 1
exec "$@"
