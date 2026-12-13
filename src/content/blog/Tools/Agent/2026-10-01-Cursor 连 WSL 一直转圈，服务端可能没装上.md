---
title: Cursor 连 WSL 一直转圈，服务端可能没装上
date: '2026-10-01'
description: >-
  Cursor 连 WSL 一直转圈，不一定是网络没通，常见根因是 cursor-server 自动下载失败、目录为空却留下了安装锁。这篇按 commit ID、URL、解压、清锁、验证五步手动修复。
tags:
  - "Cursor"
  - "WSL"
  - "Remote Development"
categories:
  - - "工具"
    - "AI 编程"

---
## 先说问题：目录是空的，锁却还在

Windows 上打开 WSL 项目，Cursor 左下角一直转圈，看起来像连接没建立，实际上经常是 WSL 里的服务端没装下来。

检查 `~/.cursor-server/bin/`，`commit id` 目录为空，就说明自动下载失败。这一步在国内网络下很常见，服务端包又比较大，中途断掉很自然。

## 根因：下载失败后，安装锁把重试也挡住了

Cursor 连接 WSL 或远程 SSH 时，会在远端安装 `cursor-server`。它本质上是 VS Code Remote 的定制版。

自动下载流程大致是：

1. Cursor Windows 端发起 WSL 连接
2. WSL 端根据 commit ID 下载对应的 `vscode-reh-linux-x64.tar.gz`
3. 解压到 `~/.cursor-server/bin/<commit-id>/`
4. 启动 server，建立通信

第二步超时后，`bin/<commit-id>/` 目录为空，但 `.installation_lock` 已经写入。Cursor 会误以为安装还在进行，不再重试。

## 手动安装分五步

### 先拿到当前版本的 commit ID

Commit ID 直接问 Cursor：

```bash
cursor --version
```

输出：

![](./assets/pasted-20260729070937.png)

```plain
"55434bd8062ece6fee083b82beed2aee42d253f0"
```

这串 ID 后面每一步都要用，先记下来。

### 用 product.json 确认下载 URL

安装目录里的 `product.json` 定义了下载地址模板。路径按实际安装位置调整：

```json
"serverDownloadUrlTemplate": "https://cursor.blob.core.windows.net/remote-releases/${commit}/vscode-reh-${os}-${arch}.tar.gz"
```

Linux x64 的最终 URL 是：

```plain
https://cursor.blob.core.windows.net/remote-releases/<commit-id>/vscode-reh-linux-x64.tar.gz
```

先只做 HEAD 请求，确认链接可用：

```bash
curl -sI "https://cursor.blob.core.windows.net/remote-releases/55434bd8062ece6fee083b82beed2aee42d253f0/vscode-reh-linux-x64.tar.gz" | head -5
```

返回 `200` 再下载。链接都打不开时，先查代理和网络，不要继续反复清目录。

![](./assets/pasted-20260729071216.png)

### 下载、解压、处理嵌套目录

```bash
# 下载（如果网络慢，可以用代理或者挂在后台慢慢下）
curl -L -o /tmp/cursor-server.tar.gz \
  "https://cursor.blob.core.windows.net/remote-releases/55434bd8062ece6fee083b82beed2aee42d253f0/vscode-reh-linux-x64.tar.gz"

# 解压到对应 commit 目录
mkdir -p ~/.cursor-server/bin/55434bd8062ece6fee083b82beed2aee42d253f0
tar -xzf /tmp/cursor-server.tar.gz \
  -C ~/.cursor-server/bin/55434bd8062ece6fee083b82beed2aee42d253f0/

# 如果解压后多了一层目录，把内容移上来
cd ~/.cursor-server/bin/55434bd8062ece6fee083b82beed2aee42d253f0/
ls  # 确认是不是直接包含了 bin、node_modules 等目录
    # 如果只有一个子目录，把内容移上来
mv vscode-reh-linux-x64/* .
mv vscode-reh-linux-x64/.* . 2>/dev/null
rmdir vscode-reh-linux-x64

# 清理临时文件
rm /tmp/cursor-server.tar.gz
```

### 清掉安装锁，否则 Cursor 不会认

Cursor 下载开始时写过 `.installation_lock`。服务端文件已经补齐，但锁还在，它仍不会检测安装完成：

```bash
rm -f ~/.cursor-server/.installation_lock*
```

### 直接运行 cursor-server 验证

```bash
~/.cursor-server/bin/55434bd8062ece6fee083b82beed2aee42d253f0/bin/cursor-server --version
```

输出：

![](./assets/pasted-20260729071322.png)

版本号和 commit ID 对上，才说明服务端可用。

### 最后回到 Windows 端重连

回到 Cursor Windows 端，点击左下角 **><** 图标，重新连接 WSL。这次应该秒连，不再卡在安装步骤。

![](./assets/pasted-20260729071400.png)
## Cursor 更新后，commit ID 会变

Cursor 每次更新，commit ID 都会变，服务端也必须换。流程仍然一样：

1. 查新的 commit ID
2. 下载对应的 `vscode-reh-linux-x64.tar.gz`
3. 解压到新的 `bin/<new-commit-id>/`
4. 清理 lock 文件

下载包可以留一份缓存，或者用脚本把重复动作收起来：

```bash
#!/bin/bash
COMMIT=$(grep -o '"commit"[^,]*' "/mnt/e/Users/jiang/AppData/Local/Programs/cursor/resources/app/product.json" | cut -d'"' -f4)
echo "Commit: $COMMIT"

mkdir -p ~/.cursor-server/bin/$COMMIT

curl -L -o /tmp/cursor-server.tar.gz \
  "https://cursor.blob.core.windows.net/remote-releases/$COMMIT/vscode-reh-linux-x64.tar.gz"

tar -xzf /tmp/cursor-server.tar.gz -C ~/.cursor-server/bin/$COMMIT/
# 处理嵌套目录
if [ -d "$HOME/.cursor-server/bin/$COMMIT/vscode-reh-linux-x64" ]; then
  mv ~/.cursor-server/bin/$COMMIT/vscode-reh-linux-x64/* ~/.cursor-server/bin/$COMMIT/
  rmdir ~/.cursor-server/bin/$COMMIT/vscode-reh-linux-x64
fi

rm -f ~/.cursor-server/.installation_lock*
rm /tmp/cursor-server.tar.gz

echo "Done"
```

## 最后一张排障表

| 步骤          | 命令                                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------------------------------- |
| 查 commit ID | `cursor --version`                                                                                                  |
| 下载          | `curl -L -o /tmp/s.tar.gz https://cursor.blob.core.windows.net/remote-releases/$COMMIT/vscode-reh-linux-x64.tar.gz` |
| 解压          | `tar -xzf /tmp/s.tar.gz -C ~/.cursor-server/bin/$COMMIT/`                                                           |
| 清理锁         | `rm -f ~/.cursor-server/.installation_lock*`                                                                        |
| 验证          | `bin/cursor-server --version`                                                                                       |
