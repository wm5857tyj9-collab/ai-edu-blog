/* ============================================================
   gen-seo.js —— 生成 sitemap.xml 与 robots.txt
   依赖 content/manifest.json 中的 site.url（请先改成你的真实域名）
   用法：node gen-seo.js
   ============================================================ */
const fs = require("fs");
const path = require("path");

const root = __dirname;
const manifest = JSON.parse(
  fs.readFileSync(path.join(root, "content/manifest.json"), "utf8")
);

const siteUrl = (manifest.site && manifest.site.url || "").replace(/\/+$/, "");
if (!siteUrl || siteUrl.indexOf("your-name") !== -1) {
  console.warn(
    "⚠️  请先把 content/manifest.json 里的 site.url 改成你的真实域名，" +
    "再运行本脚本（否则 sitemap / robots 里的链接会是占位地址）。"
  );
}

const posts = manifest.posts || [];

// 站点内所有可索引页面
const urls = [siteUrl + "/", siteUrl + "/about.html"].concat(
  posts.map((p) => siteUrl + "/post.html?slug=" + encodeURIComponent(p.slug))
);

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls
    .map(
      (u) =>
        "  <url>\n    <loc>" + esc(u) + "</loc>\n    <changefreq>weekly</changefreq>\n  </url>"
    )
    .join("\n") +
  "\n</urlset>\n";

fs.writeFileSync(path.join(root, "sitemap.xml"), sitemap);

const robots =
  "User-agent: *\n" +
  "Allow: /\n" +
  "\n" +
  "Sitemap: " + siteUrl + "/sitemap.xml\n";

fs.writeFileSync(path.join(root, "robots.txt"), robots);

console.log("✅ 已生成 sitemap.xml（" + urls.length + " 个地址）和 robots.txt");
console.log("   站点地址：" + (siteUrl || "(未设置)"));
