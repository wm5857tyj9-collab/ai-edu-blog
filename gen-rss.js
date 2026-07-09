#!/usr/bin/env node
/**
 * gen-rss.js —— 生成 RSS 2.0 订阅源（rss.xml）
 * 读取 content/manifest.json 与各 .md 正文，用 marked 渲染为 HTML 注入 description。
 * 用法：node gen-rss.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const POSTS_DIR = path.join(ROOT, "content", "posts");
const MANIFEST = path.join(ROOT, "content", "manifest.json");
const OUT = path.join(ROOT, "rss.xml");

// 复用已本地化的 marked（与前端一致）
let marked;
try {
  marked = require(path.join(ROOT, "assets", "js", "marked.umd.js"));
} catch (e) {
  marked = require("C:/Users/Administrator/.workbuddy/binaries/node/workspace/node_modules/marked");
}
const md = (marked && marked.parse) ? marked.parse.bind(marked) : marked;

const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const site = manifest.site || {};
const base = (site.url || "").replace(/\/$/, "");

function xmlEscape(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function cdata(s) {
  return "<![CDATA[" + String(s).replace(/]]>/g, "]]&gt;") + "]]>";
}
function rfc822(dateStr) {
  const d = new Date(dateStr);
  return isNaN(d) ? new Date().toUTCString() : d.toUTCString();
}

const posts = (manifest.posts || []).slice().sort(
  (a, b) => new Date(b.date) - new Date(a.date)
);

const items = posts.map((p) => {
  const file = path.join(POSTS_DIR, p.slug + ".md");
  let body = "";
  try { body = fs.readFileSync(file, "utf8"); } catch (e) { body = ""; }
  const html = md(body);
  const link = base + "/post.html?slug=" + encodeURIComponent(p.slug);
  return `    <item>
      <title>${xmlEscape(p.title)}</title>
      <link>${xmlEscape(link)}</link>
      <guid isPermaLink="true">${xmlEscape(link)}</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <author>${xmlEscape(p.author || site.author || "")}</author>
${p.tags ? p.tags.map((t) => `      <category>${xmlEscape(t)}</category>`).join("\n") : ""}
      <description>${cdata(html)}</description>
    </item>`;
}).join("\n");

const lastBuild = rfc822(posts[0] ? posts[0].date : new Date());

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlEscape(site.title || "Blog")}</title>
    <link>${xmlEscape(base)}</link>
    <description>${xmlEscape(site.description || "")}</description>
    <language>${xmlEscape(site.lang || "zh-CN")}</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${xmlEscape(base + "/rss.xml")}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

fs.writeFileSync(OUT, xml, "utf8");
console.log("✅ 已生成 rss.xml，共 " + posts.length + " 篇文章");
