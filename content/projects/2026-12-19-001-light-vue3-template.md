---
description: 'Vue 3 前端项目模板：Vite、TypeScript、Pinia、Vue Router、Axios、Tailwind v4 与离线 IconPark，支持 GitHub Template 快速开新项目。'
category: Light 模板
tags:
  - 'Vue 3'
  - 'TypeScript'
  - '前端模板'
cover: ./assets/light-vue3-template.png
---

## 简介

`light-vue3-template` 是可直接开新项目的 **Vue 3 前端模板**。目录与 HTTP 约定对齐 Light 系列管理端骨架，包含登录、受保护路由、Axios 包络处理、开发代理、按域 API 文件与基础布局。

模板不包含 antdv-next 和动态权限，便于按具体业务选择组件库与权限模型。

## 核心能力

| 能力         | 说明                                                           |
| ------------ | -------------------------------------------------------------- |
| Vue 工程基线 | Vue 3 · TypeScript · Vite · 单文件 `tsconfig.json`             |
| 状态与路由   | Pinia · Vue Router · `meta.public` 路由守卫                    |
| 请求封装     | Axios 实例、统一包络、Token 直传、401 清理与跳转               |
| 样式与图标   | Tailwind CSS v4 · IconPark npm 离线图标 · 按需自动导入         |
| 工程规范     | ESLint Flat · Prettier · Vue / Router / Pinia 自动导入         |
| 模板化       | GitHub Template，可直接 Use this template 或通过 `gh` 创建项目 |

## 工程结构

```text
src/
├── api/              按业务域组织的请求函数
├── lib/
│   ├── auth-token.ts
│   └── http/         Axios 实例与拦截器
├── router/           路由、守卫与公开页配置
├── stores/           Pinia 状态
├── layout/           页面布局
├── views/            功能页面
├── components/       通用组件
└── assets/           本地资源
```

## 请求与鉴权约定

- Axios 不设置 `baseURL`，完整 API 路径写在 `src/api/**`。
- 开发环境将 `/api` 代理到 `VITE_PROXY_API`，默认 `http://127.0.0.1:8888`。
- 响应统一为 `{ code, message, data }`；`code === 0` 返回 `data`。
- `code === 401` 时清理 Token 并跳转登录。
- 有 Token 时使用 `Authorization: <token>`，不添加 `Bearer` 前缀。

## 技术选型

- Vue 3.5 · TypeScript 6 · Vite 8
- Pinia · Vue Router · Axios
- Tailwind CSS v4
- unplugin-icons · IconPark 离线 Iconify JSON
- unplugin-auto-import · unplugin-vue-components
- ESLint Flat · Prettier · pnpm 10

## 快速开始

需要 Node.js 20+ 与 pnpm 10。

```bash
git clone git@github.com:jiangbyte/light-vue3-template.git
cd light-vue3-template
pnpm install
pnpm dev
```

浏览器打开 http://127.0.0.1:5173 。登录页提供演示登录，本地写入 Token，不请求后端。

构建与检查：

```bash
pnpm build
pnpm lint
pnpm format:check
```

## 环境变量

| 变量             | 说明            |
| ---------------- | --------------- |
| `VITE_APP_TITLE` | 页面标题        |
| `VITE_DEV_HOST`  | 开发监听地址    |
| `VITE_DEV_PORT`  | 开发端口        |
| `VITE_PROXY_API` | `/api` 代理目标 |

## 创建新项目

```bash
gh repo create my-app --template jiangbyte/light-vue3-template --public --clone
```

也可以直接在 GitHub 仓库页使用 **Use this template**。

## 链接

- 仓库：<https://github.com/jiangbyte/light-vue3-template>
