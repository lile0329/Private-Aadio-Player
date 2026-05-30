<div align="center">

<img src="./public/docs/netease.png" width="120" height="120" alt="Private Radio Player">

# 私人电台播放器

**AI 陪你听歌 · 网易云私人推荐 · TTS 语音播报 · 聊天点歌 · 歌词同步 · 自动歌单**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![NeteaseCloudMusicAPI](https://img.shields.io/badge/NeteaseCloudMusicAPI-Enhanced-d43c33)](https://github.com/NeteaseCloudMusicApiEnhanced/api-enhanced)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

一个基于 **NeteaseCloudMusicAPI Enhanced** 改造的私人电台播放器。

它把网易云音乐接口、二维码登录、每日推荐、私人 FM、歌词、播放队列、大模型聊天和浏览器 TTS 播报接在一起，打开浏览器就能得到一个会推荐、会点歌、会讲音乐故事的本地私人电台。

</div>

---
<img width="1010" height="900" alt="image" src="https://github.com/user-attachments/assets/b89decec-4ac1-43bd-a71e-8fb7f7266af4" />

## Features

<div align="center">

| | 功能 | 说明 |
|:---:|:---|:---|
| 🎧 | **私人电台** | 自动从每日推荐、私人 FM、音乐偏好、推荐歌单、榜单和关键词搜索里组装播放列表 |
| 💬 | **AI 音乐助手** | 通过兼容 OpenAI Chat Completions 的大模型接口聊天、点歌、推荐歌曲、讲歌曲故事 |
| 🔊 | **TTS 语音播报** | AI 助手的回复会通过浏览器 Web Speech API 自动播报，支持分段队列和优先播报 |
| 🔐 | **网易云登录** | 内置二维码登录页面，登录后可使用更贴近个人口味的推荐接口 |
| 🎵 | **完整播放器** | 播放、暂停、上一首、下一首、进度拖动、随机播放、单曲循环 |
| 📜 | **歌词同步** | 调用网易云歌词接口，播放时展示当前歌词和上下文歌词 |
| 📚 | **播放列表** | 自动生成 20 首左右歌曲队列，支持点击播放、移除、清空 |
| 🧩 | **API 增强** | 保留 NeteaseCloudMusicAPI Enhanced 的大量网易云接口和解灰能力 |
| 🖼️ | **图片代理** | `/image/proxy` 代理网易云封面，减少跨域和 Referer 问题 |
| 🚀 | **轻量部署** | 单个 Express 服务同时提供 API 与静态播放器页面 |

</div>

---

## Screenshots

当前播放器入口是：

```text
http://localhost:3000/music_player.html
```

页面包含左侧播放区、歌词、进度控制，右侧播放列表和 AI 聊天区。AI 助手回复时会自动语音播报，登录入口位于播放器左上角，点击后会打开二维码登录页面。

---
## Architecture

```text
private-radio-player/
├─ public/
│  ├─ music_player.html       # 私人电台播放器页面
│  ├─ qrlogin.html            # 网易云二维码登录
│  └─ *.html                  # 其他接口演示页面
├─ module/
│  ├─ ai_chat.js              # AI 聊天、点歌和私人电台意图识别
│  ├─ personal_fm.js          # 私人 FM
│  ├─ recommend_songs.js      # 每日推荐
│  ├─ song_url_v1.js          # 播放地址
│  ├─ lyric.js                # 歌词
│  └─ search.js               # 搜索
├─ util/                      # 请求、加密、缓存、配置工具
├─ server.js                  # Express 服务与路由注册
├─ app.js                     # 启动入口
├─ .env.prod.example          # 环境变量示例
└─ .env                       # 本地私密配置，按需生成，不提交
```

播放器前端直接请求同源 API，例如 `/recommend/songs`、`/personal_fm`、`/song/url/v1`、`/lyric`、`/search` 和 `/ai_chat`。服务端负责调用网易云接口、大模型接口、封面代理和可选的歌曲解灰逻辑；TTS 播报由浏览器端 `speechSynthesis` 执行。

---

## Quick Start

### 环境要求

- **Node.js** >= 18
- **pnpm**，推荐使用项目锁文件安装依赖
- 可选：网易云音乐账号 Cookie，用于每日推荐、私人 FM、个人偏好等登录态接口
- 可选：兼容 OpenAI Chat Completions 的大模型 API Key，用于 AI 聊天
- 浏览器需支持 Web Speech API，才能播放 AI 助手的 TTS 语音播报

### 安装

```bash
git clone https://github.com/lile0329/private-radio-player.git
cd private-radio-player
pnpm install
```

### 配置

复制或编辑项目根目录 `.env`：

```env
PORT=3000

# 网易云登录态，二维码登录后也可以由浏览器 Cookie 提供
NETEASE_COOKIE="MUSIC_U=replace_with_your_cookie"

# AI 音乐助手
#使用阿里百炼平台
AI_MODEL_NAME="qwen-plus"
AI_API_URL="https://dashscope.aliyuncs.com/compatible-mode/v1"
AI_API_KEY="replace_with_your_api_key"
AI_ROLE_DESCRIPTION="你是一个可爱的 AI 音乐助手，擅长推荐音乐和讲歌曲故事。"

# 可选：服务端 TTS 配置预留
TTS_API_URL="https://api.example.com/tts"
TTS_API_KEY=""
TTS_VOICE_TYPE="zh-CN"
TTS_VOLUME=0.8
TTS_RATE=1.0

# 可选：解灰与代理
ENABLE_GENERAL_UNBLOCK=false
ENABLE_PROXY=false
PROXY_URL="https://your-proxy-url.com/?proxy="
```

### 启动

```bash
pnpm start
```

启动后访问：

| 服务 | 地址 |
|:---|:---|
| **私人电台播放器** | http://localhost:3000/music_player.html |
| **二维码登录** | http://localhost:3000/qrlogin.html |
| **API 首页** | http://localhost:3000 |

---

## 使用方式

1. 打开 `music_player.html`。
2. 点击左上角「网易云登录」，扫码登录后返回播放器。
3. 页面会自动准备一组推荐歌曲，并播放第一首。
4. 在 AI 聊天框输入「推荐一首适合写代码的歌」「我想听民谣」「讲讲这首歌的故事」等指令。
5. AI 助手会把回复以 TTS 语音播报出来，长回复会自动分段排队播放。
6. 使用播放列表、随机播放、单曲循环和进度条管理当前电台。

如果没有登录，播放器仍会尝试从公开推荐、榜单和关键词搜索中兜底生成播放列表。

---

## Environment Variables

| 变量 | 默认值 | 说明 |
|:---|:---|:---|
| `PORT` | `3000` | HTTP 服务端口 |
| `HOST` | 空 | 监听地址，默认本机 |
| `CORS_ALLOW_ORIGIN` | 请求来源或 `*` | API 跨域允许来源，多个域名用逗号分隔 |
| `NETEASE_COOKIE` | 空 | 网易云 Cookie，推荐使用 `MUSIC_U=...` |
| `AI_MODEL_NAME` | `qwen-turbo` | AI 聊天使用的模型名 |
| `AI_API_URL` | 空 | 兼容 OpenAI Chat Completions 的接口根地址 |
| `AI_API_KEY` | 空 | 大模型 API Key |
| `AI_ROLE_DESCRIPTION` | 内置默认角色 | AI 音乐助手的人设和回复风格 |
| `TTS_API_URL` | 示例地址 | 服务端 TTS 接口地址预留；当前播放器主要使用浏览器 Web Speech API |
| `TTS_API_KEY` | 空 | 服务端 TTS API Key 预留 |
| `TTS_VOICE_TYPE` | `zh-CN` | 服务端 TTS 声音语言预留 |
| `TTS_VOLUME` | `0.8` | 服务端 TTS 音量预留 |
| `TTS_RATE` | `1.0` | 服务端 TTS 语速预留 |
| `ENABLE_GENERAL_UNBLOCK` | `false` | 是否对 `/song/url/v1` 启用通用解灰 |
| `ENABLE_FLAC` | `true` | 是否尝试无损音质 |
| `SELECT_MAX_BR` | `false` | 是否选择最高码率 |
| `FOLLOW_SOURCE_ORDER` | `true` | 解灰时是否按音源顺序匹配 |
| `ENABLE_PROXY` | `false` | 是否启用代理 URL 输出 |
| `PROXY_URL` | 示例地址 | 代理服务地址 |

> 不要把真实 Cookie、API Key 提交到仓库。`.env` 只适合本地使用，线上部署请放到平台环境变量里。

---

## TTS 语音播报

播放器内置 AI 助手语音播报能力，位于 `public/music_player.html`：

- 使用浏览器edge-tts `speechSynthesis`，优先选择中文语音。
- AI 回复会自动清洗 Markdown 和多余符号，再按句子分段播报。
- 支持播报队列；重要提示可以插到队列前面优先播放。
- 播报时会尝试保持背景音乐继续播放，不打断当前电台。
- 如果浏览器或系统没有中文语音，播报效果会取决于本机可用语音。

`.env` 中的 `TTS_API_URL`、`TTS_API_KEY`、`TTS_VOICE_TYPE`、`TTS_VOLUME`、`TTS_RATE` 是服务端 TTS 接入预留项；当前页面默认走浏览器端 TTS，不需要额外 TTS Key。

---

## Core APIs

播放器主要依赖这些接口：

| 接口 | 用途 |
|:---|:---|
| `/ai_chat` | AI 聊天、点歌、私人电台意图识别 |
| `/recommend/songs` | 每日推荐歌曲 |
| `/personal_fm` | 网易云私人 FM |
| `/style/preference` | 用户曲风偏好 |
| `/personalized` | 推荐歌单 |
| `/playlist/track/all` | 获取歌单歌曲 |
| `/top/song` | 新歌榜单兜底 |
| `/search` | 搜索歌曲 |
| `/song/url/v1` | 获取播放地址，支持可选解灰 |
| `/song/detail` | 获取歌曲详情和封面 |
| `/lyric` | 获取歌词 |
| `/image/proxy` | 代理封面图片 |

---

## NeteaseCloudMusicAPI Enhanced 安装与调用

本项目基于 [NeteaseCloudMusicAPI Enhanced](https://github.com/NeteaseCloudMusicApiEnhanced/api-enhanced) 扩展而来，并已经在当前服务里集成了它的大部分路由能力。正常使用本播放器时，只需要启动 `private-radio-player`，不需要额外再启动一个 `api-enhanced` 服务。

如果你想单独安装并运行原始 API 服务，用来对照接口、调试返回数据或独立部署，可以按下面步骤操作。

### 单独安装 api-enhanced

```bash
git clone https://github.com/NeteaseCloudMusicApiEnhanced/api-enhanced.git
cd api-enhanced
pnpm install
pnpm start
```

如果不用 pnpm，也可以使用 npm：

```bash
npm install
npm start
```

默认启动地址是：

```text
http://localhost:3000
```

验证接口：

```bash
curl "http://localhost:3000/search?keywords=周杰伦"
curl "http://localhost:3000/song/detail?ids=347230"
curl "http://localhost:3000/song/url/v1?id=347230&level=exhigh"
```

如果 `3000` 端口被占用，可以指定其他端口：

```bash
PORT=4000 pnpm start
```

Windows PowerShell：

```powershell
$env:PORT = "4000"
pnpm start
```

### 在本项目里调用 API

启动本项目后，播放器页面和外部工具都可以通过同一个服务调用 API。默认地址是：

```text
http://localhost:3000
```

前端同源调用示例：

```js
const response = await fetch('/search?keywords=海阔天空')
const result = await response.json()
console.log(result)
```

外部 HTTP 调用示例：

```bash
curl "http://localhost:3000/search?keywords=海阔天空"
curl "http://localhost:3000/lyric?id=347230"
curl "http://localhost:3000/recommend/songs"
```

需要登录态的接口，例如 `/personal_fm`、`/recommend/songs`、用户歌单等，可以通过播放器内置二维码登录页登录：

```text
http://localhost:3000/qrlogin.html
```

也可以在本地 `.env` 里配置 Cookie：

```env
NETEASE_COOKIE="MUSIC_U=replace_with_your_cookie"
```

真实 Cookie 只放在本地 `.env` 或部署平台环境变量里，不要提交到仓库。

### 路由命名规则

大多数模块文件会自动映射成 API 路由，文件名里的下划线会变成斜杠：

```text
module/song_url_v1.js        -> /song/url/v1
module/recommend_songs.js    -> /recommend/songs
module/playlist_track_all.js -> /playlist/track/all
```

少数接口有特殊映射，例如 `module/ai_chat.js` 映射为 `/ai_chat`。

---

## Tech Stack

| Layer | Technology |
|:---|:---|
| **Frontend** | 原生 HTML / CSS / JavaScript |
| **Backend** | Node.js / Express |
| **Music API** | NeteaseCloudMusicAPI Enhanced |
| **AI** | 兼容 OpenAI Chat Completions 的大模型接口 |
| **TTS** | Browser Web Speech API，服务端 TTS 配置预留 |
| **HTTP Client** | axios / request 工具封装 |
| **Cache** | apicache |
| **Deploy** | Node.js / Docker / Vercel / Serverless |

---

## Development

```bash
# 开发模式
pnpm dev

# 运行测试
pnpm test

# 代码检查
pnpm lint
```

常见开发入口：

| 文件 | 说明 |
|:---|:---|
| `public/music_player.html` | 播放器 UI、播放逻辑、推荐队列、歌词和聊天交互 |
| `module/ai_chat.js` | AI 聊天请求、音乐意图识别、自动点歌逻辑 |
| `server.js` | Express 服务、CORS、静态资源、模块路由和图片代理 |
| `module/song_url_v1.js` | 播放地址与音质参数 |

---

## Docker

```bash
docker build . -t private-radio-player
docker run -d -p 3000:3000 --name private-radio-player private-radio-player
```

如需传入环境变量：

```bash
docker run -d -p 3000:3000 \
  --name private-radio-player \
  -e AI_API_URL="https://dashscope.aliyuncs.com/compatible-mode/v1" \
  -e AI_API_KEY="replace_with_your_api_key" \
  -e NETEASE_COOKIE="MUSIC_U=replace_with_your_cookie" \
  private-radio-player
```

---

## Notes

- 本项目仅用于学习、研究和个人使用，请遵守相关法律法规和网易云音乐服务条款。
- 登录态接口依赖 Cookie，可用性会受账号状态、接口策略和地区网络影响。
- AI 聊天接口需要自行配置大模型服务；未配置时，播放器仍可使用基础播放和推荐能力。
- 歌曲播放地址可能因版权、VIP、地区限制或音源可用性失败，可按需开启解灰或代理。

---

## Credits

本项目基于 [NeteaseCloudMusicAPI Enhanced](https://github.com/NeteaseCloudMusicApiEnhanced/api-enhanced) 与原始项目 [Binaryify/NeteaseCloudMusicApi](https://github.com/Binaryify/NeteaseCloudMusicApi) 扩展而来。

感谢社区对网易云接口、加密算法、解灰能力和音乐播放器体验的持续探索。

---

## License

[MIT License](LICENSE)
