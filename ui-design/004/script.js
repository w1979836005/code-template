/* =========================================================
   004 · 杂志式单栏 — 交互脚本
   逐字升起启动页 / 顶栏滚动状态 / 分类与搜索筛选
   ========================================================= */
(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 启动页：逐字升起 ---------- */
  const title = document.getElementById("introTitle");
  if (title && !reduce) {
    const text = title.textContent.trim();
    title.textContent = "";
    [...text].forEach((ch, i) => {
      const span = document.createElement("span");
      span.className = "ch";
      span.textContent = ch;
      span.style.animationDelay = (0.16 + i * 0.06).toFixed(2) + "s";
      title.appendChild(span);
    });
  }

  /* ---------- 2. 顶栏滚动状态 ---------- */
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

  /* ---------- 3. 筛选（分类 + 标签 + 搜索） ---------- */
  const rows = Array.from(document.querySelectorAll(".row"));
  const noResult = document.getElementById("noResult");
  const searchInput = document.getElementById("searchMini");
  const sortBtns = Array.from(document.querySelectorAll(".sort-btn"));
  const tagBtns = Array.from(document.querySelectorAll("#tagBar button"));

  const state = { query: "", tag: "all" };

  const render = () => {
    const q = state.query.trim().toLowerCase();
    let shown = 0;

    rows.forEach((row) => {
      const tags = (row.dataset.tags || "").toLowerCase();
      const text = row.textContent.toLowerCase();
      const okQuery = !q || text.includes(q) || tags.includes(q);
      const okTag = state.tag === "all" || tags.includes(state.tag.toLowerCase());
      const ok = okQuery && okTag;
      row.classList.toggle("is-hidden", !ok);
      if (ok) shown += 1;
    });

    if (noResult) noResult.hidden = shown !== 0;
  };

  const setTag = (tag) => {
    state.tag = tag;
    sortBtns.forEach((b) => b.classList.toggle("on", b.dataset.tag === tag));
    tagBtns.forEach((b) => b.classList.toggle("on", b.dataset.tag === tag));
    render();
  };

  sortBtns.forEach((btn) => btn.addEventListener("click", () => setTag(btn.dataset.tag)));

  tagBtns.forEach((btn) =>
    btn.addEventListener("click", () => setTag(state.tag === btn.dataset.tag ? "all" : btn.dataset.tag))
  );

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

  /* ---------- 4. 行入场 ---------- */
  if (!reduce && "IntersectionObserver" in window) {
    rows.forEach((row) => {
      row.style.opacity = "0";
      row.style.transform = "translateY(24px)";
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.style.transition = "opacity .65s ease, transform .65s cubic-bezier(.2,.7,.3,1), box-shadow .5s";
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    rows.forEach((row) => io.observe(row));
  }
})();
