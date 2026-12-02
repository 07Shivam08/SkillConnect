#!/usr/bin/env bash
# Stops the services started by start-backend.sh
cd "$(dirname "$0")/../backend/logs" 2>/dev/null || { echo "Nothing to stop."; exit 0; }
for f in *.pid; do
  [ -f "$f" ] && kill "$(cat "$f")" 2>/dev/null && echo "Stopped ${f%.pid}"
  rm -f "$f"
done
