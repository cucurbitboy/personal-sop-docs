---
firstRecorded: 2026-02-12
---

# yt-dlp 音视频下载器速查笔记

[yt-dlp 官网 GitHub](https://github.com/yt-dlp/yt-dlp)

`yt-dlp` 是 `youtube-dl` 的一个分支，功能更强大，更新更活跃，支持 YouTube、Bilibili 等数千个视频网站。

## 1. 基础命令

### 安装与更新

```bash
# 安装
pip install yt-dlp

# 更新到最新版
yt-dlp -U
```

### 最简单下载

```bash
# 默认下载最佳画质+最佳音质（自动合并）
yt-dlp "视频链接"
```

## 2. 格式选择 (Format)

### 查看所有可用格式

```bash
# 列出所有格式，不下载
yt-dlp -F "视频链接"
```

### 指定下载格式

```bash
# 自动合并最佳视频流(bv)和最佳音频流(ba) —— 默认行为
yt-dlp -f "bv+ba/b" "视频链接"

# 下载指定分辨率（例如 1080p）
# 说明：如果不确定 format_id，可以使用过滤条件
yt-dlp -f "bv[height=1080]+ba" "视频链接"

# 下载 MP4 格式 (为了兼容性)
yt-dlp -f "bv[ext=mp4]+ba[ext=m4a]/b[ext=mp4] / bv+ba/b" "视频链接"
```

## 3. 常用技巧

### 🍪 使用浏览器 Cookie (解决会员/登录限制)

**强烈推荐**：对于 Bilibili 1080p+、**CC字幕下载** 或 YouTube 会员视频，需要加载 Cookie。

```bash
# 直接从 Chrome 读取 Cookie
yt-dlp --cookies-from-browser chrome "视频链接"

# 从 Firefox 读取
yt-dlp --cookies-from-browser firefox "视频链接"
```

### 📝 字幕下载 (Subtitles)

**注意：** Bilibili 的字幕（CC字幕）通常需要登录（加载 Cookie）才能下载，否则只会下载弹幕。

```bash
# 下载并嵌入字幕（需配合 Cookie 使用）
yt-dlp --write-subs --write-auto-subs --embed-subs --cookies-from-browser chrome "视频链接"
```

- `--write-subs`: 下载上传者提供的字幕
- `--write-auto-subs`: 下载自动生成的字幕
- `--embed-subs`: 将字幕合并进视频文件
- `--sub-lang`: 指定语言 (如 zh-Hans, en)

### 🖼️ 封面与元数据

```bash
# 嵌入封面图和元数据
yt-dlp --embed-thumbnail --add-metadata "视频链接"
```

### 📂 命名模板 (Output Template)

自定义下载文件的命名格式。

```bash
# 格式：标题 - 频道名 - ID.扩展名
yt-dlp -o "%(title)s - %(uploader)s - %(id)s.%(ext)s" "视频链接"

# 放到指定目录
yt-dlp -P "/Downloads/Videos" "视频链接"
```

### 🌐 代理设置 (Proxy)

如果网络环境需要代理（如下载 YouTube）：

```bash
yt-dlp --proxy "http://127.0.0.1:7890" "视频链接"
```

## 4. 列表与批量下载

### 下载播放列表

```bash
# 下载整个列表
yt-dlp "播放列表链接"

# 下载列表中的第 1 到 5 集
yt-dlp --playlist-items 1-5 "播放列表链接"

# 仅下载第 1, 3, 5 集
yt-dlp --playlist-items 1,3,5 "播放列表链接"
```

### 从文件批量下载

将 URL 写入 `urls.txt`，一行一个。

```bash
yt-dlp -a urls.txt
```

## 5. Bilibili 专用技巧

B 站视频通常音频和视频是分离的，yt-dlp 依赖 ffmpeg 进行合并。

- **大会员画质**：必须使用 `--cookies-from-browser`。
- **CC 字幕**：必须使用 `--cookies-from-browser`，否则只会下载弹幕 (`.danmaku.xml`)。
- **分集下载**：B 站的多 P 视频会被识别为 Playlist。

```bash
# 下载 B 站高清视频（带 Cookie）
yt-dlp --cookies-from-browser chrome "https://www.bilibili.com/video/BVxxx"
```

## 6. 常见问题 (FAQ)

### ❓ 为什么下载了三个文件 (.mp4, .m4a, .xml)？

**原因**：系统中缺少 `ffmpeg` 工具，导致视频流和音频流无法合并。
**解决**：安装 ffmpeg。

```bash
# macOS
brew install ffmpeg
```

### ❓ 为什么没有下载字幕，而是下载了 .danmaku.xml？

**原因**：

1. Bilibili 的 CC 字幕需要登录权限（Cookie）。
2. 未登录时，yt-dlp 只能获取弹幕文件（`.danmaku.xml`）。
**解决**：添加 Cookie 参数。

```bash
yt-dlp --write-subs --cookies-from-browser chrome "视频链接"
```

### ❓ 报错 "4K/1080P are missing"

**原因**：未登录，只能下载低画质。
**解决**：添加 Cookie 参数。

## 7. 配置文件 (Config)

为了避免每次输入长命令，可以创建配置文件。
文件位置：

- macOS/Linux: `~/.config/yt-dlp/config`
- Windows: `%APPDATA%/yt-dlp/config.txt`

**推荐配置内容：**

```text
# 默认使用 Chrome Cookie
--cookies-from-browser chrome

# 默认嵌入元数据和封面
--add-metadata
--embed-thumbnail

# 默认保存路径
-P ~/Downloads

# 默认文件命名格式
-o "%(title)s [%(id)s].%(ext)s"

# 遇到错误时忽略，继续下一个
--ignore-errors
```

## 8. 依赖工具

确保系统中安装了 `ffmpeg`，否则无法合并视频和音频流。

```bash
# macOS 安装 ffmpeg
brew install ffmpeg
```
