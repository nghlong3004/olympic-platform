#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

compose() {
    docker compose -f compose.yaml -f compose.apps.yaml --profile dev "$@"
}

case "${1:-}" in
    api|web) compose up --build -d --wait "$1" ;;
    catalog)
        compose up --build -d --wait api
        compose exec -T api catalog
        ;;
    all) compose up --build -d --wait ;;
    down|ps|logs) compose "$1" ;;
    *) echo "Usage: $0 {api|web|catalog|all|down|ps|logs}" >&2; exit 2 ;;
esac
