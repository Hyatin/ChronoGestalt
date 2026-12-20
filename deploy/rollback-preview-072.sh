#!/usr/bin/env bash
set -euo pipefail
app=/opt/mainweb/cookwhat-1.3.0-752085c-562cb6aa4082
backup="$HOME/Mainweb/backup/chronogestalt-v072-20261221"
old="$app/.next.bak-chronogestalt-v072-20261221"
route="$app/src/app/chronogestalt/[[...path]]/route.ts"
dropin="$HOME/.config/systemd/user/chronogestalt.service.d/72-preview.conf"
export XDG_RUNTIME_DIR="/run/user/$(id -u)" DBUS_SESSION_BUS_ADDRESS="unix:path=/run/user/$(id -u)/bus"
test "$(cat "$old/BUILD_ID")" = "$(cat "$backup/BUILD_ID.before")"
test "$(cat "$app/.next/BUILD_ID")" = "$(cat "$backup/BUILD_ID.after")"
test -f "$dropin"
stamp=$(date +%Y%m%d-%H%M%S)
mv "$app/.next" "$app/.next.rollback-v072-$stamp"
mv "$old" "$app/.next"
cp "$backup/route.ts.before" "$route"
sudo -n systemctl restart mainweb.service
mv "$dropin" "$backup/72-preview.conf.rollback-$stamp"
systemctl --user daemon-reload
systemctl --user restart chronogestalt.service
curl -fsSL --retry 5 --retry-connrefused http://127.0.0.1:8000/chronogestalt/api/health
test "$(curl -sL -o /dev/null -w '%{http_code}' http://127.0.0.1:8000/chronogestalt/inspector/manifest.json)" = 404
test "$(curl -sL -o /dev/null -w '%{http_code}' http://127.0.0.1:8000/chronogestalt/candidate/v072/manifest.json)" = 404
curl -fsSL -o /dev/null http://127.0.0.1:8000/
curl -fsSL -o /dev/null http://127.0.0.1:8000/projects/cookwhat
echo 'R0-safe rollback complete; verify HTTPS separately.'
