---
title: Ubuntu 装 Redis 很快，暴露风险也很快
date: '2026-10-01'
description: Ubuntu 的 APT 源里直接有 Redis，安装不难，难的是版本选择和上线前的安全配置。这篇先跑通最短路径，再补源码编译、密码、危险命令和访问边界。
tags:
  - "Ubuntu"
  - "APT"
  - "安全加固"
  - "持久化"
categories:
  - - "数据库"
    - "Redis"

---
### APT 是最短路径，也最容易放松警惕

Ubuntu 装 Redis，短路径确实很短，但默认版本不一定符合你的需求，默认配置也不适合直接上线。

先用 APT 把服务跑通，再根据版本要求和安全边界决定要不要源码编译。

## 方法一：APT 装，先走最短路径

### 更新源，直接安装

```bash
sudo apt update
sudo apt install redis-server
```

### 启动、开机自启、看状态

```bash
sudo systemctl start redis-server
sudo systemctl enable redis-server
sudo systemctl status redis-server
```

## 方法二：源码编译，换版本也换来更多维护成本

APT 版本通常落后，想要新版就自己编译。命令不复杂，但配置目录、数据目录和 systemd 服务要自己补齐。

### 先准备编译依赖

```bash
sudo apt update
sudo apt install build-essential tcl
```

### 下载、编译、安装

```bash
cd /tmp
wget https://download.redis.io/redis-stable.tar.gz
tar -xzvf redis-stable.tar.gz
cd redis-stable
make
sudo make install
```

### 配置目录单独准备

```bash
sudo mkdir /etc/redis
sudo mkdir /var/redis
sudo cp redis.conf /etc/redis/
```

## 装完先把基本链路走通

### 用 PING 和读写确认实例正常

```bash
redis-cli
127.0.0.1:6379> ping
PONG
127.0.0.1:6379> set test "hello"
OK
127.0.0.1:6379> get test
"hello"
127.0.0.1:6379> exit
```

### 再改真正会被加载的配置

```bash
sudo nano /etc/redis/redis.conf
```

先盯住监听地址、端口、密码和后台运行：

```plain
bind 127.0.0.1       # 绑定 IP
port 6379            # 端口
requirepass yourpassword  # 密码
daemonize yes        # 后台运行
```

改完重启，再用同样的 PING 和读写复验：

```bash
sudo systemctl restart redis-server
```

## 安全配置别等暴露了再补

### 先设密码

```bash
requirepass your_strong_password
```

### 再禁用高风险命令

```bash
rename-command FLUSHDB ""
rename-command FLUSHALL ""
rename-command CONFIG ""
```

### 最后限制来源

```bash
sudo ufw allow from your_ip to any port 6379
```

## 用版本和压测做最后验收

```bash
redis-server --version
redis-benchmark -q -n 100000
```

## 最后怎么判断

- **先求可用**：APT 直接装
- **确实要新版**：源码编译，并接管后续维护

Ubuntu 的优势是入口短，但上线标准不会因此降低。密码、监听地址和危险命令三件事，仍然要逐项确认。
