---
title: AgentDeck
date: '2026-11-20'
description: 跨平台基础设施管理面板：主机、进程、任务、终端、磁盘与防火墙，Gin + SQLite + Vue3 单可执行文件。
tags:
  - Go
  - Gin
  - Vue
  - SQLite
  - 运维
categories:
  - 项目
---
- 仓库：<https://github.com/jiangfolio/AgentDeck>

**AgentDeck** 是基础设施管理面板：在浏览器里看资源、管进程和计划任务、改防火墙、看磁盘。Gin + SQLite + Vue3，前端打进同一个可执行文件，拷到机器上就能跑。Apache-2.0。

相对「SSH 登录再敲一堆命令」，面板把常用运维动作收拢到一处；相对大型监控套件，目标是单机 / 少量主机自用，不堆依赖。

```mermaid
flowchart LR
  browser["浏览器"]
  deck["AgentDeck 单文件"]
  sqlite["SQLite"]
  host["本机 / SSH 主机"]
  browser --> deck
  deck --> sqlite
  deck --> host
```

## 界面预览

<table>
  <tr>
    <td width="50%"><img src="./assets/agent-deck/home.png" alt="首页" /></td>
    <td width="50%"><img src="./assets/agent-deck/monitor.png" alt="监控" /></td>
  </tr>
  <tr>
    <td align="center">首页</td>
    <td align="center">监控</td>
  </tr>
  <tr>
    <td width="50%"><img src="./assets/agent-deck/process.png" alt="进程管理" /></td>
    <td width="50%"><img src="./assets/agent-deck/disk.png" alt="磁盘管理" /></td>
  </tr>
  <tr>
    <td align="center">进程管理</td>
    <td align="center">磁盘管理</td>
  </tr>
</table>

## 特性

- **主机概况**：系统信息、CPU、内存、交换区、磁盘占用
- **实时监控**：负载、CPU、内存、磁盘 IO、网卡流量与吃 CPU 的进程（曲线只留在页面，不落库）
- **进程**：父子关系展开，可结束进程或进程树；详情含内存、打开文件、环境变量与网络连接
- **定时任务 / 开机自启**：命令用编辑器编写，可先试运行
- **脚本库**：分组管理；本机或 SSH 主机执行，交互式注入终端
- **终端**：本机多标签 PTY；SSH 主机与分组、快速命令注入
- **磁盘 / 文件**：分区容量；浏览目录、上传下载、回收站与 Monaco 在线编辑
- **防火墙**：Linux ufw / Windows 系统防火墙规则管理
- **应用市场**：离线绿色包目录启停
- **单文件运行**：SQLite 放在可执行文件旁；登录 Cookie 会话，登录请求走国密

## 技术栈

- 服务：Go · Gin · GORM · SQLite · gopsutil · WebSocket / PTY / SSH
- 页面：Vue 3 · TypeScript · Vite · antdv-next · Tailwind · ECharts · xterm.js
