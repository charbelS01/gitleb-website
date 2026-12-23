#!/usr/bin/env bash
# Publish the site to GitLeb's own server. See "Publishing" in CLAUDE.md.
#   npm run publish:preview    build this folder and put it on the private preview
#   npm run publish:live       the version on the preview goes live, unchanged
#   npm run publish:rollback   the live site goes back to the version before
#   npm run publish:status     what is on the preview and what is live
# The server's address is not in this repository (it is public). It is read from
# the git-ignored file .publish, one line: SERVER=user@host
set -euo pipefail
cd "$(dirname "$0")/.."

SERVER=$(sed -n 's/^SERVER=//p' .publish 2>/dev/null || true)
[ -n "$SERVER" ] || { echo "Create the file .publish with one line: SERVER=user@host" >&2; exit 2; }
remote() { ssh "$SERVER" /srv/infra/apps/gitleb-site/site.sh "$@"; }

case "${1:-}" in
preview)
  npm run build
  # Work that is not public yet must never leave this machine by accident.
  if [ -e dist/work/held ] && [ "${HELD_OK:-}" != 1 ]; then
    echo "The build contains the held project (SHOW.held is on). If the owner said it may be shown: HELD_OK=1 npm run publish:preview" >&2
    exit 2
  fi
  name="$(date +%Y%m%d-%H%M%S)-$(git rev-parse --short=7 HEAD)"
  [ -z "$(git status --porcelain)" ] || name="$name-dirty"
  COPYFILE_DISABLE=1 tar --no-xattrs -C dist -cf - . | remote receive "$name"
  echo "Look at it: https://gitleb-site-preview.gitleb.dev (GitLeb login)"
  ;;
live)
  remote promote
  echo "Live: https://www.gitleb.dev"
  ;;
rollback) remote rollback ;;
status)   remote status ;;
*) sed -n '2,6p' "$0"; exit 2 ;;
esac
