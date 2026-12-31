#!/bin/sh
# Smoke-test a disposable project without touching local ports or data.
set -eu
cd "$(dirname "$0")/.."
export POSTGRES_PASSWORD="$(openssl rand -hex 24)"
export JWT_SECRET="$(openssl rand -hex 32)"
override=$(mktemp)
project="olymp-test-$(openssl rand -hex 6)"
cat > "$override" <<'YAML'
services:
  db:
    ports: !reset []
  mailpit:
    ports: !override ["127.0.0.1::8080", "127.0.0.1::8025"]
  web:
    ports: !override ["127.0.0.1::80"]
YAML
compose() {
    docker compose -p "$project" -f compose.yaml -f compose.apps.yaml -f "$override" --profile dev "$@"
}
cleanup() {
    compose down -v --rmi local
    rm -f "$override"
}
trap cleanup EXIT

compose up --build -d --wait web
web="http://$(compose port web 80)"
curl -fsS "$web/practice" | grep -q '<title>HUMG Olympic'
curl -fsSI "$web/reader/ocr/worker.min.js" | grep -qi '^content-type: .*javascript'
for language in vie eng; do
    curl -fsS "$web/reader/ocr/lang/$language.traineddata.gz" | gzip -t
done
worker=$(compose exec -T web sh -c 'cd /usr/share/nginx/html && echo assets/pdf.worker*.mjs')
curl -fsSI "$web/$worker" | grep -qi '^content-type: .*javascript'
test "$(curl -s -o /dev/null -w '%{http_code}' "$web/reader/missing")" = 404
test "$(compose ps --services)" = web
compose stop web
compose up --build -d --wait api
curl -fsS "http://$(compose port mailpit 8080)/ready"
test -z "$(compose ps --services web)"
compose exec -T api catalog | grep -q 'Added 6 sets and 30 questions'
compose exec -T api catalog | grep -q 'Added 0 sets and 0 questions'
compose up -d --wait
web="http://$(compose port web 80)"
curl -fsS "$web/api/v1/practice/daily" | grep -q '"id":"catalog-v1-'
curl -fsS "$web/api/v1/auth/register" -H 'Origin: http://localhost:5173' \
    -H 'X-CSRF-Protection: 1' -H 'Content-Type: application/json' \
    -d '{"email":"docker@example.test","password":"Smoke-Test-2026!","displayName":"Docker Test"}'
curl -fsS "http://$(compose port mailpit 8025)/api/v1/messages" | grep -q 'docker@example.test'
