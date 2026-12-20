---
description: "基于 go-zero 的代码相似度检测：结构 token · GST+KR · 大批量剪枝 · HTTP/gRPC/CLI。"
category: Light 底座
tags:
  - "相似度"
  - "GST"
  - "go-zero"
cover: /img/projects/light-similarity.png
---

## 简介

基于 go-zero 的代码相似度检测：结构 token · GST + Karp–Rabin · 大批量剪枝 · HTTP + gRPC + CLI。可用于 OJ 查重、作业批改与代码同源分析。

## 功能特性

- **结构 token**：ANTLR Go target；忽略标识符名，保留控制结构 / 运算符 / 字面量类别
- **精比**：Greedy String Tiling + Karp–Rabin（`MinMatch` 默认可配）
- **大批量剪枝**：SourcererCC 风格部分倒排；可选 MinHash + LSH
- **双协议 + CLI**：HTTP `/api/v1/*` + gRPC 同引擎；本地 `compare` / `batch`
- **同步 / 异步**：`POST /compare`；`POST /jobs` + 进度字段；终态 HMAC 回调
- **目录 / 压缩包**：`pkg/ingest` 统一摄入；结果外置落盘（协议只回摘要）
- **多语言**：内置 Java / Python / Go / C / C++；可扩展新语言前端

## 技术选型

Go · go-zero · gRPC · antlr4-go · grammars-v4；算法参考 JPlag 结构 token、Wise GST+KR、SourcererCC。

## 快速开始

```bash
git clone git@github.com:jiangfolio/light-similarity.git
cd light-similarity
make tidy && make build && make build-cli && make run
curl -s localhost:8890/api/v1/health
```

- 仓库：<https://github.com/jiangfolio/light-similarity>
