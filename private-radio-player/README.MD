# Private Radio Player

一个基于 NeteaseCloudMusicAPI Enhanced 改造的本地私人电台播放器。

它把网易云音乐接口、二维码登录、每日推荐、私人 FM、歌词、播放列表、AI 音乐助手和浏览器语音播报放在同一个 Express 服务里。启动后打开浏览器，就可以得到一个能播放、推荐、点歌和聊天的私人音乐电台。

## 功能特性

- 私人电台：自动从每日推荐、私人 FM、推荐歌单、榜单和搜索结果中生成播放队列。
- 网易云登录：内置二维码登录页，登录后可使用更贴近个人口味的接口。
- 播放器界面：支持播放、暂停、上一首、下一首、进度拖动、随机播放、单曲循环和播放列表管理。
- 歌词同步：调用歌词接口，播放时展示当前歌词和上下文。
- AI 音乐助手：通过兼容 OpenAI Chat Completions 的大模型接口聊天、点歌、推荐歌曲和讲解歌曲故事。
- 语音播报：默认使用浏览器 Web Speech API 播报 AI 回复。
- 封面代理：通过 `/image/proxy` 转发封面图片，减少跨域和 Referer 问题。
- API 增强：保留 NeteaseCloudMusicAPI Enhanced 的大量网易云接口和可选解灰能力。

## 技术栈

- Node.js / Express
- 原生 HTML / CSS / JavaScript
- NeteaseCloudMusicAPI Enhanced
- 兼容 OpenAI Chat Completions 的大模型服务
- Browser Web Speech API

## 快速开始

### 环境要求

- Node.js 18 或更高版本
- pnpm 或 npm

推荐使用 pnpm，因为项目里包含 `pnpm-lock.yaml`。

### 安装依赖

```bash
pnpm install
```

也可以使用 npm：

```bash
npm install
```

### 配置环境变量

复制示例配置：

```bash
cp .env.prod.example .env
```

Windows PowerShell 可以使用：

```powershell
Copy-Item .env.prod.example .env
```

然后按需编辑 `.env`。下面是常用配置示例，所有敏感值都请替换为你自己的值：

```env
PORT=3000

# 可选：限制允许访问 API 的前端来源
# CORS_ALLOW_ORIGIN="https://example.com"

# 可选：网易云登录 Cookie。二维码登录后也可以由浏览器提供 Cookie。
# NETEASE_COOKIE="MUSIC_U=replace_with_your_cookie"

# AI 音乐助手
AI_MODEL_NAME="qwen-plus"
AI_API_URL="https://dashscope.aliyuncs.com/compatible-mode/v1"
AI_API_KEY="replace_with_your_api_key"
AI_ROLE_DESCRIPTION="You are a friendly AI music assistant. Recommend songs, answer music questions, and explain song stories in a warm tone."

# 可选：代理和解灰
ENABLE_GENERAL_UNBLOCK=false
ENABLE_PROXY=false
PROXY_URL="https://your-proxy-url.com/?proxy="
ENABLE_FLAC=true
SELECT_MAX_BR=false
FOLLOW_SOURCE_ORDER=true

# 可选：服务端 TTS 预留配置。当前播放器默认使用浏览器语音播报。
TTS_API_URL="https://api.example.com/tts"
TTS_API_KEY=""
TTS_VOICE_TYPE="zh-CN"
TTS_VOLUME=0.8
TTS_RATE=1.0
```

不要把真实的 `.env`、Cookie、API Key 或代理地址提交到仓库。项目的 `.gitignore` 已经忽略 `.env`。

### 启动服务

```bash
pnpm start
```

开发时可以使用：

```bash
pnpm dev
```

启动后访问：

| 页面 | 地址 |
| --- | --- |
| 私人电台播放器 | http://localhost:3000/music_player.html |
| 二维码登录 | http://localhost:3000/qrlogin.html |
| API 首页 | http://localhost:3000 |

## 使用方式

1. 打开 `http://localhost:3000/music_player.html`。
2. 点击播放器左上角的登录入口，扫码登录网易云账号。
3. 回到播放器，等待自动生成播放队列。
4. 在 AI 聊天框中输入需求，例如“推荐一首适合写代码的歌”“我想听民谣”“讲讲这首歌的故事”。
5. AI 回复会自动加入语音播报队列，播放列表和当前音乐会继续保留。

没有登录时，播放器也会尝试从公开推荐、榜单和关键词搜索中生成播放列表；登录后推荐会更贴近个人账号。

## 主要接口

播放器主要依赖这些本地接口：

| 接口 | 用途 |
| --- | --- |
| `/ai_chat` | AI 聊天、点歌和推荐意图识别 |
| `/recommend/songs` | 每日推荐歌曲 |
| `/personal_fm` | 私人 FM |
| `/style/preference` | 用户曲风偏好 |
| `/personalized` | 推荐歌单 |
| `/playlist/track/all` | 获取歌单歌曲 |
| `/top/song` | 新歌榜兜底 |
| `/search` | 搜索歌曲 |
| `/song/url/v1` | 获取播放地址 |
| `/song/detail` | 获取歌曲详情和封面 |
| `/lyric` | 获取歌词 |
| `/image/proxy` | 代理封面图片 |

## 环境变量说明

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `3000` | HTTP 服务端口 |
| `HOST` | 空 | 监听地址，默认由服务决定 |
| `CORS_ALLOW_ORIGIN` | 请求来源或 `*` | API 跨域允许来源，多个来源可用逗号分隔 |
| `NETEASE_COOKIE` | 空 | 网易云 Cookie，通常形如 `MUSIC_U=...` |
| `AI_MODEL_NAME` | `qwen-turbo` | AI 聊天模型名 |
| `AI_API_URL` | 空 | 兼容 OpenAI Chat Completions 的接口根地址 |
| `AI_API_KEY` | 空 | 大模型 API Key |
| `AI_ROLE_DESCRIPTION` | 内置默认角色 | AI 音乐助手的人设和回复风格 |
| `ENABLE_GENERAL_UNBLOCK` | `false` | 是否对 `/song/url/v1` 启用通用解灰 |
| `ENABLE_FLAC` | `true` | 是否尝试无损音质 |
| `SELECT_MAX_BR` | `false` | 是否选择最高码率 |
| `FOLLOW_SOURCE_ORDER` | `true` | 解灰时是否按音源顺序匹配 |
| `ENABLE_PROXY` | `false` | 是否启用代理 URL 输出 |
| `PROXY_URL` | 示例地址 | 代理服务地址 |
| `TTS_API_URL` | 示例地址 | 服务端 TTS 接口预留 |
| `TTS_API_KEY` | 空 | 服务端 TTS API Key 预留 |
| `TTS_VOICE_TYPE` | `zh-CN` | 服务端 TTS 声音语言预留 |
| `TTS_VOLUME` | `0.8` | 服务端 TTS 音量预留 |
| `TTS_RATE` | `1.0` | 服务端 TTS 语速预留 |

## 部署

### Docker

```bash
docker build . -t private-radio-player
docker run -d -p 3000:3000 --name private-radio-player private-radio-player
```

传入环境变量示例：

```bash
docker run -d -p 3000:3000 \
  --name private-radio-player \
  -e AI_API_URL="https://dashscope.aliyuncs.com/compatible-mode/v1" \
  -e AI_API_KEY="replace_with_your_api_key" \
  -e NETEASE_COOKIE="MUSIC_U=replace_with_your_cookie" \
  private-radio-player
```

### Vercel

项目包含 `vercel.json`。如果部署到 Vercel，请在平台的 Environment Variables 中配置真实的 `AI_API_KEY`、`NETEASE_COOKIE` 等敏感值，不要写进仓库文件。

## 开发命令

```bash
pnpm dev      # 开发模式
pnpm start    # 启动服务
pnpm test     # 运行测试
pnpm lint     # 代码检查
```

## 目录结构

```text
private-radio-player/
├─ public/
│  ├─ music_player.html       # 私人电台播放器
│  ├─ qrlogin.html            # 二维码登录页
│  └─ *.html                  # 其他接口演示页面
├─ module/
│  ├─ ai_chat.js              # AI 音乐助手
│  ├─ personal_fm.js          # 私人 FM
│  ├─ recommend_songs.js      # 每日推荐
│  ├─ song_url_v1.js          # 播放地址
│  ├─ lyric.js                # 歌词
│  └─ search.js               # 搜索
├─ util/                      # 请求、加密、缓存和配置工具
├─ server.js                  # Express 服务与路由注册
├─ app.js                     # 启动入口
├─ .env.prod.example          # 环境变量示例
├─ .env                       # 本地私密配置，按需生成，不提交
└─ README.MD
```

## 注意事项

- 本项目仅用于学习、研究和个人使用，请遵守相关法律法规和网易云音乐服务条款。
- 登录态接口依赖 Cookie，可用性会受到账号状态、接口策略和地区网络影响。
- AI 聊天需要自行配置大模型服务；未配置时，基础播放和推荐功能仍可使用。
- 歌曲播放地址可能因版权、VIP、地区限制或音源可用性失败，可按需启用解灰或代理。
- 真实 Cookie、API Key、代理地址和平台密钥只应放在本地 `.env` 或部署平台环境变量里。

## 致谢

本项目基于 NeteaseCloudMusicAPI Enhanced 与原始项目 Binaryify/NeteaseCloudMusicApi 扩展而来，感谢社区对网易云接口、加密算法、解灰能力和音乐播放体验的持续探索。

## License

[MIT License](LICENSE)
