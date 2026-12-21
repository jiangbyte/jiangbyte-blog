---
description: '高性能 FastAPI 项目模板：全 async、统一响应包络、domain 分包、local / S3 文件直传，以及数据库、Redis、MQ、AI 扩展插槽。'
category: Light 模板
tags:
  - 'FastAPI'
  - 'Python'
  - '项目模板'
cover: ./assets/light-fastapi-template.png
---

## 简介

`light-fastapi-template` 是面向 Python 服务的高性能 **FastAPI 项目模板**。项目基线包含全异步请求链路、uvicorn + uvloop + httptools、统一响应包络、文件直传和按 domain 分包的业务结构。

数据库、Redis、MQ、AI 与前端 client 都预留了接入位置，默认保持轻量，不强制绑定具体基础设施。

## 核心能力

| 能力        | 说明                                                             |
| ----------- | ---------------------------------------------------------------- |
| 开箱运行    | 安装依赖后直接 `make dev`；Swagger、健康检查和 Demo 可用         |
| 高性能基线  | Python 3.12+、全 async、ORJSONResponse、uvloop、httptools        |
| 统一包络    | 成功、业务错误、参数校验、404 / 405 与未处理异常使用同一响应结构 |
| 文件引擎    | `local` / `s3` 可切换；S3 预签名直传，字节不经过应用             |
| domain 分包 | `modules/{module}/{sub_module}/`，模块 router 聚合子模块能力     |
| 扩展插槽    | DB / Alembic、Redis、MQ、AI、前端与 lifespan 生命周期接线        |

## 工程结构

```text
light-fastapi-template/
├── backend/
│   ├── app/
│   │   ├── api/               /api/v1 路由挂载
│   │   ├── core/              配置、日志、异常、统一响应、安全
│   │   ├── middleware/        request_id 与耗时
│   │   ├── integrations/      db / redis / mq / ai / storage
│   │   └── modules/           system、demo 及业务模块
│   ├── alembic/               数据库迁移预留
│   └── tests/                 单元与 e2e
├── frontend/                  OpenAPI client 前端预留
├── compose.yml                开发编排
└── compose.prod.yml           生产编排
```

依赖方向为 `modules → core / integrations`，`core` 与 `integrations` 不反向依赖业务模块。

## API 与文件上传

业务接口统一使用：

```json
{ "code": 0, "message": "ok", "data": {} }
```

文件上传采用三步协议：

1. `POST /api/v1/files/prepare` 获取 `upload_url`、请求头和 `object_key`。
2. 客户端 `PUT` 到上传地址；S3 为预签名绝对地址，本地存储为同源直传。
3. `POST /api/v1/files/complete` 完成确认并返回统一文件信息。

S3 需要为 Bucket 配置 CORS；`APP_STORAGE_DRIVER=local|s3` 控制存储驱动。

## 技术选型

- 运行时：Python 3.12+ · FastAPI · uvicorn
- 性能：uvloop · httptools · ORJSONResponse · 全 async
- 配置：pydantic-settings · `.env`
- 存储：本地磁盘 / S3 · MinIO · boto3 预签名
- 测试：pytest · moto S3 e2e
- 部署：Dockerfile · Docker Compose

## 快速开始

```bash
git clone git@github.com:jiangfolio/light-fastapi-template.git
cd light-fastapi-template
make install
make dev
```

| 地址                                | 说明         |
| ----------------------------------- | ------------ |
| http://127.0.0.1:8000/docs          | Swagger      |
| http://127.0.0.1:8000/api/v1/health | 健康检查     |
| http://127.0.0.1:8000/openapi.json  | OpenAPI 文档 |

运行测试：

```bash
make test
make e2e
```

## 生产部署

生产使用多 worker、无 reload 的 uvicorn 镜像：

```bash
docker compose -f compose.prod.yml up -d --build
```

`WEB_CONCURRENCY` 控制 worker 数；生产环境设置 `APP_ENV=production`、`APP_DEBUG=false`，数据库、S3 和模型密钥由编排或密钥管理注入。

## 链接

- 仓库：<https://github.com/jiangfolio/light-fastapi-template>
