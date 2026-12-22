#!/usr/bin/env bash
set -euo pipefail
umask 077
repo=$(cd "$(dirname "$0")/.." && pwd)
app=/opt/mainweb/cookwhat-1.3.0-752085c-562cb6aa4082
backup="$HOME/Mainweb/backup/chronogestalt-v0735-20261223"
stage="$app/.next.cg-v0735"
old="$app/.next.bak-chronogestalt-v0735-20261223"
route="$app/src/app/chronogestalt/[[...path]]/route.ts"
dropin="$HOME/.config/systemd/user/chronogestalt.service.d/72-preview.conf"
export XDG_RUNTIME_DIR="/run/user/$(id -u)" DBUS_SESSION_BUS_ADDRESS="unix:path=/run/user/$(id -u)/bus"
expect_protocol() {
  local url=$1 body code attempt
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
      if ! body=$(curl -fsS --connect-timeout 2 --max-time 10 "$url"); then
        code=$?
        echo "health check timed out for $url after 6 attempts (curl exit $code)" >&2
        return "$code"
      fi
    fi
    if ! printf '%s' "$body" | node -e 'let s="";process.stdin.on("data",c=>s+=c);process.stdin.on("end",()=>{const r=JSON.parse(s);if(r.version!=="0.7.3-preview.5"||r.protocolVersion!=="0.7.3-preview.3"||r.researchEnabled!==false)process.exit(1)})'; then
      echo "health check failed for $url: version/protocol/research mismatch" >&2
      return 1
    fi
    return 0
  done
}
case ${1:-} in
stage)
  test -f "$repo/data/preview-073-5/release.json"
  test ! -e "$backup" && test ! -e "$stage" && test ! -e "$old"
  mkdir "$backup"
  cp -p "$route" "$backup/route.ts.before"
  cp -p "$dropin" "$backup/72-preview.conf.before"
  cp -p "$app/tsconfig.json" "$app/next-env.d.ts" "$backup/"
  cp "$app/.next/BUILD_ID" "$backup/BUILD_ID.before"
  trap 'cp -p "$backup/tsconfig.json" "$backup/next-env.d.ts" "$app/"; cp -p "$backup/route.ts.before" "$route"' EXIT
  cp "$repo/deploy/mainweb-chronogestalt-route.ts" "$route"
  cd "$app"
  NEXT_DIST_DIR=.next.cg-v0735 NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=2048 nice -n 10 ./node_modules/.bin/next build --webpack > "$backup/build.log" 2>&1
  cp "$stage/BUILD_ID" "$backup/BUILD_ID.after"
  ;;
activate)
  test -f "$repo/data/preview-073-5/acceptance.json" && test -f "$repo/data/preview-073-5/release.json"
  node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1]));if(a.status!=="PASS"||a.version!=="0.7.3-preview.5"||a.protocolVersion!=="0.7.3-preview.3")process.exit(1)' "$repo/data/preview-073-5/acceptance.json"
  test ! -e "$old"
  test "$(cat "$app/.next/BUILD_ID")" = "$(cat "$backup/BUILD_ID.before")"
  test "$(cat "$stage/BUILD_ID")" = "$(cat "$backup/BUILD_ID.after")"
  cmp "$route" "$backup/route.ts.before"
  cmp "$dropin" "$backup/72-preview.conf.before"
  trap 'bash "$repo/deploy/preview-073-5.sh" rollback' ERR
  printf '[Service]\nExecStart=\nExecStart=/usr/bin/node src/server.mjs --preview-073-5\n' > "$dropin"
  systemctl --user daemon-reload
  systemctl --user restart chronogestalt.service
  expect_protocol http://127.0.0.1:8765/api/protocol
  cp "$repo/deploy/mainweb-chronogestalt-route.ts" "$route"
  mv "$app/.next" "$old"
  mv "$stage" "$app/.next"
  sudo systemctl restart mainweb.service
  expect_protocol http://127.0.0.1:8000/chronogestalt/api/protocol
  test "$(curl -sL -o /dev/null -w '%{http_code}' http://127.0.0.1:8000/chronogestalt/inspector/manifest.json)" = 404
  test "$(curl -sL -o /dev/null -w '%{http_code}' http://127.0.0.1:8000/chronogestalt/preview-073-5/release.json)" = 404
  curl -fsSL -o /dev/null http://127.0.0.1:8000/
  curl -fsSL -o /dev/null http://127.0.0.1:8000/projects/cookwhat
  trap - ERR
  ;;
rollback)
  if test -f "$old/BUILD_ID"; then
    test "$(cat "$old/BUILD_ID")" = "$(cat "$backup/BUILD_ID.before")"
    if test -d "$app/.next"; then
      test "$(cat "$app/.next/BUILD_ID")" = "$(cat "$backup/BUILD_ID.after")"
      mv "$app/.next" "$app/.next.rollback-v0735-$(date +%Y%m%d-%H%M%S)"
    fi
    mv "$old" "$app/.next"
    sudo systemctl restart mainweb.service
  fi
  cp "$backup/route.ts.before" "$route"
  cp "$backup/72-preview.conf.before" "$dropin"
  systemctl --user daemon-reload
  systemctl --user restart chronogestalt.service
  curl -fsSL --retry 5 --retry-connrefused http://127.0.0.1:8000/chronogestalt/api/protocol
  test "$(curl -sL -o /dev/null -w '%{http_code}' http://127.0.0.1:8000/chronogestalt/inspector/manifest.json)" = 404
  ;;
*) echo 'Usage: preview-073-5.sh stage|activate|rollback' >&2; exit 2;;
esac
