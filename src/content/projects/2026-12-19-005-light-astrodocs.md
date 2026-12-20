---
description: "基于 Astro 的文档站脚手架：多项目文档、产品矩阵、Pagefind 搜索，可作 Astro 模板。"
category: Light 底座
tags:
  - "Astro"
  - "文档站"
  - "模板"
cover: /img/projects/light-astrodocs.png
---

## 简介

基于 Astro 的文档站脚手架：多项目文档 · Markdown Content Collections · 产品矩阵 · 全文搜索 · 开箱可静态托管。本站 products.jiangbyte.cn 即基于此模板定制。

## 开箱能力

- **文档**：按「项目 / 分组 / 页面」落盘；产品轨 + 侧栏 + 正文 + 本页目录；单项目时自动隐藏产品轨
- **内容**：Typora 相对图片、同级 `assets/`、Mermaid、KaTeX；正文图片点击预览
- **产品矩阵**：与 docs 一级目录同步；封面、角标、价格 / 协议等走 frontmatter
- **首页**：`home/index.md` 驱动英雄区与 features
- **搜索**：Pagefind 构建期索引；顶栏 Ctrl K
- **工程**：页底更新日期、「编辑此页」、标准错误页；GitHub Actions → Pages

## 技术选型

Astro 7 · Content Collections · Vue · antdv-next · Tailwind v4 · remark-math / rehype-katex / rehype-mermaid · Pagefind。

## 用作模板

```bash
pnpm create astro@latest -- --template jiangfolio/light-astrodocs
```

或 GitHub **Use this template**。详见仓库 README。

## 快速开始

```bash
git clone git@github.com:jiangfolio/light-astrodocs.git
cd light-astrodocs
pnpm install && pnpm dev
```

因配置了 Pages `base`，请打开 http://127.0.0.1:4321/light-astrodocs/ 。

- 在线预览：<https://jiangfolio.github.io/light-astrodocs/>
- 仓库：<https://github.com/jiangfolio/light-astrodocs>
