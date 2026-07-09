# AI 赋能教育 · 个人博客

一个聚焦「人工智能 × 教育」的静态个人博客，支持文章列表、文章详情、标签分类、关于页面与 Markdown 渲染。纯前端、零构建、可离线运行。

## ✨ 功能

- 🏠 **文章列表**：卡片式布局，按日期倒序，显示标签与阅读时长
- 🏷️ **标签分类**：自动统计标签数量，点击筛选；支持关键词搜索
- 📄 **文章详情**：从 `content/posts/*.md` 加载正文，使用 [marked](https://marked.js.org/) 渲染 Markdown（支持标题、列表、代码块、表格、引用等）
- 👤 **关于页面**：作者介绍 + 文章数统计
- 🌗 **响应式 + 明暗主题**：自适应移动端，跟随系统主题

## 🚀 本地运行

由于浏览器对 `file://` 下的 `fetch` 有安全限制，请通过本地服务器访问（而非直接双击 HTML）：

```bash
cd ai-edu-blog
node server.js
# 打开 http://localhost:4173
```

或任意静态服务器：

```bash
python -m http.server 4173
```

## 📝 如何添加文章

1. 在 `content/posts/` 下新建一个 `.md` 文件（文件名即 slug，例如 `my-post.md`）。
2. 在 `content/manifest.json` 的 `posts` 数组里登记元信息：

```json
{
  "slug": "my-post",
  "title": "文章标题",
  "date": "2026-07-09",
  "author": "育见 AI",
  "reading": "5 分钟",
  "tags": ["个性化学习", "大模型"],
  "summary": "一句话摘要，显示在列表卡片上。"
}
```

3. 刷新首页即可看到新文章，标签栏会自动更新。

## 🌐 部署到生产环境（真实可用，非演示）

本项目是纯静态站点，**无需构建**，直接把整个目录传上去即可。部署前先准备好订阅源与 SEO 文件：

```bash
# 1) 先把 content/manifest.json 里的 site.url 改成你的真实域名
# 2) 生成 RSS / sitemap / robots
node gen-rss.js
node gen-seo.js
```

### 方案 A：GitHub Pages（推荐，免费永久）

```bash
cd ai-edu-blog
git init
git add -A
git commit -m "blog: AI 赋能教育"
git branch -M main
git remote add origin https://github.com/你的名/你的仓库.git
git push -u origin main
```

然后在 GitHub 仓库 **Settings → Pages → Source** 选择 `main` 分支根目录，保存即可。
访问地址：`https://你的名.github.io/你的仓库/`（若用 `用户名.github.io` 这种用户站点则无需子路径）。

> 若部署在「项目站点」子路径（如 `/repo/`），站内相对链接已自动兼容，无需额外配置；
> 但 `site.url` 请填完整地址（含 `/repo`），RSS/sitemap 才会生成正确绝对链接。

### 方案 B：Vercel / Netlify（更省心）

- **Vercel**：导入该仓库 → Framework 选 `Other` → Build Command 留空 → Output Directory 填 `.`（当前目录）→ Deploy。
- **Netlify**：拖拽 `ai-edu-blog/` 文件夹到 Netlify Drop，或连 Git 后同样设 Publish directory 为根目录。
- 两者都支持在后台一键绑定你自己的域名并自动配 HTTPS。

### 方案 C：自有服务器

把 `ai-edu-blog/` 整个目录放到任意静态服务器（Nginx / Caddy / Apache）的根目录即可。

## 💬 启用全站真实评论（Giscus）

默认评论保存在浏览器本地（演示用）。要变成所有访客共享的真实评论：

1. 准备一个**公开**的 GitHub 仓库，并开启 **Discussions**（仓库 Settings → Features → Discussions）；
2. 打开 [https://giscus.app](https://giscus.app)，用该仓库登录并安装 Giscus App，按提示拿到 `data-repo-id` / `data-category-id`；
3. 打开 `post.html`，把末尾注释里的 `window.GISCUS_CONFIG` 取消注释并填入参数；
4. 重新部署。评论区会自动从「本地演示」切换为「Giscus 真实评论」，访客用 GitHub 登录即可发言、互相回复。

## 🔍 SEO 与收录

- `gen-seo.js` 会生成 `sitemap.xml` 与 `robots.txt`（基于 `site.url`）。
- 每篇文章都会注入 `canonical`、`og:` 分享标签与 `Article` 结构化数据，便于搜索引擎与社交平台抓取。
- 部署后把 `sitemap.xml` 地址提交到搜索引擎站长平台（如 Google Search Console / Bing Webmaster）即可加速收录。

## 📁 目录结构

```
ai-edu-blog/
├── index.html          # 文章列表 + 标签分类
├── post.html           # 文章详情（?slug=xxx）
├── about.html          # 关于页面
├── server.js           # 本地静态服务器
├── gen-rss.js          # 生成 rss.xml（RSS 订阅源）
├── gen-seo.js          # 生成 sitemap.xml + robots.txt
├── rss.xml             # RSS 2.0 订阅源（运行 gen-rss.js 生成）
├── sitemap.xml         # 站点地图（运行 gen-seo.js 生成）
├── robots.txt          # 爬虫规则（运行 gen-seo.js 生成）
├── assets/
│   ├── css/style.css   # 全局样式
│   └── js/
│       ├── marked.umd.js  # 本地化的 Markdown 渲染库
│       ├── main.js     # 列表页逻辑
│       ├── post.js     # 详情页逻辑 + SEO
│       └── comments.js # 评论组件（localStorage / Giscus 自动切换）
└── content/
    ├── manifest.json   # 文章清单（元信息 + site.url）
    └── posts/*.md      # 文章正文（Markdown）
```

## 🔧 技术说明

- 纯静态前端，无需打包工具或框架
- Markdown 渲染库 `marked` 已本地化至 `assets/js/marked.umd.js`，**离线可用**
- 所有文章数据通过 `fetch` 读取 `content/` 目录，便于维护
