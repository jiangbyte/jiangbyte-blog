---
title: light-gozero
date: '2026-11-24'
description: 基于 go-zero 的国密友好全栈脚手架：组织权限、登录审计、门户端与可扩展业务服务。
tags:
  - Go
  - go-zero
  - Vue
  - GORM
  - 国密
categories:
  - 项目
---
- 仓库：<https://github.com/jiangfolio/light-gozero>

**light-gozero** 是基于 go-zero 的国密友好全栈脚手架：组织与权限、登录与审计、国密传输、可扩展业务服务，以及门户端公开站点。Apache-2.0。

相对「从零搭 RBAC + 前后端」，这里把账号体系、资源树、审计与门户拆成可复用底座；相对大型商业低代码平台，保持 goctl 约定与可审计的源码形态，方便按业务继续长。

```mermaid
flowchart TB
  admin["Admin 管理端"]
  portal["Portal 门户端"]
  system["system 服务"]
  demo["demoservice 示例"]
  common["common 公共能力"]
  db["MySQL"]
  redis["Redis"]
  admin --> system
  portal --> system
  system --> common
  demo --> common
  system --> db
  system --> redis
```

## 界面预览

### 管理端

<table>
  <tr>
    <td width="50%"><img src="./assets/light-gozero/login.png" alt="登录页" /></td>
    <td width="50%"><img src="./assets/light-gozero/home.png" alt="首页" /></td>
  </tr>
  <tr>
    <td align="center">登录页</td>
    <td align="center">首页</td>
  </tr>
  <tr>
    <td width="50%"><img src="./assets/light-gozero/user.png" alt="用户管理" /></td>
    <td width="50%"><img src="./assets/light-gozero/role.png" alt="角色管理" /></td>
  </tr>
  <tr>
    <td align="center">用户管理</td>
    <td align="center">角色管理</td>
  </tr>
  <tr>
    <td width="50%"><img src="./assets/light-gozero/oper-log.png" alt="操作日志" /></td>
    <td width="50%"></td>
  </tr>
  <tr>
    <td align="center">操作日志</td>
    <td></td>
  </tr>
</table>

### 门户端

<table>
  <tr>
    <td width="50%"><img src="./assets/light-gozero/portal-home.png" alt="门户首页" /></td>
    <td width="50%"><img src="./assets/light-gozero/portal-profile.png" alt="个人中心" /></td>
  </tr>
  <tr>
    <td align="center">门户首页</td>
    <td align="center">个人中心</td>
  </tr>
</table>

## 特性

- **账号与登录**：验证码、失败锁定、密码策略、会话踢出；传输国密密文，存储 bcrypt；Redis 不透明 Token
- **组织与权限**：资源树（目录 / 菜单 / 按钮）、RBAC、数据范围
- **系统管理**：组织、用户、角色、资源、字典、动态配置、通知公告
- **门户端**：公开站点 + 自助注册 + 个人中心；独立 `biz_user` 体系
- **审计**：登录日志、操作日志、中文摘要、敏感字段脱敏
- **运行时防护**：公开接口限流；请求体积 / 超时 / 熔断；批量上限

## 技术栈

- 后端：Go · go-zero · GORM / MySQL · Redis
- 前端：Vue 3 · TypeScript · Vite · Pinia · antdv-next（管理端 + 门户端，pnpm workspace）
- 约定：`.api` → goctl → logic
