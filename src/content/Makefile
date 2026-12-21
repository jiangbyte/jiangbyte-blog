CONTENT_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
PROJECT_ROOT := $(abspath $(CONTENT_DIR)/../..)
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
		'  cd src/content && make post            Interactively create a new blog post' \
		'  cd src/content && make git             Stage, commit, and push repository changes' \
		'  cd src/content && make deploy          Build and deploy without Git operations' \
		'  cd src/content && make deploy-g        Commit, push, then build and deploy' \
		'  cd src/content && make deploy ARGS=-g  Same as "make deploy-g"' \
		'  cd src/content && make                 Show this help' \
		'  cd src/content && make help            Show this help' \
		'' \
		'The post wizard asks for a title, then opens a directory menu for' \
		'src/content/blog. Use Up/Down or j/k to move and Enter to confirm.' \
		'' \
		'Override the commit message with COMMIT_MESSAGE="..."'
