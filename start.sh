#!/usr/bin/env sh
set -eu

mkdir -p /tmp/tor-data
chown -R debian-tor:debian-tor /tmp/tor-data

echo "Starting Tor client..."
tor -f /etc/tor/torrc &
TOR_PID=$!

cleanup() {
  kill "$TOR_PID" 2>/dev/null || true
}
trap cleanup INT TERM EXIT

attempt=0
until nc -z 127.0.0.1 9050; do
  attempt=$((attempt + 1))
  if [ "$attempt" -ge 90 ]; then
    echo "Tor failed to expose SOCKS port 9050."
    exit 1
  fi
  if ! kill -0 "$TOR_PID" 2>/dev/null; then
    echo "Tor exited before startup completed."
    exit 1
  fi
  sleep 1
done

echo "Tor SOCKS proxy is ready."
exec gosu node node /app/server.js
