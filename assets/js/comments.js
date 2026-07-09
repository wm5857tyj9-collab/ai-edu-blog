/* ============================================================
   comments.js —— 评论组件
   默认：浏览器 localStorage 本地评论（演示用，仅本机可见）
   如需全站共享评论：在 post.html 注入 window.GISCUS_CONFIG 即可自动切换为 Giscus
   ============================================================ */
(function () {
  "use strict";

  window.initComments = function (slug) {
    const box = document.getElementById("comments");
    if (!box) return;

    // —— 若配置了 Giscus，则使用第三方评论系统（全站共享）——
    if (window.GISCUS_CONFIG && window.GISCUS_CONFIG.repo) {
      renderGiscus(box, slug);
      return;
    }

    // —— 否则使用 localStorage 本地评论 ——
    renderLocal(box, slug);
  };

  /* ---------------- 本地评论（localStorage） ---------------- */
  function renderLocal(box, slug) {
    const KEY = "blog-comments::" + slug;
    const NAME_KEY = "blog-guest-name";

    function load() {
      try { return JSON.parse(localStorage.getItem(KEY)) || []; }
      catch (e) { return []; }
    }
    function save(list) {
      localStorage.setItem(KEY, JSON.stringify(list));
    }

    function fmt(ts) {
      const d = new Date(ts);
      const p = (n) => (n < 10 ? "0" + n : n);
      return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) +
        " " + p(d.getHours()) + ":" + p(d.getMinutes());
    }

    function render() {
      const list = load();
      const items = list.slice().reverse().map((c) => `
        <li class="cmt">
          <div class="cmt-head">
            <span class="cmt-avatar">${(c.name || "匿")[0]}</span>
            <span class="cmt-name">${esc(c.name || "匿名")}</span>
            <span class="cmt-time">${fmt(c.ts)}</span>
          </div>
          <div class="cmt-body">${esc(c.text)}</div>
        </li>`).join("");

      box.innerHTML = `
        <h2 class="comments-title">💬 评论 <span class="cmt-count">${list.length}</span></h2>
        <div class="cmt-note">评论保存在你的浏览器本地（演示用，仅本机可见）。如需全站共享评论，可接入 Giscus / Disqus。</div>
        <form class="cmt-form" id="cmtForm">
          <input id="cmtName" class="cmt-input" type="text" maxlength="20"
                 placeholder="昵称（可选）" value="${esc(localStorage.getItem(NAME_KEY) || "")}" />
          <textarea id="cmtText" class="cmt-text" maxlength="500"
                    placeholder="写下你的想法…（支持纯文本）" required></textarea>
          <div class="cmt-actions">
            <button type="submit" class="cmt-btn">发表评论</button>
          </div>
        </form>
        <ul class="cmt-list">${items || '<li class="cmt-empty">还没有评论，来抢沙发吧～</li>'}</ul>
      `;

      const form = box.querySelector("#cmtForm");
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = box.querySelector("#cmtName").value.trim() || "匿名";
        const text = box.querySelector("#cmtText").value.trim();
        if (!text) return;
        localStorage.setItem(NAME_KEY, name);
        const list2 = load();
        list2.push({ name, text, ts: Date.now() });
        save(list2);
        render();
        box.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }

    render();
  }

  /* ---------------- Giscus（可选，全站共享） ---------------- */
  function renderGiscus(box, slug) {
    const c = window.GISCUS_CONFIG;
    box.innerHTML = `<h2 class="comments-title">💬 评论</h2>
      <div class="giscus"></div>`;
    const s = document.createElement("script");
    s.src = "https://giscus.app/client.js";
    s.async = true;
    s.crossOrigin = "anonymous";
    s.setAttribute("data-repo", c.repo);
    s.setAttribute("data-repo-id", c.repoId || "");
    s.setAttribute("data-category", c.category || "Announcements");
    s.setAttribute("data-category-id", c.categoryId || "");
    s.setAttribute("data-mapping", c.mapping || "pathname");
    s.setAttribute("data-term", slug);
    s.setAttribute("data-reactions-enabled", c.reactions || "1");
    s.setAttribute("data-emit-metadata", "0");
    s.setAttribute("data-input-position", c.inputPosition || "bottom");
    s.setAttribute("data-theme", c.theme || "preferred_color_scheme");
    s.setAttribute("data-lang", c.lang || "zh-CN");
    s.setAttribute("data-loading", "lazy");
    box.appendChild(s);
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
})();
