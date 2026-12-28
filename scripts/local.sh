#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

compose() {
    docker compose -f compose.yaml -f compose.apps.yaml --profile dev "$@"
}

case "${1:-}" in
    api|web) compose up --build -d --wait "$1" ;;
    all) compose up --build -d --wait ;;
    down|ps|logs) compose "$1" ;;
    *) echo "Usage: $0 {api|web|all|down|ps|logs}" >&2; exit 2 ;;
esac
