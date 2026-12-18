#!/usr/bin/env bash
# 自动提交当前改动、推送当前分支，然后构建并部署。
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

bash scripts/git-push.sh

echo "==> pnpm run deploy"
pnpm run deploy
