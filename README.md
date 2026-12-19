# 轻页

一个使用 **Astro、React、TypeScript、Tailwind CSS 和 Vite** 构建的中文 Markdown
博客。站点以静态生成为主，内容、分类、标签、搜索、归档、分页和站点配置均来自本地
文件，适合部署到任意静态托管平台。

## 功能

- Markdown 内容集合与 frontmatter 校验
- 中文文件名自动生成无声调拼音文章 URL
- 中文与英文界面切换，文章内容保持原文
- 文章列表、分类、标签和搜索的真实分页
- 分类与标签自动从 Markdown 内容中收集
- 按文件创建时间生成的历史归档、时间线和热力图
- 无限轮播、置顶和本期推荐的独立控制
- 自动生成的黑白红文章封面
- Markdown 公式、代码高亮、代码复制、脚注和自动目录
- 桌面固定目录与移动端侧边目录
- 移动端搜索弹窗和侧边导航抽屉
- Typora 图片目录兼容
- IconPark 离线图标与自定义 SVG 文件图标
- 站点 Logo、作者、菜单和备案信息统一配置

## 技术栈

| 技术              | 用途                           |
| ----------------- | ------------------------------ |
| Astro             | 页面、路由、内容集合和静态生成 |
| React             | 文章阅读进度条                 |
| TypeScript        | 类型检查                       |
| Tailwind CSS      | 基础样式与客户端组件样式       |
| Vite              | Astro 构建与资源处理           |
| Shiki             | 构建时代码高亮                 |
| KaTeX             | 数学公式渲染                   |
| ESLint / Prettier | 代码检查和格式统一             |
| pnpm              | 依赖与锁文件管理               |

## 字体与许可

站点打包使用的字体均允许商业使用和随静态站点再分发：

| 字体           | 用途       | 许可证  |
| -------------- | ---------- | ------- |
| Source Serif 4 | 西文期刊体 | OFL-1.1 |
| Noto Serif SC  | 中文宋体   | OFL-1.1 |
| JetBrains Mono | 代码等宽体 | OFL-1.1 |
| KaTeX fonts    | 数学公式   | MIT     |

完整版权声明与许可证文本位于 `public/licenses/fonts.html`，并随构建产物部署、从页脚提供入口；纯文本副本保留在 `public/licenses/fonts.txt`。新增或替换字体时，应确认许可允许网页嵌入、商业使用和再分发，并同步保留版权与许可声明。

## 快速开始

需要 Node.js LTS 和 pnpm。

```bash
pnpm install
pnpm dev
```

浏览器打开终端显示的本地地址。完整渲染样稿位于：

```text
/posts/markdown-showcase/
```

## 常用命令

| 命令                | 用途                                 |
| ------------------- | ------------------------------------ |
| `pnpm dev`          | 启动开发服务                         |
| `pnpm build`        | 生成静态站点到 `dist/`               |
| `pnpm preview`      | 预览构建结果                         |
| `pnpm check`        | 检查 Astro 内容和 TypeScript         |
| `pnpm test`         | 运行 slug 与界面翻译测试             |
| `pnpm lint`         | 运行 ESLint                          |
| `pnpm format`       | 用 Prettier 写入统一格式             |
| `pnpm format:check` | 检查格式但不修改文件                 |
| `pnpm validate`     | 依次检查类型、测试、代码、格式并构建 |

## 项目结构

```text
src/
├── components/        # 页面组件、轮播、分页、目录和自动封面
├── config/site.ts     # 站点、Logo、作者、菜单和页脚配置
├── content/
│   ├── blog/          # 文章 Markdown 与图片
│   └── pages/         # 独立页面 Markdown
├── icons/             # 自定义 SVG 图标
├── layouts/           # 公共页面布局
├── lib/               # 文章、分类与标签工具
├── pages/             # Astro 路由
└── styles/global.css  # 全站样式
```

## 编写文章

在 `src/content/blog/` 中新建 Markdown 文件。文件名决定文章地址，例如
`hello-world.md` 对应 `/posts/hello-world/`，`用 Astro 搭博客.md` 自动对应
`/posts/yong-astro-da-bo-ke/`。

```md
---
title: 文章标题
description: 文章摘要
category: 工程实践
tags:
  - Astro
  - Markdown
cover: /images/example.svg
coverAlt: 封面说明
carousel: false
pinned: false
featured: false
draft: false
---

# 文章标题

正文……
```

### Frontmatter

| 字段          | 必填 |  默认值  | 说明                         |
| ------------- | :--: | :------: | ---------------------------- |
| `title`       |  是  |    -     | 文章标题                     |
| `description` |  否  | 自动概述 | 列表摘要和页面描述           |
| `category`    |  是  |    -     | 分类名称，直接从文章内容收集 |
| `tags`        |  否  |   `[]`   | 标签列表                     |
| `cover`       |  否  | 自动生成 | 指定封面图片路径             |
| `coverAlt`    |  否  |    -     | 指定封面的替代文本           |
| `carousel`    |  否  | `false`  | 是否进入首页顶部轮播         |
| `pinned`      |  否  | `false`  | 是否在文章列表置顶           |
| `featured`    |  否  | `false`  | 是否标记为“本期推荐”         |
| `slug`        |  否  | 自动生成 | 覆盖自动生成的拼音 URL       |
| `draft`       |  否  | `false`  | 草稿不会进入列表或构建结果   |

博客不维护 `publishedAt`、`updatedAt` 或手写 `order`。普通列表按 Markdown 文件的
实际创建时间倒序排列；系统无法提供创建时间时使用最后修改时间。归档页的时间线和
热力图也读取同一份文件时间。

`description` 缺失或只有空白时，构建时会移除正文中的 Markdown 标记并截取前 160 个
字符作为概述。文章列表、轮播、归档和文章头部只显示一行，过长内容使用省略号。

### 轮播、置顶与推荐

三个字段互相独立，可以同时启用：

- `carousel: true`：加入首页轮播，不决定轮播内的顺序。
- `pinned: true`：在首页、分类、标签和搜索列表中优先显示。
- `featured: true`：显示“本期推荐”；轮播中优先展示，但不会自动加入轮播。

多个 `featured` 文章都会显示推荐标记。轮播内部先显示推荐文章，其余文章按文件创建
时间排列。

### 自动拼音 URL

文章 slug 默认从文件名主体生成：中文转换为无声调拼音，英文保持小写，数字保留，
空格与标点统一转为连字符。现有英文文件名对应的地址不会变化，这个过程也不会重命名
Markdown 文件。

`slug` frontmatter 可以覆盖自动结果，但只能使用小写字母、数字和单个连字符。不同文章
生成相同 slug 或无法从文件名得到 slug 时，构建会直接停止并指出冲突文件。

### 中英文界面

桌面页头和移动端抽屉提供“中 / EN”界面切换。语言偏好保存在浏览器中，刷新和跨页面
访问继续使用。切换不会改变 URL，也不会生成 `/en/` 重复页面。

导航、搜索、分页、轮播、归档、目录、复制提示和无障碍标签会切换语言；文章标题、摘要、
正文、分类、标签和关于页正文保持用户原文。未启用 JavaScript 时页面继续完整显示中文。

### 目录与正文排版

正文从二级标题开始，二级和三级标题自动进入目录。桌面目录固定在文章右侧，支持按
章节分组展开和收起；移动端使用悬浮侧边目录。滚动页面时，当前章节会自动激活。

正文采用论文式排版，支持：

- 中文宋体、首行缩进和自然换行
- 章节自动编号
- 三线表和列对齐
- 标题栏代码块、行高亮和一键复制
- 本地图片、图注、数学公式和脚注
- 长网址按域名、路径与查询参数断行

## Typora 图片目录

以下保存方式均可直接用于文章：

- 当前文件夹：`./image.png`
- 共享资源目录：`./assets/image.png`
- 文章专属目录：`./${filename}.assets/image.png`
- 内容目录下根路径：`/assets/image.png`

构建时会自动替换 `${filename}` 和 `$filename`，并转换 Windows 反斜杠路径。
根路径会优先查找文章旁的内容资源；找不到时按 `public/` 下的普通绝对路径处理。
图片应保存在 `src/content/blog/` 或 `public/` 中，不要写入本机绝对路径。

## 内容自动生成

- 分类和标签直接从已发布 Markdown 中收集，无需维护配置文件。
- 分类地址为 `/category/<分类>/`。
- 标签地址为 `/tag/<标签>/`。
- 首页与归档列表每页显示 10 篇；文章、分类和标签分页会自动生成。
- 搜索匹配标题、摘要、分类和标签，并支持结果分页。
- 没有 `cover` 的文章会根据标题和分类生成不同的黑白红 SVG 封面。

## 独立页面

独立页面内容位于：

```text
src/content/pages/about.md
src/content/pages/resume.md
```

页面路由只负责读取内容、设置元信息并套用站点布局。`resume.md` 在 frontmatter 中使用
`resume: true` 标记为简历页，简历页不显示章节序号和段落首行缩进。修改页面内容时直接
编辑对应的 Markdown 文件即可；Markdown 渲染链保留原生 HTML，可按需在文件中自行嵌入
HTML 片段。

## 站点配置

所有站点级配置位于 `src/config/site.ts`。

### Logo 与作者

```ts
logo: {
  text: '轻',
  image: '',
  favicon: '/favicon.svg',
},
author: {
  name: '轻页',
  avatarText: '轻',
  avatarImage: '',
  bio: '个人简介',
},
```

`logo.image` 或 `author.avatarImage` 留空时使用对应文字。

### 自定义菜单与图标

`site.menu` 支持任意多级 `children`。图标有两种离线配置方式：

```ts
// IconPark
icon: { type: 'iconpark', name: 'github' }

// 项目内 SVG 文件
icon: { type: 'file', path: 'src/icons/gitee.svg' }
```

图标会在构建时转成内联 SVG，不会在运行时请求在线图标服务。

### 页脚与备案

`site.footer` 可配置：

- 版权
- ICP 备案号和跳转地址
- 公安备案号、跳转地址和图标

桌面端版权在左，备案信息成组在右；小屏幕统一居中排列。备案号留空时不会生成入口。

## 部署

执行：

```bash
pnpm validate
pnpm build
```

部署 `dist/` 到任意支持静态站点的托管平台即可。项目不依赖服务端运行时。

## License

本项目基于 [MIT License](./LICENSE) 开源。
