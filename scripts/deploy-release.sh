#!/usr/bin/env bash
set -euo pipefail

# Atomic release deployment script for altinyildiz.kpitracker.quest.
# Expected layout under APP_ROOT:
#   APP_ROOT/shared/data/       (persistent SQLite DB + media)
#   APP_ROOT/backups/           (pre-deploy SQLite backups)
#   APP_ROOT/releases/<sha>/    (extracted release builds)
#   APP_ROOT/current -> releases/<sha>
#
# Usage: ./scripts/deploy-release.sh <RELEASE_SHA> <TARBALL_PATH>

RELEASE_SHA="${1:?Usage: deploy-release.sh <RELEASE_SHA> <TARBALL_PATH>}"
TARBALL_PATH="${2:?Usage: deploy-release.sh <RELEASE_SHA> <TARBALL_PATH>}"

APP_ROOT="${APP_ROOT:-/var/www/altinyildiz.kpitracker.quest}"
SERVICE_NAME="${SERVICE_NAME:-altinyildiz.service}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:8090/api/health}"
APP_USER="${APP_USER:-www-data}"
NODE_BIN="${NODE_BIN:-$(command -v /opt/node22/bin/node || command -v node)}"
NPM_BIN="${NPM_BIN:-$(dirname "${NODE_BIN}")/npm}"
KEEP_RELEASES="${KEEP_RELEASES:-5}"

RELEASE_DIR="${APP_ROOT}/releases/${RELEASE_SHA}"
SHARED_DATA="${APP_ROOT}/shared/data"
CURRENT_LINK="${APP_ROOT}/current"
PREV_TARGET=""

if [[ -L "${CURRENT_LINK}" ]]; then
  PREV_TARGET="$(readlink -f "${CURRENT_LINK}")"
fi

mkdir -p "${APP_ROOT}/releases" "${SHARED_DATA}" "${APP_ROOT}/backups"

echo "==> Preparing release ${RELEASE_SHA}"
rm -rf "${RELEASE_DIR}"
mkdir -p "${RELEASE_DIR}"
tar -xzf "${TARBALL_PATH}" -C "${RELEASE_DIR}"
rm -f "${TARBALL_PATH}"

# Link persistent data directory into the release
rm -rf "${RELEASE_DIR}/data"
ln -sfn "${SHARED_DATA}" "${RELEASE_DIR}/data"

# Reuse node_modules when package-lock.json is unchanged; otherwise run npm ci --omit=dev
if [[ -n "${PREV_TARGET}" && -d "${PREV_TARGET}/node_modules" && -f "${PREV_TARGET}/package-lock.json" ]] && cmp -s "${PREV_TARGET}/package-lock.json" "${RELEASE_DIR}/package-lock.json"; then
  echo "==> package-lock.json unchanged; copying node_modules from previous release"
  cp -al "${PREV_TARGET}/node_modules" "${RELEASE_DIR}/node_modules"
else
  echo "==> Installing production dependencies"
  (cd "${RELEASE_DIR}" && PATH="$(dirname "${NODE_BIN}"):${PATH}" "${NPM_BIN}" ci --omit=dev)
fi

# Backup live SQLite DB before switching releases
if [[ -f "${RELEASE_DIR}/scripts/backup-db.sh" ]]; then
  NODE_BIN="${NODE_BIN}" bash "${RELEASE_DIR}/scripts/backup-db.sh" "${SHARED_DATA}" "${APP_ROOT}/backups" 14
fi

chown -R "${APP_USER}:${APP_USER}" "${RELEASE_DIR}"

rollback() {
  echo "!! Deployment failed health check; attempting rollback..."
  if [[ -n "${PREV_TARGET}" && -d "${PREV_TARGET}" ]]; then
    ln -sfn "${PREV_TARGET}" "${CURRENT_LINK}.tmp"
    mv -Tf "${CURRENT_LINK}.tmp" "${CURRENT_LINK}"
    systemctl restart "${SERVICE_NAME}"
    sleep 4
    curl -fsS "${HEALTH_URL}" && echo " -> Rolled back to ${PREV_TARGET}" || echo " -> Rollback health check failed!"
  else
    echo "!! No previous release target available for rollback."
  fi
  exit 1
}

echo "==> Switching current symlink to ${RELEASE_DIR}"
ln -sfn "${RELEASE_DIR}" "${CURRENT_LINK}.tmp"
mv -Tf "${CURRENT_LINK}.tmp" "${CURRENT_LINK}"

echo "==> Restarting ${SERVICE_NAME}"
systemctl restart "${SERVICE_NAME}"
sleep 4

if ! systemctl is-active --quiet "${SERVICE_NAME}" || ! curl -fsS "${HEALTH_URL}"; then
  rollback
fi
echo ""
echo "==> Release ${RELEASE_SHA} is live and healthy."

# Prune old releases, keeping the newest KEEP_RELEASES
ls -1dt "${APP_ROOT}"/releases/* 2>/dev/null | tail -n +"$((KEEP_RELEASES + 1))" | xargs -r rm -rf
