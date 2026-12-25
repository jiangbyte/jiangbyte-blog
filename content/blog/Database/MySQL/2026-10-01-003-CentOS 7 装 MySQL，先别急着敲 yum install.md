---
description: CentOS 7 装 MySQL，麻烦不在安装命令，在 Yum、仓库和版本。这篇把在线安装、Docker 和离线 RPM 三条路拆开， 每一步都给出验证方式，也标出最容易翻车的地方。
category: MySQL
tags:
  - CentOS 7
  - MySQL 8.0
  - Yum
---

### 最容易出错的是装之前的判断

CentOS 7 装 MySQL，真正容易出事的不是 `yum install` 这一句，而是仓库、版本和系统里残留的 MariaDB。

这篇把三条路拆开：能联网走 Yum，不想污染宿主走 Docker，纯内网走离线 RPM。命令要能执行，装完也要能验证。

## 先确认版本，别拿错教程硬套

```bash
cat /etc/redhat-release
hostnamectl
```

输出是 `CentOS Linux release 7.x`，这篇的步骤才对得上。

如果已经是 8 或 9，包管理器换成了 Dnf，仓库地址和命令都不能照抄。

## 动手前，只确认三件事

- 你有 `sudo` 权限
- 机器能不能联网；纯内网场景直接看后面的离线方法
- 3306 端口要不要对外开放；不需要开放就先别动防火墙

## 方法一：Yum 装，先把仓库接上

### 没有仓库，直接装一定失败

Oracle 已经准备好了仓库 RPM，先把源接上：

```bash
sudo yum install -y https://dev.mysql.com/get/mysql80-community-release-el7-11.noarch.rpm
```

装完会多出 `/etc/yum.repos.d/mysql-community.repo`。里面有好几个子仓库，默认启用 MySQL 8.0。

版本不是随手改镜像标签就行，先看仓库开关。

### 换版本，本质是切仓库

| 仓库名                     | 版本      | 说明                 |
| -------------------------- | --------- | -------------------- |
| mysql80-community          | 8.0.x     | 当前 LTS，推荐       |
| mysql57-community          | 5.7.x     | 老 LTS，快停止维护了 |
| mysql-innovation-community | 8.x / 9.x | 尝鲜版               |

先关旧版本，再开目标版本：

```bash
sudo yum-config-manager --disable mysql80-community
sudo yum-config-manager --enable mysql57-community
```

> 找不到 `yum-config-manager`，不是命令写错了，是工具没装：`sudo yum install -y yum-utils`。

### 仓库确认完，再正式安装

```bash
sudo yum install -y mysql-community-server
```

装完先核对包，不要急着启动：

```bash
rpm -qa | grep mysql-
```

### 启动之后，必须看状态

```bash
sudo systemctl start mysqld
sudo systemctl enable mysqld
sudo systemctl status mysqld
```

### MySQL 8.0 的第一次登录，密码藏在日志里

MySQL 8.0 第一次启动会生成临时 root 密码，直接翻日志：

```bash
sudo grep 'temporary password' /var/log/mysqld.log
```

### 安全配置别跳，先把默认风险收掉

```bash
sudo mysql_secure_installation
```

脚本会依次处理下面几件事：

- 改 root 密码
- 删匿名用户
- 禁止 root 远程登录
- 删测试数据库
- 重载权限表

### 最后再登录验证

```bash
mysql -u root -p
```

进去之后查版本和运行时间，确认不是“服务起来了，实例却没起来”。

```sql
SELECT VERSION();
SHOW STATUS LIKE 'Uptime';
```

## 方法二：Docker 装，宿主机保持干净

Yum 仓库连不上，或者不想把 MySQL 依赖塞进宿主机，就走 Docker。

```bash
# 先装 Docker
sudo yum install -y docker
sudo systemctl start docker
sudo systemctl enable docker

# 拉 MySQL 镜像跑起来
sudo docker run -d \
  --name mysql \
  -e MYSQL_ROOT_PASSWORD=your_password \
  -p 3306:3306 \
  -v /mysql-data:/var/lib/mysql \
  mysql:8.0
```

| 参数                            | 什么意思                         |
| ------------------------------- | -------------------------------- |
| `-d`                            | 后台跑                           |
| `--name`                        | 给容器起个名                     |
| `-e MYSQL_ROOT_PASSWORD`        | 设 root 密码（第一次启动必填）   |
| `-p 3306:3306`                  | 宿主机 3306 映射到容器 3306      |
| `-v /mysql-data:/var/lib/mysql` | 数据挂到宿主机，删容器不会丢数据 |

想换版本改镜像标签即可，`mysql:5.7`、`mysql:9.0` 都能用。真正要守住的是数据卷，删容器不能把数据一起删了。

先验证容器和实例都活着：

```bash
sudo docker ps
sudo docker exec mysql mysql -u root -p -e "SELECT VERSION();"
```

## 方法三：纯内网，提前下好 RPM

内网机器上不了外网，就在有网的机器下载完整 bundle，再带进去：

```bash
# 下载完整 bundle
wget https://dev.mysql.com/get/Downloads/MySQL-8.0/mysql-8.0.40-1.el7.x86_64.rpm-bundle.tar

# 解压安装
tar -xvf mysql-8.0.40-1.el7.x86_64.rpm-bundle.tar
sudo yum install -y mysql-community-*.rpm
```

离线装最常见的问题不是 MySQL 包本身，而是依赖缺失。`libaio`、`numactl` 这类包要提前准备，现场断网时再找就晚了。

## 三个真会卡住安装的地方

### 先处理 GPG 密钥报错

```bash
sudo rpm --import https://repo.mysql.com/RPM-GPG-KEY-mysql
```

### CentOS 7 的 MariaDB 会挡路

CentOS 7 默认带着 MariaDB libs。它们不一定是“另一个数据库服务”，但依赖冲突一样会让 MySQL 装不下去：

```bash
sudo yum remove -y mariadb-libs
```

### 服务起不来，先别反复重装

先看日志，确认是配置、权限还是初始化失败：

```bash
sudo tail -100 /var/log/mysqld.log
```

## 三条路怎么选

- **能联网、要标准部署**：走 Yum 仓库，版本和依赖最好管
- **不想污染宿主机**：走 Docker，数据卷必须挂出来
- **纯离线环境**：手工 RPM，依赖和 bundle 提前备齐

生产环境优先 MySQL 8.0 LTS + Yum。`mysql_secure_installation` 不是可选项，root 密码、匿名用户和远程登录权限都要收干净。
