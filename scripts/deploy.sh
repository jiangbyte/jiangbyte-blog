#!/usr/bin/env bash
# 构建并 rsync 到远端静态目录。
# 前提：本机 ~/.ssh/config 已配置 Host（默认 jiangbyte）且可用密钥免密登录。
# 密钥 / IP / 用户名不要写进本脚本或提交到仓库。
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

# 可通过环境变量覆盖，例如：
#   DEPLOY_SSH_HOST=myserver DEPLOY_REMOTE_DIR=/opt/nginx-gateway/sites/blog pnpm run deploy
SSH_HOST="${DEPLOY_SSH_HOST:-jiangbyte}"
REMOTE_DIR="${DEPLOY_REMOTE_DIR:-/opt/nginx-gateway/sites/blog}"
DIST_DIR="${DEPLOY_DIST_DIR:-dist}"

if [[ ! -d node_modules ]]; then
  echo "==> pnpm install"
  pnpm install
fi

echo "==> pnpm build"
pnpm build

if [[ ! -d "$DIST_DIR" ]]; then
  echo "error: 构建产物不存在: $DIST_DIR" >&2
  exit 1
fi

# Astro emits sitemap-index.xml; Bing/common tools often expect /sitemap.xml.
if [[ -f "$DIST_DIR/sitemap-index.xml" && ! -f "$DIST_DIR/sitemap.xml" ]]; then
  cp "$DIST_DIR/sitemap-index.xml" "$DIST_DIR/sitemap.xml"
fi

# 探测 SSH 别名是否可用（失败时给出配置提示，避免直接卡在密码交互）
if ! ssh -o BatchMode=yes -o ConnectTimeout=8 "$SSH_HOST" "true" 2>/dev/null; then
  cat >&2 <<EOF
error: 无法免密连接到 SSH Host「${SSH_HOST}」。

请在本机配置 ~/.ssh/config，例如：

  Host jiangbyte
      HostName 【服务器 IP】
      User root
      IdentityFile ~/.ssh/【你的私钥】
      IdentitiesOnly yes

然后执行: ssh-copy-id -i ~/.ssh/【你的公钥】 jiangbyte
EOF
  exit 1
fi

echo "==> rsync ${DIST_DIR}/ -> ${SSH_HOST}:${REMOTE_DIR}/"
rsync -avz --delete "${DIST_DIR}/" "${SSH_HOST}:${REMOTE_DIR}/"

# Notify Bing (and IndexNow partners) of fresh URLs after deploy.
INDEXNOW_KEY_FILE="${ROOT_DIR}/config/indexnow.key"
if [[ -f "$INDEXNOW_KEY_FILE" ]]; then
  INDEXNOW_KEY="$(tr -d '[:space:]' <"$INDEXNOW_KEY_FILE")"
  if [[ -n "$INDEXNOW_KEY" ]]; then
    echo "==> IndexNow ping (Bing)"
    python3 - "$INDEXNOW_KEY" <<'PY' || true
import json, sys, urllib.request
key = sys.argv[1]
urls = [
    'https://jiangbyte.cn/',
    'https://jiangbyte.cn/posts/',
    'https://jiangbyte.cn/about/',
    'https://jiangbyte.cn/archives/',
    'https://jiangbyte.cn/sitemap-index.xml',
]
body = json.dumps({
    'host': 'jiangbyte.cn',
    'key': key,
    'keyLocation': f'https://jiangbyte.cn/{key}.txt',
    'urlList': urls,
}).encode()
req = urllib.request.Request(
    'https://www.bing.com/indexnow',
    data=body,
    headers={'Content-Type': 'application/json; charset=utf-8'},
    method='POST',
)
try:
    with urllib.request.urlopen(req, timeout=20) as resp:
        print(f'IndexNow HTTP {resp.status}')
except Exception as exc:
    print(f'IndexNow skipped: {exc}', file=sys.stderr)
PY
  fi
fi

echo "==> done"
