/* =========================================================
   002 · 友链页交互
   站内搜索 / 一键复制本站信息 / 夜间纸色 / 回到顶部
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

  /* ---------- 3. 搜索站点 ---------- */
  const cards = Array.from(document.querySelectorAll(".link-card"));
  const searchInput = document.getElementById("searchMini");
  const noResult = document.getElementById("noResult");

  const filter = () => {
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    let shown = 0;

    cards.forEach((card) => {
      const ok = !q || card.textContent.toLowerCase().includes(q);
      card.classList.toggle("is-hidden", !ok);
      if (ok) shown += 1;
    });

    if (noResult) noResult.hidden = shown !== 0;
  };

  if (searchInput) {
    searchInput.addEventListener("input", filter);
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        searchInput.value = "";
        filter();
      }
    });
  }

  /* ---------- 4. 一键复制本站信息 ---------- */
  const flash = (btn, text) => {
    const old = btn.dataset.label || btn.textContent;
    btn.dataset.label = old;
    btn.textContent = text;
    btn.classList.add("is-done");
    window.setTimeout(() => {
      btn.textContent = old;
      btn.classList.remove("is-done");
    }, 1300);
  };

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    /* file:// 或旧浏览器：临时 textarea + execCommand */
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  };

  Array.from(document.querySelectorAll(".copy-btn")).forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.dataset.copy || "";
      copyText(text)
        .then((ok) => flash(btn, ok ? "已复制" : "请手动复制"))
        .catch(() => flash(btn, "请手动复制"));
    });
  });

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

  /* ---------- 7. 卡片错峰入场（CSS 用 --i 计算延迟） ---------- */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    cards.forEach((card, i) => card.style.setProperty("--i", String(Math.min(i, 12))));
  }
})();
