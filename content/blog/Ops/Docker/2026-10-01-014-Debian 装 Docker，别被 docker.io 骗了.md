---
description: Debian 装 Docker，别混用发行版的 docker.io。先接官方 CE 源，再处理用户组、镜像加速、数据目录和 UFW 管不住映射端口的边界。
category: Docker
tags:
  - Debian
  - Docker CE
  - APT
---

## 源、代号和权限

先配好 [Debian 软件源](../Linux/2026-10-01-017-Debian%20换源，最容易埋下的是混源.md)，再确认发行版代号：

```bash
. /etc/os-release && echo "$VERSION_CODENAME"
# 本文按 trixie 写；bookworm 等把下面 URL 里的代号一并改掉
```

发行版仓库里的 `docker.io` 能跑，但版本和管理源不如官方 CE 清晰。开发机更推荐 **Docker CE + 国内镜像**。

## 先放 GPG 密钥，再接仓库

```bash
sudo apt update
sudo apt install -y ca-certificates curl

sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://mirrors.aliyun.com/docker-ce/linux/debian/gpg \
  -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
```

阿里云 GPG 地址异常时，可以改用 Docker 官方密钥，再继续使用阿里云仓库。密钥和仓库地址是两件事。

## 添加 Docker CE 源

```bash
. /etc/os-release
echo "deb [arch=amd64 signed-by=/etc/apt/keyrings/docker.asc] https://mirrors.aliyun.com/docker-ce/linux/debian ${VERSION_CODENAME} stable" \
  | sudo tee /etc/apt/sources.list.d/docker.list
```

Debian 13 上生效后类似：

```text
deb [arch=amd64 signed-by=/etc/apt/keyrings/docker.asc] https://mirrors.aliyun.com/docker-ce/linux/debian trixie stable
```

## 一次装齐 Engine 和 Compose 插件

```bash
sudo apt update
sudo apt install -y \
  docker-ce \
  docker-ce-cli \
  containerd.io \
  docker-buildx-plugin \
  docker-compose-plugin
```

开机自启并立刻启动：

```bash
sudo systemctl enable --now docker
sudo systemctl status docker --no-pager
```

## 用户组改完必须重新登录

```bash
sudo usermod -aG docker "$USER"
```

组权限不会在现有会话里立即刷新。**注销重登或重启**后再测：

```bash
docker version
docker run --rm hello-world
```

## 镜像加速只解决拉取慢

把加速器写进 daemon 配置（示例为阿里云；也可换中科大、DaoCloud 等）：

```bash
sudo mkdir -p /etc/docker
sudo tee /etc/docker/daemon.json >/dev/null <<'EOF'
{
  "registry-mirrors": [
    "https://docker.m.daocloud.io"
  ],
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "50m",
    "max-file": "3"
  }
}
EOF

sudo systemctl daemon-reload
sudo systemctl restart docker
docker info | grep -A5 'Registry Mirrors'
```

加速器地址会变，以控制台或镜像站文档为准。它只影响拉镜像，不改变容器网络和端口暴露。

## 三项自检

```bash
docker info
docker compose version
docker ps -a
```

数据盘和项目目录分开，方便备份和迁移：

```bash
mkdir -p ~/Workspace/datas
```

MySQL、Redis、对象存储等业务数据优先 bind 到 `~/Workspace/datas/...`。匿名卷最省事，但迁移时最容易找不到。

## UFW 不拦 Docker 发布端口

UFW 默认拒入站，但 **Docker 映射到 `0.0.0.0` 的端口仍可能被局域网访问**。流量走 FORWARD/DNAT，不经过 UFW 的 INPUT。

开发本只想本机用时：

- 映射写成 `-p 127.0.0.1:3306:3306`，或
- 在 `DOCKER-USER` 链限制外网访问（见 XFCE 开发机整理一文中的防火墙小节）

## 最后把安装边界收紧

| 步骤 | 要点                                                    |
| ---- | ------------------------------------------------------- |
| 源   | `mirrors.aliyun.com/docker-ce` + 当前 Debian 代号       |
| 包   | `docker-ce` 及 cli / containerd / buildx / compose 插件 |
| 权限 | 用户进 `docker` 组后重登                                |
| 加速 | `/etc/docker/daemon.json` 的 `registry-mirrors`         |

下一篇用 Docker 在本机落 **Redis + MySQL**（开机自启、数据在 `Workspace/datas`）：[Debian 安装 Redis 和 MySQL](../Linux/2026-10-01-016-Debian%20上的%20MySQL，可能是假%20MySQL.md)
