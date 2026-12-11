/* =========================================================
   002 · 蓝色日系博客 — 交互脚本
   打字机启动页 / 主题切换 / 搜索与标签筛选
   ========================================================= */
(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 启动页打字机 ---------- */
  const typed = document.getElementById("typed");
  const PHRASES = [
    "把日子过成一条河",
    "写代码的人，也在写生活",
    "在柿子湾，时间很慢"
  ];

  if (typed) {
    if (reduce) {
      typed.textContent = PHRASES[0];
    } else {
      let p = 0;
      let i = 0;
      let deleting = false;

      const step = () => {
        const text = PHRASES[p];
        if (!deleting) {
          i += 1;
          typed.textContent = text.slice(0, i);
          if (i === text.length) {
            deleting = true;
            window.setTimeout(step, 2100);
            return;
          }
          window.setTimeout(step, 92 + Math.random() * 70);
        } else {
          i -= 1;
          typed.textContent = text.slice(0, i);
          if (i === 0) {
            deleting = false;
            p = (p + 1) % PHRASES.length;
            window.setTimeout(step, 420);
            return;
          }
          window.setTimeout(step, 42);
        }
      };

      window.setTimeout(step, 700);
    }
  }

  /* ---------- 2. 启动页时钟 ---------- */
  const clock = document.getElementById("introClock");
  if (clock) {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    clock.textContent = pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  /* ---------- 3. 顶栏状态 + 启动页淡出 ---------- */
  const intro = document.getElementById("intro");
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    document.body.classList.toggle("scrolled", y > 24);

    if (intro && !reduce) {
      const h = intro.offsetHeight || window.innerHeight;
      const p = Math.min(y / (h * 0.8), 1);
      intro.style.opacity = String(1 - p * 0.9);
      intro.style.transform = "translateY(" + (-p * 40).toFixed(1) + "px)";
    }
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

  /* ---------- 4. 夜间纸色（记忆偏好） ---------- */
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

  /* ---------- 5. 搜索 + 标签 联合筛选 ---------- */
  const cards = Array.from(document.querySelectorAll("#cards .post"));
  const noResult = document.getElementById("noResult");
  const searchInput = document.getElementById("searchMini");
  const sortBtns = Array.from(document.querySelectorAll(".sort-btn"));
  const tagBtns = Array.from(document.querySelectorAll("#tagCloud button"));

  const state = { query: "", tag: "all" };

  const applyFilter = () => {
    const q = state.query.trim().toLowerCase();
    let shown = 0;

    cards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      const tags = (card.dataset.tags || "").toLowerCase();
      const matchQuery = !q || text.includes(q) || tags.includes(q);
      const matchTag = state.tag === "all" || tags.includes(state.tag.toLowerCase());
      const ok = matchQuery && matchTag;
      card.classList.toggle("is-hidden", !ok);
      if (ok) shown += 1;
    });

    if (noResult) noResult.hidden = shown !== 0;
  };

  const setTag = (tag) => {
    state.tag = tag;
    sortBtns.forEach((b) => b.classList.toggle("on", b.dataset.tag === tag));
    tagBtns.forEach((b) => b.classList.toggle("on", b.dataset.tag === tag));
    applyFilter();
  };

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      state.query = searchInput.value;
      applyFilter();
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        searchInput.value = "";
        state.query = "";
        applyFilter();
      }
    });
  }

  sortBtns.forEach((btn) => {
    btn.addEventListener("click", () => setTag(btn.dataset.tag));
  });

  tagBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setTag(state.tag === btn.dataset.tag ? "all" : btn.dataset.tag);
    });
  });

  /* ---------- 6. 回到顶部 ---------- */
  const toTop = document.getElementById("toTop");
  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 7. 网站运行天数 ---------- */
  const runDays = document.getElementById("runDays");
  if (runDays) {
    const start = new Date(2023, 7, 1); // 2023-08-01 开站
    const days = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000));
    runDays.textContent = days.toLocaleString("en-US");
  }

  /* ---------- 8. 卡片入场 ---------- */
  if (!reduce && "IntersectionObserver" in window) {
    cards.forEach((card) => {
      card.style.opacity = "0";
      card.style.transform = "translateY(20px)";
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          window.setTimeout(() => {
            el.style.transition = "opacity .6s ease, transform .6s cubic-bezier(.2,.7,.3,1), box-shadow .5s";
            el.style.opacity = "1";
            el.style.transform = "translateY(0)";
          }, i * 70);
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );
    cards.forEach((card) => io.observe(card));
  }

  /* ---------- 9. 便签条问候语 ---------- */
  const quote = document.querySelector(".quote-bar p");
  if (quote) {
    const h = new Date().getHours();
    const greet =
      h < 6 ? "夜深了，河面上还有月光。" :
      h < 11 ? "早安，今天的风是甜的。" :
      h < 14 ? "午后了，泡杯茶再翻两页。" :
      h < 18 ? "光影正好，慢慢读。" :
      "傍晚好，船要回港了。";
    const span = quote.querySelector(".quote-fade");
    if (span) span.textContent = "—— " + greet;
  }
})();

/* ---------- 10. 启动页 ⇄ 首页 吸附切换 ---------- */
(function () {
  const intro = document.getElementById("intro");
  if (!intro) return;

  const dots = Array.from(document.querySelectorAll(".snap-dots button"));
  const page2 = document.querySelector(".page");
  /* 用第二页的真实起点做吸附目标，避免误差 */
  const H = () => {
    const y = page2 ? page2.offsetTop : intro.offsetHeight;
    return Math.max(y, window.innerHeight * 0.6);
  };
  let locked = false;

  const paint = () => {
    const atIntro = window.scrollY < H() * 0.5;
    document.body.classList.toggle("at-intro", atIntro);
    dots.forEach((d, i) => d.classList.toggle("on", (i === 0) === atIntro));
  };

  const go = (y) => {
    locked = true;
    window.scrollTo({ top: y, behavior: "smooth" });
    paint();
    window.setTimeout(() => {
      locked = false;
      paint();
    }, 820);
  };

  /* 滚轮：在第一页任意位置向下 → 弹到首页；在首页顶部向上 → 弹回第一页 */
  window.addEventListener(
    "wheel",
    (e) => {
      if (locked || e.ctrlKey) return;
      const y = window.scrollY;
      const top = H();
      if (e.deltaY > 0 && y < top * 0.55) {
        e.preventDefault();
        go(top);
      } else if (e.deltaY < 0 && y > 0 && y <= top + 80) {
        e.preventDefault();
        go(0);
      }
    },
    { passive: false }
  );

  /* 触屏：轻扫同样吸附 */
  let startY = 0;
  window.addEventListener("touchstart", (e) => {
    startY = e.touches[0].clientY;
  }, { passive: true });
  window.addEventListener(
    "touchend",
    (e) => {
      if (locked) return;
      const dy = startY - e.changedTouches[0].clientY;
      if (Math.abs(dy) < 46) return;
      const y = window.scrollY;
      const top = H();
      if (dy > 0 && y < top * 0.55) go(top);
      else if (dy < 0 && y > 0 && y <= top + 80) go(0);
    },
    { passive: true }
  );

  /* 键盘 */
  document.addEventListener("keydown", (e) => {
    if (locked) return;
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") return;
    const y = window.scrollY;
    const top = H();
    if ((e.key === "ArrowDown" || e.key === "PageDown") && y < top * 0.55) {
      e.preventDefault();
      go(top);
    } else if ((e.key === "ArrowUp" || e.key === "PageUp") && y > 0 && y <= top + 80) {
      e.preventDefault();
      go(0);
    }
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => go(dot.dataset.goto === "0" ? 0 : H()));
  });

  window.addEventListener("scroll", paint, { passive: true });
  window.addEventListener("resize", paint);
  paint();
})();
