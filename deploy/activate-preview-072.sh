#!/usr/bin/env bash
set -euo pipefail
umask 077
repo=$(cd "$(dirname "$0")/.." && pwd)
app=/opt/mainweb/cookwhat-1.3.0-752085c-562cb6aa4082
backup="$HOME/Mainweb/backup/chronogestalt-v072-20261221"
old="$app/.next.bak-chronogestalt-v072-20261221"
stage="$app/.next.cg-v072"
route="$app/src/app/chronogestalt/[[...path]]/route.ts"
dropin="$HOME/.config/systemd/user/chronogestalt.service.d/72-preview.conf"
export XDG_RUNTIME_DIR="/run/user/$(id -u)" DBUS_SESSION_BUS_ADDRESS="unix:path=/run/user/$(id -u)/bus"
test "$(cat "$app/.next/BUILD_ID")" = "$(cat "$backup/BUILD_ID.before")"
test ! -e "$old" && test ! -e "$dropin"
test -f "$stage/BUILD_ID" && test -f "$repo/data/preview-072/release.json"
cmp "$route" "$backup/route.ts.before"
cp "$stage/BUILD_ID" "$backup/BUILD_ID.after"
mkdir -p "$(dirname "$dropin")"
cp "$repo/deploy/chronogestalt-preview-072.conf" "$dropin"
rollback_on_error(){
  if test -f "$old/BUILD_ID" && test -f "$app/.next/BUILD_ID"; then bash "$repo/deploy/rollback-preview-072.sh"; else
    if test -d "$old" && test ! -e "$app/.next"; then mv "$old" "$app/.next"; sudo -n systemctl restart mainweb.service; fi
    cp "$backup/route.ts.before" "$route"
    mv "$dropin" "$backup/72-preview.conf.failed-$(date +%Y%m%d-%H%M%S)"
    systemctl --user daemon-reload
    systemctl --user restart chronogestalt.service
  fi
}
trap rollback_on_error ERR
systemctl --user daemon-reload
systemctl --user restart chronogestalt.service
curl -fsS --retry 5 --retry-connrefused http://127.0.0.1:8765/api/protocol | node -e 'let s="";process.stdin.on("data",c=>s+=c);process.stdin.on("end",()=>{if(JSON.parse(s).version!=="0.7.2-preview.1")process.exit(1)})'
test "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8765/candidate/v072/manifest.json)" = 404
cp "$repo/deploy/mainweb-chronogestalt-route.ts" "$route"
mv "$app/.next" "$old"
mv "$stage" "$app/.next"
sudo -n systemctl restart mainweb.service
curl -fsSL --retry 5 --retry-connrefused http://127.0.0.1:8000/chronogestalt/api/protocol | node -e 'let s="";process.stdin.on("data",c=>s+=c);process.stdin.on("end",()=>{if(JSON.parse(s).version!=="0.7.2-preview.1")process.exit(1)})'
test "$(curl -sL -o /dev/null -w '%{http_code}' http://127.0.0.1:8000/chronogestalt/inspector/manifest.json)" = 404
test "$(curl -sL -o /dev/null -w '%{http_code}' http://127.0.0.1:8000/chronogestalt/candidate/v072/manifest.json)" = 404
curl -fsSL -o /dev/null http://127.0.0.1:8000/
curl -fsSL -o /dev/null http://127.0.0.1:8000/projects/cookwhat
trap - ERR
echo 'Preview activated at loopback; public HTTPS verification required.'
