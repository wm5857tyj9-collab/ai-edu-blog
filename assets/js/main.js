/* ============================================================
   main.js —— 首页：文章列表 + 标签分类 + 搜索
   ============================================================ */
(function () {
  "use strict";

  const grid = document.getElementById("postGrid");
  const tagBar = document.getElementById("tagBar");
  const searchInput = document.getElementById("search");
  const emptyState = document.getElementById("emptyState");
  const listTitle = document.getElementById("listTitle");
  document.getElementById("year").textContent = new Date().getFullYear();

  let posts = [];
  let activeTag = "全部";
  let keyword = "";

  // 读取文章清单
  fetch("content/manifest.json")
    .then((r) => {
      if (!r.ok) throw new Error("无法加载 manifest.json");
      return r.json();
    })
    .then((data) => {
      posts = (data.posts || []).slice().sort(
        (a, b) => new Date(b.date) - new Date(a.date)
      );
      renderTags();
      renderPosts();
    })
    .catch((err) => {
      grid.innerHTML =
        '<div class="empty-state">加载文章失败：' + err.message +
        "<br/>请通过本地服务器访问（见 README）。</div>";
    });

  // 构建标签栏（含数量统计）
  function renderTags() {
    const counts = {};
    posts.forEach((p) => (p.tags || []).forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
    const tags = ["全部", ...Object.keys(counts).sort((a, b) => counts[b] - counts[a])];

    tagBar.innerHTML = tags
      .map((t) => {
        const c = t === "全部" ? posts.length : counts[t];
        return (
          '<span class="tag-chip' + (t === activeTag ? " active" : "") +
          '" data-tag="' + esc(t) + '">' + esc(t) +
          '<span class="count">' + c + "</span></span>"
        );
      })
      .join("");

    tagBar.querySelectorAll(".tag-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        activeTag = chip.dataset.tag;
        tagBar.querySelectorAll(".tag-chip").forEach((c) =>
          c.classList.toggle("active", c.dataset.tag === activeTag)
        );
        renderPosts();
      });
    });
  }

  function renderPosts() {
    const kw = keyword.trim().toLowerCase();
    const filtered = posts.filter((p) => {
      const tagOk = activeTag === "全部" || (p.tags || []).includes(activeTag);
      const kwOk =
        !kw ||
        p.title.toLowerCase().includes(kw) ||
        (p.summary || "").toLowerCase().includes(kw) ||
        (p.tags || []).join(" ").toLowerCase().includes(kw);
      return tagOk && kwOk;
    });

    listTitle.textContent =
      activeTag === "全部" ? "全部文章" : "标签：" + activeTag + "（" + filtered.length + "）";

    if (!filtered.length) {
      grid.innerHTML = "";
      emptyState.style.display = "block";
      return;
    }
    emptyState.style.display = "none";

    grid.innerHTML = filtered
      .map(
        (p) => `
      <article class="post-card" data-slug="${esc(p.slug)}">
        <div class="meta">
          <span>📅 ${esc(p.date)}</span>
          ${p.reading ? `<span>⏱ ${esc(p.reading)}</span>` : ""}
        </div>
        <h3>${esc(p.title)}</h3>
        <p class="excerpt">${esc(p.summary || "")}</p>
        <div class="tags">${(p.tags || [])
          .map((t) => `<span class="t">#${esc(t)}</span>`)
          .join("")}</div>
      </article>`
      )
      .join("");

    grid.querySelectorAll(".post-card").forEach((card) => {
      card.addEventListener("click", () => {
        location.href = "post.html?slug=" + encodeURIComponent(card.dataset.slug);
      });
    });
  }

  searchInput.addEventListener("input", (e) => {
    keyword = e.target.value;
    renderPosts();
  });

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
})();
