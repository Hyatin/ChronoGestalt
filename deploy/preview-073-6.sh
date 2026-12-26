#!/usr/bin/env bash
set -euo pipefail
umask 077
repo=$(cd "$(dirname "$0")/.." && pwd)
app=/opt/mainweb/cookwhat-1.3.0-752085c-562cb6aa4082
backup="$HOME/Mainweb/backup/chronogestalt-v0736-20261226"
stage="$app/.next.cg-v0736"
old="$app/.next.bak-chronogestalt-v0736-20261226"
route="$app/src/app/chronogestalt/[[...path]]/route.ts"
dropin="$HOME/.config/systemd/user/chronogestalt.service.d/72-preview.conf"
export XDG_RUNTIME_DIR="/run/user/$(id -u)" DBUS_SESSION_BUS_ADDRESS="unix:path=/run/user/$(id -u)/bus"
expect_protocol() {
  local url=$1 release=${2:-"$repo/data/preview-073-6/release.json"} body code attempt
  for attempt in 1 2 3 4 5 6; do
    if (( attempt < 6 )); then
      if body=$(curl -fsS --connect-timeout 2 --max-time 10 "$url" 2>/dev/null); then
        :
      else
        code=$?
        if (( code == 7 || code == 52 || code == 56 )); then
          sleep 1
          continue
        fi
        echo "health check failed for $url (curl exit $code)" >&2
        return "$code"
      fi
    else
      if body=$(curl -fsS --connect-timeout 2 --max-time 10 "$url"); then
        :
      else
        code=$?
        echo "health check timed out for $url after 6 attempts (curl exit $code)" >&2
        return "$code"
      fi
    fi
    if ! printf '%s' "$body" | node -e 'let s="";process.stdin.on("data",c=>s+=c);process.stdin.on("end",()=>{const r=JSON.parse(s),b=JSON.parse(require("node:fs").readFileSync(process.argv[1]));if(r.version!==b.version||r.protocolVersion!==b.protocolVersion||r.researchEnabled!==false||r.hash!==b.hashes.main||r.extraHashes.progress!==b.hashes.progress||r.extraHashes.long!==b.hashes.long)process.exit(1)})' "$release"; then
      echo "health check failed for $url: version/protocol/research mismatch" >&2
      return 1
    fi
    return 0
  done
}
authorize_mainweb_restart() {
  if sudo -n -l 2>/dev/null | grep -Eq 'NOPASSWD: /usr/bin/systemctl restart mainweb\.service$'; then return 0; fi
  sudo -v
}
verify_mainweb() {
  local url=$1
  curl -fsSL --max-time 15 -o /dev/null "$url/"
  curl -fsSL --max-time 15 -o /dev/null "$url/projects/chronogestalt"
  curl -fsSL --max-time 15 -o /dev/null "$url/projects/cookwhat"
  curl -fsSL --max-time 15 -o /dev/null "$url/cookwhat"
  test "$(curl -sL --max-time 15 -o /dev/null -w '%{http_code}' "$url/chronogestalt/inspector/manifest.json")" = 404
  test "$(curl -sL --max-time 15 -o /dev/null -w '%{http_code}' "$url/chronogestalt/preview-073-6/release.json")" = 404
}
case ${1:-} in
stage)
  test -f "$repo/data/preview-073-6/release.json"
  test ! -e "$backup"
  test ! -e "$stage"
  test ! -e "$old"
  mkdir "$backup"
  cp -p "$route" "$backup/route.ts.before"
  cp -p "$dropin" "$backup/72-preview.conf.before"
  cp -p "$app/tsconfig.json" "$app/next-env.d.ts" "$backup/"
  cp "$app/.next/BUILD_ID" "$backup/BUILD_ID.before"
  restore_stage_sources() { cp -p "$backup/tsconfig.json" "$backup/next-env.d.ts" "$app/"; cp -p "$backup/route.ts.before" "$route"; }
  trap 'restore_stage_sources' EXIT
  # The production build remains in .next while this separate build is staged.
  cp "$repo/deploy/mainweb-chronogestalt-route.ts" "$route"
  cd "$app"
  NEXT_DIST_DIR=.next.cg-v0736 NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=2048 nice -n 10 ./node_modules/.bin/next build --webpack > "$backup/build.log" 2>&1
  cp "$stage/BUILD_ID" "$backup/BUILD_ID.after"
  restore_stage_sources
  NEXT_DIST_DIR=.next.cg-v0736 NEXT_TELEMETRY_DISABLED=1 ./node_modules/.bin/next start --hostname 127.0.0.1 --port 8876 > "$backup/stage-smoke.log" 2>&1 &
  staged_pid=$!
  trap 'kill "$staged_pid" 2>/dev/null || true; wait "$staged_pid" 2>/dev/null || true; restore_stage_sources' EXIT
  for attempt in 1 2 3 4 5 6; do
    kill -0 "$staged_pid"
    if curl -fsS --max-time 4 -o /dev/null http://127.0.0.1:8876/ 2>/dev/null; then break; fi
    sleep 1
  done
  verify_mainweb http://127.0.0.1:8876
  curl -fsSL -o /dev/null http://127.0.0.1:8876/chronogestalt/
  touch "$backup/stage-smoke.pass"
  ;;
activate)
  test -f "$repo/data/preview-073-6/acceptance.json" && test -f "$repo/data/preview-073-6/release.json"
  node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1]));if(a.status!=="PASS"||a.version!=="0.7.3-preview.6"||a.protocolVersion!=="0.7.3-preview.3")process.exit(1)' "$repo/data/preview-073-6/acceptance.json"
  test -f "$backup/stage-smoke.pass"
  test ! -e "$old"
  test "$(cat "$app/.next/BUILD_ID")" = "$(cat "$backup/BUILD_ID.before")"
  test "$(cat "$stage/BUILD_ID")" = "$(cat "$backup/BUILD_ID.after")"
  cmp "$route" "$backup/route.ts.before"
  cmp "$dropin" "$backup/72-preview.conf.before"
  # Obtain any required password before writing the drop-in or swapping builds.
  authorize_mainweb_restart
  rollback_on_failure() {
    local status=$?
    trap - EXIT
    if (( status != 0 )); then
      bash "$repo/deploy/preview-073-6.sh" rollback || echo "Automatic rollback failed; inspect the retained build and backups." >&2
    fi
    exit "$status"
  }
  trap 'rollback_on_failure' EXIT
  printf '[Service]\nExecStart=\nExecStart=/usr/bin/node src/server.mjs --preview-073-6\n' > "$dropin"
  systemctl --user daemon-reload
  systemctl --user restart chronogestalt.service
  expect_protocol http://127.0.0.1:8765/api/protocol
  cp "$repo/deploy/mainweb-chronogestalt-route.ts" "$route"
  mv "$app/.next" "$old"
  mv "$stage" "$app/.next"
  sudo systemctl restart mainweb.service
  expect_protocol http://127.0.0.1:8000/chronogestalt/api/protocol
  verify_mainweb http://127.0.0.1:8000
  verify_mainweb https://hyatin.com
  curl -fsS --max-time 10 -o /dev/null http://127.0.0.1:8766/inspector/manifest.json
  cd "$repo"
  CG_CHECK_BASE=https://hyatin.com/chronogestalt CG_CHECK_LOCAL=http://127.0.0.1:8765 \
    CG_CHECK_OUTPUT=test-results/v0736-public-security node scripts/check-preview-public.mjs --preview0736
  trap - EXIT
  ;;
rollback)
  if test -f "$old/BUILD_ID"; then
    authorize_mainweb_restart
    test "$(cat "$old/BUILD_ID")" = "$(cat "$backup/BUILD_ID.before")"
    if test -d "$app/.next"; then
      test "$(cat "$app/.next/BUILD_ID")" = "$(cat "$backup/BUILD_ID.after")"
      mv "$app/.next" "$app/.next.rollback-v0736-$(date +%Y%m%d-%H%M%S)"
    fi
    mv "$old" "$app/.next"
    sudo systemctl restart mainweb.service
  fi
  cp "$backup/route.ts.before" "$route"
  cp "$backup/72-preview.conf.before" "$dropin"
  systemctl --user daemon-reload
  systemctl --user restart chronogestalt.service
  expect_protocol http://127.0.0.1:8765/api/protocol "$repo/data/preview-073-5/release.json"
  expect_protocol http://127.0.0.1:8000/chronogestalt/api/protocol "$repo/data/preview-073-5/release.json"
  verify_mainweb http://127.0.0.1:8000
  ;;
*) echo 'Usage: preview-073-6.sh stage|activate|rollback' >&2; exit 2;;
esac
