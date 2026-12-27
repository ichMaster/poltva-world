#!/bin/bash
# Lets macOS start the world at login and again after a crash: tools/autostart.sh on | off | restart | status
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD
label=local.poltva-world
plist=$HOME/Library/LaunchAgents/$label.plist
domain=gui/$(id -u)
log=$root/state/world.log

running() { launchctl print "$domain/$label" >/dev/null 2>&1; }

stop() {
  running || return 0
  launchctl bootout "$domain/$label" 2>/dev/null || true
  for _ in $(seq 60); do running || return 0; sleep 0.5; done
  echo "The world does not stop, see: launchctl print $domain/$label" >&2; exit 1
}

start() {
  launchctl bootstrap "$domain" "$plist"
  port=$(sed -n 's/^port = \([0-9]*\).*/\1/p' world.toml)
  for _ in $(seq 40); do
    curl -fs -o /dev/null "http://127.0.0.1:$port/api/state" && { echo "The world is running: http://127.0.0.1:$port"; return 0; }
    sleep 0.5
  done
  echo "The page does not answer yet. The log: $log" >&2; exit 1
}

case "${1:-}" in
  on)
    [ -x .venv/bin/python ] || uv sync
    mkdir -p state "$HOME/Library/LaunchAgents"
    stop
    # a world that was started by hand holds the port
    port=$(sed -n 's/^port = \([0-9]*\).*/\1/p' world.toml)
    if lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then echo "Port $port is taken. Stop the world that was started by hand first." >&2; exit 1; fi
    rm -f "$plist"
    /usr/libexec/PlistBuddy \
      -c "Add :Label string $label" \
      -c "Add :ProgramArguments array" \
      -c "Add :ProgramArguments:0 string $root/.venv/bin/python" \
      -c "Add :ProgramArguments:1 string -m" \
      -c "Add :ProgramArguments:2 string world" \
      -c "Add :WorkingDirectory string $root" \
      -c "Add :EnvironmentVariables dict" \
      -c "Add :EnvironmentVariables:PYTHONUTF8 string 1" \
      -c "Add :RunAtLoad bool true" \
      -c "Add :KeepAlive bool true" \
      -c "Add :ThrottleInterval integer 30" \
      -c "Add :StandardOutPath string $log" \
      -c "Add :StandardErrorPath string $log" "$plist" >/dev/null
    plutil -lint -s "$plist"
    start ;;
  off) stop; rm -f "$plist"; echo "The world is stopped and no longer starts by itself. What it holds stays in state/." ;;
  restart)
    [ -f "$plist" ] || { echo "Autostart is off. Switch it on with: tools/autostart.sh on" >&2; exit 1; }
    stop; start ;;
  status)
    if running; then launchctl print "$domain/$label" | grep -E '^\s(state|pid|runs|last exit code)' ; else echo "Autostart is off."; fi
    [ -f "$log" ] && tail -5 "$log" || true ;;
  *) echo "tools/autostart.sh on | off | restart | status" >&2; exit 2 ;;
esac
