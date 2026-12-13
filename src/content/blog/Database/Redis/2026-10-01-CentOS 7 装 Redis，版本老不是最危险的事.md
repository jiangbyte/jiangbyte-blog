---
title: CentOS 7 装 Redis，版本老不是最危险的事
date: '2026-10-01'
description: CentOS 7 默认源里没有 Redis，问题不在装，而在版本、仓库和安全边界。这篇把 Yum、源码编译和 Remi 三条路拆开，顺手把密码、命令和监听地址收干净。
tags:
  - "CentOS 7"
  - "Yum"
  - "源码编译"
  - "安全加固"
categories:
  - - "数据库"
    - "Redis"

---
### Redis 能装上，不代表能安全上线

CentOS 7 装 Redis，不是缺一条安装命令，而是默认源里没有可用版本。

能接受旧版本就走 Yum，想要新版就编译，想折中就用 Remi。装法不同，后面的配置路径也可能不同。

## 方法一：Yum 装，先用 EPEL 把源补上

### 没有 EPEL，就找不到 Redis

Redis 在 EPEL（Extra Packages for Enterprise Linux）里：

```bash
sudo yum install epel-release
```

### 源加好，再安装

```bash
sudo yum install redis
```

### 启动之后看状态

```bash
sudo systemctl start redis
sudo systemctl enable redis
sudo systemctl status redis
```

## 方法二：源码编译，版本自己控制

Yum 里的 Redis 通常偏旧，想用更新版本就自己编译。好处是版本可控，代价是升级、目录和 systemd 都要自己接好。

### 先把编译工具补齐

```bash
sudo yum groupinstall "Development Tools"
sudo yum install tcl
```

### 拉源码、编译、安装

```bash
cd /tmp
wget http://download.redis.io/redis-stable.tar.gz
tar xzf redis-stable.tar.gz
cd redis-stable
make
sudo make install
```

### 配置和数据目录单独放

```bash
sudo mkdir /etc/redis
sudo mkdir /var/lib/redis
sudo cp redis.conf /etc/redis/
```

## 方法三：Remi 仓库，版本新一点，维护少一点

不想维护源码编译，又嫌 EPEL 版本旧，可以走 Remi：

```bash
sudo yum install https://rpms.remirepo.net/enterprise/remi-release-7.rpm
sudo yum --enablerepo=remi install redis
```

## 装完先改配置，别直接裸奔

### 先找到实际使用的配置文件

```bash
sudo vi /etc/redis.conf
```

这几个配置项最该先看：

```plain
# 绑定 IP，0.0.0.0 表示允许所有 IP 访问
bind 0.0.0.0

# 保护模式（外网访问要关掉）
protected-mode no

# 密码（建议设一个）
requirepass your_password

# 持久化策略
save 900 1
save 300 10
save 60 10000
```

改完重启，再确认进程真的加载了新配置：

```bash
sudo systemctl restart redis
```

### 用 PING 和读写把链路走通

```bash
redis-cli
127.0.0.1:6379> ping
PONG
127.0.0.1:6379> set test "Hello Redis"
OK
127.0.0.1:6379> get test
"Hello Redis"
```

### 只有远程访问才放行端口

```bash
sudo firewall-cmd --permanent --add-port=6379/tcp
sudo firewall-cmd --reload
```

## Redis 的安全边界不能省

Redis 默认没有密码，默认配置不适合直接暴露到公网。至少把下面三件事做掉。

### 先设密码

```bash
requirepass your_strong_password
```

### 再禁掉高风险命令

```bash
rename-command FLUSHDB ""
rename-command FLUSHALL ""
rename-command CONFIG ""
```

### 能本机访问，就别绑所有网卡

如果只在本机用，绑 `127.0.0.1` 就好：

```bash
bind 127.0.0.1
```

## 最后做两项验证

```bash
# 看看版本
redis-server --version

# 跑个性能测试
redis-benchmark -q -n 100000
```

## 怎么选，不用犹豫

- **先跑通**：Yum + EPEL，路径最短
- **必须最新**：源码编译，同时接管目录、升级和系统服务
- **想折中**：Remi 仓库，减少编译维护

生产环境先设密码、限制监听地址、禁危险命令。版本老一点还能接受，端口裸奔不能接受。
