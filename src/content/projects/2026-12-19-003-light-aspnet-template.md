---
description: '可扩展的 ASP.NET Core 项目模板：Clean Architecture、模块化分包、统一响应包络、EF Core MySQL 与 local / S3 文件直传。'
category: Light 模板
tags:
  - 'ASP.NET'
  - 'Clean Architecture'
  - '项目模板'
cover: ./assets/light-aspnet-template.png
---

## 简介

`light-aspnet-template` 是面向 .NET 技术栈的可扩展 **ASP.NET Core 项目模板**。项目采用 Clean Architecture 分层与模块化纵向分包，开箱提供统一响应、Swagger、健康检查、文件上传、EF Core 和集成测试。

模板的重点不是堆叠示例业务，而是把成规模项目需要的工程边界、目录约定和横切能力先搭好。

## 核心能力

| 能力       | 说明                                                                              |
| ---------- | --------------------------------------------------------------------------------- |
| 开箱运行   | `make restore && make dev`；Swagger、健康检查、Demo 与文件上传可直接体验          |
| 统一包络   | HTTP JSON 统一 `{ code, message, data }`，覆盖成功、校验失败、业务错误、404 / 405 |
| 文件引擎   | `local` / `s3` 可切换；S3 使用预签名直传，文件字节不经过应用服务器                |
| 持久化     | EF Core + Pomelo MySQL，内置 `AppDbContext` 与初始迁移                            |
| 分层与模块 | Api / Application / Domain / Infrastructure 四层，业务按模块与子模块纵向对齐      |
| 扩展插槽   | Redis 缓存、消息队列、前端客户端与 Options / DI 接线位置已预留                    |

## Clean Architecture

```text
light-aspnet-template/
├── src/
│   ├── Light.Api/                宿主、中间件、过滤器、Controller
│   ├── Light.Application/        用例服务、DTO、接口
│   ├── Light.Domain/             领域异常、常量、实体
│   └── Light.Infrastructure/     EF Core、文件存储、缓存与消息预留
├── tests/Light.Api.Tests/        集成测试
└── frontend/                     OpenAPI client 前端预留
```

依赖方向保持单向：Api 依赖 Application 与 Infrastructure；Infrastructure 依赖 Application 与 Domain；Application 只依赖 Domain。

## API 约定

业务接口统一返回：

```json
{ "code": 0, "message": "ok", "data": {} }
```

字段使用下划线命名，边界数字使用数字字符串；查询走 query，提交走 body。Controller 返回 `ApiResponse.Ok(...)` 或抛出 `BizException`。

文件上传采用 prepare / direct / complete 三步协议，同时覆盖本地直传与 S3 预签名；下载接口返回文件流，不使用 JSON 包络。

## 技术选型

- 运行时：.NET 10 · ASP.NET Core
- ORM：EF Core · Pomelo MySQL
- 文件存储：本地磁盘 / S3 · MinIO
- 接口文档：Swashbuckle · Swagger UI
- 测试：xUnit · `Microsoft.AspNetCore.Mvc.Testing`
- 工程：.NET Solution · Makefile · Docker Compose

## 快速开始

需要 .NET SDK 10+ 与 Make；MySQL 用于迁移和持久化，但健康检查、Demo 与本地文件能力可以先行体验。

```bash
git clone git@github.com:jiangfolio/light-aspnet-template.git
cd light-aspnet-template
make restore
make dev
```

| 地址                                   | 说明       |
| -------------------------------------- | ---------- |
| http://127.0.0.1:5080/swagger          | Swagger UI |
| http://127.0.0.1:5080/api/v1/health    | 健康检查   |
| http://127.0.0.1:5080/api/v1/demo/echo | 约定示例   |

应用数据库迁移：

```bash
make migrate
```

## 生产部署

生产环境使用镜像和 Compose，不以 Makefile 作为部署入口：

```bash
docker compose -f compose.prod.yml up -d --build
```

生产配置应设置 `ASPNETCORE_ENVIRONMENT=Production`、`App__Debug=false`，并通过编排或密钥管理注入数据库、S3 等敏感配置。

## 链接

- 仓库：<https://github.com/jiangfolio/light-aspnet-template>
