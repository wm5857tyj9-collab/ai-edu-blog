/* ============================================================
   post.js —— 文章详情：读取 Markdown、渲染、目录、进度条、评论
   ============================================================ */
(function () {
  "use strict";

  const root = document.getElementById("postRoot");
  document.getElementById("year").textContent = new Date().getFullYear();

  // 配置 marked：支持 GitHub 风格换行
  if (window.marked && marked.setOptions) {
    marked.setOptions({ breaks: true, gfm: true });
  }

  function getParam(name) {
    return new URLSearchParams(location.search).get(name);
  }

  const slug = getParam("slug");
  if (!slug) {
    root.innerHTML = '<div class="empty-state">未指定文章。<a href="index.html">返回首页</a></div>';
    return;
  }

  Promise.all([
    fetch("content/manifest.json").then((r) => r.json()),
    fetch("content/posts/" + slug + ".md").then((r) => {
      if (!r.ok) throw new Error("文章不存在");
      return r.text();
    }),
  ])
    .then(([manifest, md]) => {
      const meta = (manifest.posts || []).find((p) => p.slug === slug) || {};
      window.__POST_META__ = meta;
      renderArticle(meta, md, manifest);
    })
    .catch((err) => {
      root.innerHTML =
        '<div class="empty-state">加载失败：' + err.message +
        "<br/><a href='index.html'>返回首页</a></div>";
    });

  function renderArticle(meta, md, manifest) {
    const html = window.marked ? marked.parse(md) : "<pre>" + esc(md) + "</pre>";
    const tags = (meta.tags || [])
      .map((t) => `<span class="t">#${esc(t)}</span>`)
      .join("");

    root.innerHTML = `
      <div class="post-header">
        <a class="back" href="index.html">← 返回文章列表</a>
        <h1>${esc(meta.title || "未命名文章")}</h1>
        <div class="post-meta">
          <span>📅 ${esc(meta.date || "")}</span>
          ${meta.author ? `<span>✍️ ${esc(meta.author)}</span>` : ""}
          ${meta.reading ? `<span>⏱ 阅读约 ${esc(meta.reading)}</span>` : ""}
        </div>
        ${tags ? `<div class="tags">${tags}</div>` : ""}
      </div>
      <div class="post-layout">
        <article class="article">${html}</article>
        <aside class="toc-side">
          <div class="toc-inner">
            <div class="toc-title">📑 本文目录</div>
            <nav id="toc" class="toc-nav"></nav>
          </div>
        </aside>
      </div>
      <section id="comments" class="comments"></section>
    `;

    buildTOC();
    setupReadingProgress();
    if (window.initComments) window.initComments(slug);

    document.title = (meta.title || "文章") + " · AI 赋能教育";
    setupSEO(meta, slug, manifest);
  }

  // 为单篇文章补全 SEO：canonical / OG / 描述 / Article 结构化数据
  function setupSEO(meta, slug, manifest) {
    const base = ((manifest && manifest.site && manifest.site.url) || location.origin)
      .replace(/\/+$/, "");
    const url = base + "/post.html?slug=" + encodeURIComponent(slug);
    const title = (meta.title || "文章") + " · AI 赋能教育";
    const desc = meta.summary || "AI 赋能教育 · 文章详情";

    const set = (sel, attr, val) => {
      const el = document.querySelector(sel);
      if (el) el.setAttribute(attr, val);
    };
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", desc);
    set('meta[property="og:title"]', "content", title);
    set('meta[property="og:description"]', "content", desc);
    set('meta[property="og:url"]', "content", url);
    set("#canonical", "href", url);

    // Article 结构化数据（帮助搜索引擎理解文章内容）
    const json = {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": meta.title || "文章",
      "description": desc,
      "datePublished": meta.date || "",
      "author": { "@type": "Person", "name": meta.author || (manifest && manifest.site && manifest.site.author) || "" },
      "publisher": { "@type": "Organization", "name": (manifest && manifest.site && manifest.site.title) || "AI 赋能教育" },
      "keywords": (meta.tags || []).join(", "),
      "inLanguage": (manifest && manifest.site && manifest.site.lang) || "zh-CN",
      "url": url,
    };
    const old = document.getElementById("ld-article");
    if (old) old.remove();
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.id = "ld-article";
    s.textContent = JSON.stringify(json);
    document.head.appendChild(s);
  }

  // 根据标题生成目录 + 滚动高亮
  function buildTOC() {
    const article = root.querySelector(".article");
    const toc = root.querySelector("#toc");
    if (!article || !toc) return;

    const heads = article.querySelectorAll("h2, h3");
    if (!heads.length) {
      const side = root.querySelector(".toc-side");
      if (side) side.style.display = "none";
      return;
    }

    heads.forEach((h, i) => {
      if (!h.id) {
        h.id = "h-" + i + "-" + h.textContent.trim().toLowerCase()
          .replace(/[^\w\u4e00-\u9fa5]+/g, "-").replace(/^-+|-+$/g, "");
      }
      const a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent;
      a.className = "toc-link lvl-" + h.tagName.toLowerCase();
      toc.appendChild(a);
    });

    // 滚动高亮当前章节
    const links = Array.from(toc.querySelectorAll("a"));
    const byId = {};
    links.forEach((a) => (byId[a.getAttribute("href").slice(1)] = a));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && byId[e.target.id]) {
            links.forEach((l) => l.classList.remove("active"));
            byId[e.target.id].classList.add("active");
          }
        });
      },
      { rootMargin: "0px 0px -70% 0px", threshold: 0 }
    );
    heads.forEach((h) => observer.observe(h));
  }

  // 顶部阅读进度条
  function setupReadingProgress() {
    const bar = document.getElementById("readingProgress");
    if (!bar) return;
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
      bar.style.width = pct + "%";
    };
    document.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
})();
