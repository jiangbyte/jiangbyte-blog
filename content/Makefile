CONTENT_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
PROJECT_ROOT := $(abspath $(CONTENT_DIR)/..)
NEW_POST_SCRIPT := $(PROJECT_ROOT)/scripts/new-post.mjs
ARGS ?=
COMMIT_MESSAGE ?= chore: deploy site

.DEFAULT_GOAL := help
.PHONY: post git deploy deploy-g help

post:
	node "$(NEW_POST_SCRIPT)" "$(PROJECT_ROOT)"

git:
	cd "$(PROJECT_ROOT)" && DEPLOY_COMMIT_MESSAGE="$(COMMIT_MESSAGE)" bash scripts/git-push.sh

deploy:
	@if [ "$(ARGS)" = "-g" ]; then \
		cd "$(PROJECT_ROOT)" && DEPLOY_COMMIT_MESSAGE="$(COMMIT_MESSAGE)" pnpm run deploy-g; \
	else \
		cd "$(PROJECT_ROOT)" && pnpm run deploy; \
	fi

deploy-g:
	cd "$(PROJECT_ROOT)" && DEPLOY_COMMIT_MESSAGE="$(COMMIT_MESSAGE)" pnpm run deploy-g

help:
	@printf '%s\n' \
		'Usage:' \
		'  cd content && make post                Interactively create a new blog post' \
		'  cd content && make git                 Stage, commit, and push repository changes' \
		'  cd content && make deploy              Build and deploy without Git operations' \
		'  cd content && make deploy-g            Commit, push, then build and deploy' \
		'  cd content && make deploy ARGS=-g      Same as "make deploy-g"' \
		'  cd content && make                     Show this help' \
		'  cd content && make help                Show this help' \
		'' \
		'The post wizard asks for a title, then lets you visually choose a' \
		'directory under content/blog and an existing blog category,' \
		'or add a new category. Use Up/Down or j/k and Enter to confirm.' \
		'' \
		'Override the commit message with COMMIT_MESSAGE="..."'
