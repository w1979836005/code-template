/* =========================================================
   002 · 标签页交互
   标签云 / 关键字 筛选 + 夜间纸色 + 回到顶部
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

  /* ---------- 3. 标签筛选 ---------- */
  const items = Array.from(document.querySelectorAll(".arc-item"));
  const pills = Array.from(document.querySelectorAll(".tag-pill"));
  const searchInput = document.getElementById("searchMini");
  const titleEl = document.getElementById("tagListTitle");
  const countEl = document.getElementById("tagListCount");
  const noResult = document.getElementById("noResult");

  const state = { tag: "all", q: "" };

  const apply = () => {
    const q = state.q.trim().toLowerCase();
    let shown = 0;

    items.forEach((item) => {
      const tags = (item.dataset.tags || "").toLowerCase();
      const text = item.textContent.toLowerCase();
      const okQ = !q || text.includes(q) || tags.includes(q);
      const okTag = state.tag === "all" || tags.includes(state.tag.toLowerCase());
      const ok = okQ && okTag;
      item.classList.toggle("is-hidden", !ok);
      if (ok) shown += 1;
    });

    if (titleEl && titleEl.firstChild) {
      titleEl.firstChild.textContent = state.tag === "all" ? "全部文章" : "标签 · " + state.tag;
    }
    if (countEl) countEl.textContent = shown + " 篇";
    if (noResult) noResult.hidden = shown !== 0;
  };

  const setTag = (tag) => {
    state.tag = tag;
    pills.forEach((pill) => pill.classList.toggle("is-active", pill.dataset.tag === tag));
    apply();
  };

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      setTag(state.tag === pill.dataset.tag ? "all" : pill.dataset.tag);
    });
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

  apply();

  /* ---------- 4. 支持 tag.html#夜色 直达某个标签 ---------- */
  const hash = decodeURIComponent((window.location.hash || "").replace("#", ""));
  if (hash && pills.some((P) => P.dataset.tag === hash)) setTag(hash);

  /* ---------- 5. 回到顶部 ---------- */
  const toTop = document.getElementById("toTop");
  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 6. 运行天数 ---------- */
  const runDays = document.getElementById("runDays");
  if (runDays) {
    const start = new Date(2023, 7, 1);
    const days = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000));
    runDays.textContent = days.toLocaleString("en-US");
  }

  /* ---------- 7. 列表错峰入场（CSS 用 --i 计算延迟） ---------- */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    items.forEach((item, i) => item.style.setProperty("--i", String(Math.min(i, 12))));
  }
})();
