/* =========================================================
   002 · 归档页交互
   年份 / 标签 / 关键字 三重筛选 + 夜间纸色 + 回到顶部
   ========================================================= */
(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    /* localStorage 不可用时忽略 */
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

  /* ---------- 3. 归档筛选 ---------- */
  const items = Array.from(document.querySelectorAll(".arc-item"));
  const groups = Array.from(document.querySelectorAll(".arc-year"));
  const yearBtns = Array.from(document.querySelectorAll("#yearTabs .sort-btn"));
  const tagBtns = Array.from(document.querySelectorAll("#tagCloud button"));
  const inputs = [document.getElementById("searchMini"), document.getElementById("searchArchive")].filter(Boolean);
  const noResult = document.getElementById("noResult");
  const arcCount = document.getElementById("arcCount");

  const state = { year: "all", tag: "all", q: "" };

  const LIMIT = 6;            // 每年最多直接列出多少篇
  let filterActive = false;   // 有筛选时不做折叠，直接展示全部命中项

  /* 年份分组：超过 LIMIT 篇就折叠，留一个「展开」按钮 */
  const applyCollapse = () => {
    const chevron = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

    groups.forEach((group) => {
      const btn = group.querySelector(".arc-more");
      const list = Array.from(group.querySelectorAll(".arc-item"));
      const open = group.classList.contains("is-open");
      const extra = Math.max(0, list.length - LIMIT);

      if (btn) {
        btn.hidden = extra === 0 || filterActive;
        btn.classList.toggle("is-open", open);
        if (extra > 0) {
          btn.innerHTML = open && !filterActive
            ? "收起 " + chevron
            : "还有 <em>" + extra + "</em> 篇，展开 " + chevron;
        }
      }

      list.forEach((item, i) => {
        item.classList.toggle("is-collapsed", !filterActive && !open && i >= LIMIT);
      });
    });
  };

  const apply = () => {
    const q = state.q.trim().toLowerCase();
    let shown = 0;

    items.forEach((item) => {
      const tags = (item.dataset.tags || "").toLowerCase();
      const year = item.dataset.year || "";
      const text = item.textContent.toLowerCase();
      const okQ = !q || text.includes(q) || tags.includes(q) || year.includes(q);
      const okYear = state.year === "all" || year === state.year;
      const okTag = state.tag === "all" || tags.includes(state.tag.toLowerCase());
      const ok = okQ && okYear && okTag;
      item.classList.toggle("is-hidden", !ok);
      if (ok) shown += 1;
    });

    filterActive = !!(q || state.year !== "all" || state.tag !== "all");

    /* 整组都被筛掉时，年份标题也一起收起 */
    groups.forEach((group) => {
      const visible = group.querySelectorAll(".arc-item:not(.is-hidden)").length;
      group.classList.toggle("is-hidden", visible === 0);
    });

    applyCollapse();

    if (noResult) noResult.hidden = shown !== 0;
    if (arcCount) arcCount.textContent = "共 " + shown + " 篇";
  };

  const setYear = (year) => {
    state.year = year;
    yearBtns.forEach((btn) => btn.classList.toggle("on", btn.dataset.year === year));
    apply();
  };

  inputs.forEach((input) => {
    input.addEventListener("input", () => {
      state.q = input.value;
      inputs.forEach((other) => {
        if (other !== input) other.value = input.value;
      });
      apply();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        state.q = "";
        inputs.forEach((other) => { other.value = ""; });
        apply();
      }
    });
  });

  yearBtns.forEach((btn) => {
    btn.addEventListener("click", () => setYear(btn.dataset.year));
  });

  tagBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tag = state.tag === btn.dataset.tag ? "all" : btn.dataset.tag;
      tagBtns.forEach((b) => b.classList.toggle("on", b.dataset.tag === state.tag));
      apply();
    });
  });

  /* 年份分组的「展开 / 收起」 */
  document.querySelectorAll(".arc-more").forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.closest(".arc-year");
      if (!group) return;
      group.classList.toggle("is-open");
      applyCollapse();
    });
  });

  apply();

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
    const start = new Date(2023, 7, 1); // 2023-08-01 开站
    const days = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000));
    runDays.textContent = days.toLocaleString("en-US");
  }

  /* ---------- 6. 列表错峰入场（CSS 用 --i 计算延迟） ---------- */
  if (!reduce) {
    items.forEach((item, i) => item.style.setProperty("--i", String(Math.min(i, 12))));
  }
})();
