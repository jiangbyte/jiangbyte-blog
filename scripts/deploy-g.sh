#!/usr/bin/env bash
# 自动提交当前改动、推送当前分支，然后构建并部署。
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "error: 当前目录不是 Git 仓库。" >&2
  exit 1
fi

branch="$(git symbolic-ref --quiet --short HEAD || true)"
if [[ -z "$branch" ]]; then
  echo "error: 当前处于 detached HEAD，无法确定要推送的分支。" >&2
  exit 1
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "==> git add -A"
  git add -A

  commit_message="${DEPLOY_COMMIT_MESSAGE:-chore: deploy site}"
  echo "==> git commit: ${commit_message}"
  git commit -m "$commit_message"
else
  echo "==> 工作区干净，跳过提交"
fi

echo "==> git push"
if git rev-parse --abbrev-ref --symbolic-full-name '@{upstream}' >/dev/null 2>&1; then
  git push
else
  git push --set-upstream origin "$branch"
fi

echo "==> pnpm run deploy"
pnpm run deploy
