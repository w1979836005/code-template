/* =========================================================
   005 · 便当网格 — 交互脚本
   字符乱序启动页 / 时钟 / 标签与搜索筛选
   ========================================================= */
(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 启动页：字符乱序归位 ---------- */
  const scrambleEl = document.getElementById("scramble");
  if (scrambleEl && !reduce) {
    const final = scrambleEl.dataset.text || scrambleEl.textContent;
    const pool = "字节流读写慢生活柿子湾代码日志山川月夜";
    let frame = 0;
    const total = 26;
    const chars = [...final];

    const tick = () => {
      frame += 1;
      const settled = Math.floor((frame / total) * chars.length);
      scrambleEl.textContent = chars
        .map((ch, i) => {
          if (i < settled || ch === " " || ch === "，") return ch;
          return pool[Math.floor(Math.random() * pool.length)];
        })
        .join("");
      if (frame < total) {
        window.setTimeout(tick, 55);
      } else {
        scrambleEl.textContent = final;
      }
    };
    scrambleEl.textContent = "";
    window.setTimeout(tick, 420);
  }

  /* ---------- 2. 时钟 ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const now = () => {
    const d = new Date();
    return pad(d.getHours()) + ":" + pad(d.getMinutes());
  };
  ["clock", "nowClock"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = now();
  });
  window.setInterval(() => {
    ["clock", "nowClock"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = now();
    });
  }, 30000);

  /* ---------- 3. 顶栏滚动状态 ---------- */
  let ticking = false;
  const onScroll = () => {
    document.body.classList.toggle("scrolled", window.scrollY > 24);
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  onScroll();

  /* ---------- 4. 标签 + 搜索筛选 ---------- */
  const tiles = Array.from(document.querySelectorAll(".tile[data-tags]"));
  const items = Array.from(document.querySelectorAll("#moreList li"));
  const searchInput = document.getElementById("searchMini");
  const tagBtns = Array.from(document.querySelectorAll("#tagCloud button"));
  const noResult = document.getElementById("noResult");
  const countTip = document.getElementById("countTip");

  const state = { query: "", tag: "all" };

  const render = () => {
    const q = state.query.trim().toLowerCase();
    const matches = (el) => {
      const tags = (el.dataset.tags || "").toLowerCase();
      const text = el.textContent.toLowerCase();
      const okQuery = !q || text.includes(q) || tags.includes(q);
      const okTag = state.tag === "all" || tags.includes(state.tag.toLowerCase());
      return okQuery && okTag;
    };

    tiles.forEach((tile) => tile.classList.toggle("is-dim", !matches(tile)));

    let shown = 0;
    items.forEach((item) => {
      const ok = matches(item);
      item.classList.toggle("is-hidden", !ok);
      if (ok) shown += 1;
    });

    if (noResult) noResult.hidden = shown !== 0;
    if (countTip) countTip.textContent = "共 " + shown + " 篇";
  };

  tagBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tag = state.tag === btn.dataset.tag ? "all" : btn.dataset.tag;
      tagBtns.forEach((b) => b.classList.toggle("on", b.dataset.tag === state.tag));
      render();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      state.query = searchInput.value;
      render();
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        searchInput.value = "";
        state.query = "";
        render();
      }
    });
  }
})();
