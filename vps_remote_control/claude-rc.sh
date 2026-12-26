#!/usr/bin/env bash
# Usage: bash claude-rc.sh check | install [workdir] | status | uninstall
# Keeps `claude remote-control` running in tmux, supervised by systemd.
set -uo pipefail
NAME=claude-rc
LOOP="$HOME/.local/bin/claude-rc-loop"
WORK="${2:-$HOME/claude-work}"
TM=(tmux -L "$NAME")
if [ "$(id -u)" = 0 ]; then
  UNIT=/etc/systemd/system/$NAME.service; SC=(systemctl); WANTED=multi-user.target
else
  UNIT="$HOME/.config/systemd/user/$NAME.service"; SC=(systemctl --user); WANTED=default.target
  export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"
fi
export PATH="$HOME/.local/bin:$PATH"

check() {
  local bad=0
  echo "user: $(id -un)"
  for c in tmux systemctl claude; do
    if command -v $c >/dev/null; then echo "OK   $c: $(command -v $c)"; else echo "MISSING  $c"; bad=1; fi
  done
  command -v claude >/dev/null && {
    echo "version: $(claude --version 2>/dev/null)"
    if env -u CLAUDE_CODE_OAUTH_TOKEN -u ANTHROPIC_API_KEY -u ANTHROPIC_AUTH_TOKEN claude auth status >/dev/null 2>&1
    then echo "OK   signed in"; else echo "NOT SIGNED IN  -> run: claude auth login"; bad=1; fi; }
  echo "existing remote-control processes:"; pgrep -af 'claude (remote-control|rc)( |$)' || echo "  none"
  echo "existing tmux sessions:"; tmux ls 2>/dev/null || echo "  none"
  [ -e "$UNIT" ] && echo "existing service: $UNIT" || echo "existing service: none"
  return $bad
}

install_all() {
  check || { echo; echo "Fix the lines above, then run install again. Nothing was changed."; exit 1; }
  if [ ! -e "$UNIT" ] && pgrep -f 'claude (remote-control|rc)( |$)' >/dev/null; then
    echo "Remote Control already runs outside this service. Stop it first. Nothing was changed."; exit 1
  fi
  mkdir -p "$WORK" "$(dirname "$LOOP")" "$(dirname "$UNIT")"
  WORK=$(cd "$WORK" && pwd)
  [ "$WORK" != "$HOME" ] || { echo "Choose a folder other than the home folder: its trust choice is not saved."; exit 1; }
  local cb tb; cb=$(command -v claude); tb=$(command -v tmux)
  cat > "$LOOP" <<EOF
#!/usr/bin/env bash
# Remote Control needs the claude.ai login; keys and setup tokens block it.
unset ANTHROPIC_API_KEY ANTHROPIC_AUTH_TOKEN CLAUDE_CODE_OAUTH_TOKEN
export PATH="$(dirname "$cb"):\$PATH"
cd "$WORK" || exit 1
wait=5
while :; do
  start=\$(date +%s)
  "$cb" remote-control --name "$(hostname)"
  code=\$?
  if [ \$((\$(date +%s) - start)) -gt 120 ]; then wait=5; fi
  echo "[\$(date '+%F %T')] stopped (exit \$code), restarting in \${wait}s"
  sleep \$wait
  wait=\$((wait * 2)); [ \$wait -gt 300 ] && wait=300
done
EOF
  chmod 700 "$LOOP"
  cat > "$UNIT" <<EOF
[Unit]
Description=Claude Code Remote Control in tmux
After=network-online.target
Wants=network-online.target
StartLimitIntervalSec=0

[Service]
Type=forking
Environment=HOME=$HOME
Environment=TERM=xterm-256color
Environment=SHELL=/bin/bash
ExecStart=$tb -L $NAME new-session -d -s $NAME -x 160 -y 50 "$LOOP"
ExecStop=$tb -L $NAME kill-server
Restart=always
RestartSec=10

[Install]
WantedBy=$WANTED
EOF
  if [ "$(id -u)" != 0 ]; then
    loginctl enable-linger "$(id -un)" 2>/dev/null || sudo loginctl enable-linger "$(id -un)" ||
      echo "WARNING: linger not enabled; the service will not survive logout or reboot."
  fi
  "${SC[@]}" daemon-reload && "${SC[@]}" enable "$NAME" && "${SC[@]}" restart "$NAME" || exit 1
  sleep 8; status
  echo; echo "First time only: attach and answer the trust / enable questions with y:"
  echo "  tmux -L $NAME attach -t $NAME      (leave with Ctrl+b then d)"
}

status() {
  echo "enabled: $("${SC[@]}" is-enabled $NAME 2>&1)   active: $("${SC[@]}" is-active $NAME 2>&1)"
  [ "$(id -u)" = 0 ] || echo "linger: $(loginctl show-user "$(id -un)" -p Linger --value 2>&1)"
  "${TM[@]}" ls 2>&1
  pgrep -af 'claude (remote-control|rc)( |$)' || echo "claude remote-control: NOT running"
  echo "--- screen ---"; "${TM[@]}" capture-pane -p -t $NAME 2>/dev/null | grep -v '^ *$' | tail -15
}

uninstall() {
  "${SC[@]}" disable --now "$NAME"; rm -f "$UNIT" "$LOOP" || exit 1; "${SC[@]}" daemon-reload
  echo "Removed the service and loop. Kept the work folder and the Claude login."
}
case "${1:-}" in check) check;; install) install_all;; status) status;; uninstall) uninstall;; *) sed -n 2,3p "$0"; exit 2;; esac
