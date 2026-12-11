/* =========================================================
   006 · 侧栏 + 时间轴 — 交互脚本
   年份滚动启动页 / 分类与搜索筛选 / 侧栏导航高亮
   ========================================================= */
(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 启动页：年份从 0 滚到 2026 ---------- */
  const yearEl = document.getElementById("yearNum");
  if (yearEl) {
    const target = 2026;
    if (reduce) {
      yearEl.textContent = String(target);
    } else {
      let current = 0;
      const step = () => {
        current += Math.max(1, Math.round((target - current) / 9));
        if (current >= target) {
          yearEl.textContent = String(target);
          return;
        }
        yearEl.textContent = String(current).padStart(4, "0");
        window.setTimeout(step, 42);
      };
      window.setTimeout(step, 380);
    }
  }

  /* ---------- 2. 筛选（分类 + 搜索） ---------- */
  const items = Array.from(document.querySelectorAll(".item"));
  const noResult = document.getElementById("noResult");
  const searchInput = document.getElementById("searchMini");
  const sortBtns = Array.from(document.querySelectorAll(".sort-btn"));
  const state = { query: "", tag: "all" };

  const render = () => {
    const q = state.query.trim().toLowerCase();
    let shown = 0;

    items.forEach((item) => {
      const tags = (item.dataset.tags || "").toLowerCase();
      const text = item.textContent.toLowerCase();
      const okQuery = !q || text.includes(q) || tags.includes(q);
      const okTag = state.tag === "all" || tags.includes(state.tag.toLowerCase());
      const ok = okQuery && okTag;
      item.classList.toggle("is-hidden", !ok);
      if (ok) shown += 1;
    });

    if (noResult) noResult.hidden = shown !== 0;
  };

  sortBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tag = btn.dataset.tag;
      sortBtns.forEach((b) => b.classList.toggle("on", b === btn));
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

  /* ---------- 3. 侧栏导航：滚动高亮 ---------- */
  const navLinks = Array.from(document.querySelectorAll(".side-nav a"));
  const sections = navLinks
    .map((a) => {
      const id = a.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) => {
            a.classList.toggle("on", a.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-20% 0px -60% 0px" }
    );
    sections.forEach((sec) => io.observe(sec));
  }

  /* ---------- 4. 启动页淡出 ---------- */
  const intro = document.getElementById("intro");
  if (intro && !reduce) {
    let ticking = false;
    const onScroll = () => {
      const h = intro.offsetHeight || window.innerHeight;
      const p = Math.min(window.scrollY / (h * 0.85), 1);
      intro.style.opacity = String(1 - p * 0.85);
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
  }
})();
