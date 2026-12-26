#!/usr/bin/env bash
set -euo pipefail

# Safe online SQLite backup using Node 22's built-in node:sqlite (VACUUM INTO).
# Usage: ./scripts/backup-db.sh [DATA_DIR] [BACKUP_DIR] [KEEP_COUNT]

DATA_DIR="${1:-${DATA_DIR:-/var/www/altinyildiz.kpitracker.quest/data}}"
BACKUP_DIR="${2:-${BACKUP_DIR:-/var/www/altinyildiz.kpitracker.quest/backups}}"
KEEP_COUNT="${3:-14}"
NODE_BIN="${NODE_BIN:-$(command -v /opt/node22/bin/node || command -v node)}"
DB_FILE="${DATA_DIR}/levelup.db"

if [[ ! -f "${DB_FILE}" ]]; then
  echo "No database found at ${DB_FILE}; skipping backup."
  exit 0
fi

mkdir -p "${BACKUP_DIR}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DEST="${BACKUP_DIR}/levelup-${TIMESTAMP}.db"

"${NODE_BIN}" -e "
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(process.argv[1], { readOnly: true });
try {
  const escaped = process.argv[2].replace(/'/g, \"''\");
  db.exec(\"VACUUM INTO '\" + escaped + \"'\");
} finally {
  db.close();
}
" "${DB_FILE}" "${DEST}"

echo "Backup created: ${DEST}"

# Prune older backups, keeping the newest KEEP_COUNT files
ls -1t "${BACKUP_DIR}"/levelup-*.db 2>/dev/null | tail -n +"$((KEEP_COUNT + 1))" | xargs -r rm -f
