#!/bin/zsh
set -eu
unsetopt xtrace bgnice
cd -- "${0:A:h}"
game_url='http://localhost:8081/?v=40'
config=$(/usr/bin/curl -fsS --max-time 1 http://127.0.0.1:8081/api/config 2>/dev/null || true)
if [[ "$config" == *'"aiAvailable":true'* && "$config" == *'"version":40'* && "$config" == *'"backend":2'* ]]; then
  print -- "游戏与 AI 复盘后台已在运行：$game_url"
  /usr/bin/open "$game_url"
  exit 0
fi
if [[ -n "$config" ]]; then
  print -- '8081 端口上有旧版（或未配置 AI 的）River Lab 后台。'
  read -q 'reply?结束它并启动新版？[y/N] ' || { print; exit 1; }
  print
  for pid in $(/usr/sbin/lsof -t -iTCP:8081 -sTCP:LISTEN); do
    if /bin/ps -o comm= -p "$pid" | /usr/bin/grep -q node; then kill "$pid"; fi
  done
  /bin/sleep .6
fi
node_bin=$(command -v node || true)
if [[ -z "$node_bin" && -x "$HOME/.local/bin/node" ]]; then node_bin="$HOME/.local/bin/node"; fi
if [[ -z "$node_bin" ]]; then print -- '未找到 Node.js，无法启动。'; exit 1; fi
trap 'unset review_key' EXIT
read -rs 'review_key?请输入 API Key（隐藏输入；直接回车则启动仅本地游戏）: '
print
log_file="${TMPDIR:-/tmp}/river-lab-local.log"
if [[ -z "$review_key" ]]; then
  /usr/bin/nohup "$node_bin" local-server.mjs --no-ai > "$log_file" 2>&1 < /dev/null &
else
  REVIEW_API_KEY="$review_key" REVIEW_API_URL='https://llm-proxy.ftai.chat/v1/chat/completions' REVIEW_MODEL='deepseek-flash' /usr/bin/nohup "$node_bin" local-server.mjs > "$log_file" 2>&1 < /dev/null &
fi
backend_pid=$!
unset review_key
disown "$backend_pid" 2>/dev/null || true
for attempt in {1..30}; do
  if ! kill -0 "$backend_pid" 2>/dev/null; then
    print -- "启动失败，可查看日志：$log_file"
    exit 1
  fi
  config=$(/usr/bin/curl -fsS --max-time 1 http://127.0.0.1:8081/api/config 2>/dev/null || true)
  if [[ "$config" == *'"version":40'* && "$config" == *'"backend":2'* ]]; then
    print -- "后台已启动（PID $backend_pid）。"
    print -- "打开：$game_url"
    print -- '可以关闭此窗口；重启电脑后需再次运行启动器。'
    /usr/bin/open "$game_url"
    exit 0
  fi
  /bin/sleep .2
done
kill "$backend_pid" 2>/dev/null || true
print -- "启动超时，可查看日志：$log_file"
exit 1
