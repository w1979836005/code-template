/* =========================================================
   002 · 分类页交互
   分类卡片 / 标签 / 关键字 三重筛选 + 夜间纸色 + 回到顶部
   ========================================================= */
(function () {
  "use strict";

  /* ---------- 1. 顶栏滚动状态 ---------- */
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

  /* ---------- 2. 夜间纸色（与首页同一个开关） ---------- */
  const KEY = "persimmon-night";
  const themeBtns = [document.getElementById("themeBtn"), document.getElementById("railTheme")].filter(Boolean);

  const applyTheme = (night) => {
    document.body.classList.toggle("night", night);
    themeBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(night));
      btn.style.color = night ? "#8fe3ff" : "";
    });
  };

  let night = false;
  try {
    night = localStorage.getItem(KEY) === "1";
  } catch (e) {
    /* ignore */
  }
  applyTheme(night);

  themeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      night = !document.body.classList.contains("night");
      applyTheme(night);
      try {
        localStorage.setItem(KEY, night ? "1" : "0");
      } catch (e) {
        /* ignore */
      }
    });
  });

  /* ---------- 3. 分类筛选 ---------- */
  const items = Array.from(document.querySelectorAll(".arc-item"));
  const cards = Array.from(document.querySelectorAll(".cat-card"));
  const tagBtns = Array.from(document.querySelectorAll("#tagCloud button"));
  const searchInput = document.getElementById("searchMini");
  const titleEl = document.getElementById("catListTitle");
  const countEl = document.getElementById("catListCount");
  const noResult = document.getElementById("noResult");

  const state = { cat: "all", tag: "all", q: "" };

  const apply = () => {
    const q = state.q.trim().toLowerCase();
    let shown = 0;

    items.forEach((item) => {
      const cat = item.dataset.cat || "";
      const tags = (item.dataset.tags || "").toLowerCase();
      const text = item.textContent.toLowerCase();
      const okQ = !q || text.includes(q) || tags.includes(q) || cat.toLowerCase().includes(q);
      const okCat = state.cat === "all" || cat === state.cat;
      const okTag = state.tag === "all" || tags.includes(state.tag.toLowerCase());
      const ok = okQ && okCat && okTag;
      item.classList.toggle("is-hidden", !ok);
      if (ok) shown += 1;
    });

    if (titleEl && titleEl.firstChild) {
      titleEl.firstChild.textContent = state.cat === "all" ? "全部文章" : state.cat;
    }
    if (countEl) countEl.textContent = shown + " 篇";
    if (noResult) noResult.hidden = shown !== 0;
  };

  const setCat = (cat) => {
    state.cat = cat;
    cards.forEach((card) => card.classList.toggle("is-active", card.dataset.cat === cat));
    apply();
  };

  cards.forEach((card) => {
    card.addEventListener("click", () => setCat(card.dataset.cat));
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      state.q = searchInput.value;
      apply();
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        searchInput.value = "";
        state.q = "";
        apply();
      }
    });
  }

  tagBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tag = state.tag === btn.dataset.tag ? "all" : btn.dataset.tag;
      tagBtns.forEach((b) => b.classList.toggle("on", b.dataset.tag === state.tag));
      apply();
    });
  });

  apply();

  /* ---------- 支持 category.html#建站项目 直达某个分类 ---------- */
  const hash = decodeURIComponent((window.location.hash || "").replace("#", ""));
  if (hash && cards.some((card) => card.dataset.cat === hash)) setCat(hash);

  /* ---------- 4. 回到顶部 ---------- */
  const toTop = document.getElementById("toTop");
  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 5. 运行天数 ---------- */
  const runDays = document.getElementById("runDays");
  if (runDays) {
    const start = new Date(2023, 7, 1);
    const days = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000));
    runDays.textContent = days.toLocaleString("en-US");
  }

  /* ---------- 6. 列表错峰入场（CSS 用 --i 计算延迟） ---------- */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    items.forEach((item, i) => item.style.setProperty("--i", String(Math.min(i, 12))));
  }
})();
