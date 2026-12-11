/* =========================================================
   日系蓝（002 风格）· 共享交互脚本
   打字机启动页 / 首屏隐藏顶栏 / 夜间纸色 / 搜索与标签筛选 / 两页吸附
   ========================================================= */
(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 启动页打字机：诗句 / 名言 ---------- */
  const POEMS = {
    bay: [
      { t: "行到水穷处，坐看云起时", by: "王维《终南别业》" },
      { t: "人间有味是清欢", by: "苏轼《浣溪沙》" },
      { t: "晚来天欲雪，能饮一杯无", by: "白居易《问刘十九》" }
    ],
    notes: [
      { t: "星垂平野阔，月涌大江流", by: "杜甫《旅夜书怀》" },
      { t: "人生如逆旅，我亦是行人", by: "苏轼《临江仙》" },
      { t: "星汉灿烂，若出其里", by: "曹操《观沧海》" }
    ],
    bias: [
      { t: "奇文共欣赏，疑义相与析", by: "陶渊明《移居》" },
      { t: "读书破万卷，下笔如有神", by: "杜甫《奉赠韦左丞丈》" },
      { t: "不戚戚于贫贱，不汲汲于富贵", by: "陶渊明《五柳先生传》" }
    ],
    magazine: [
      { t: "此中有真意，欲辨已忘言", by: "陶渊明《饮酒》" },
      { t: "一蓑烟雨任平生", by: "苏轼《定风波》" },
      { t: "众里寻他千百度", by: "辛弃疾《青玉案》" }
    ],
    bento: [
      { t: "闲看庭前花开花落", by: "《菜根谭》" },
      { t: "一箪食，一瓢饮", by: "《论语·雍也》" },
      { t: "偷得浮生半日闲", by: "李涉《题鹤林寺僧舍》" }
    ],
    timeline: [
      { t: "逝者如斯夫，不舍昼夜", by: "《论语·子罕》" },
      { t: "盛年不重来，一日难再晨", by: "陶渊明《杂诗》" },
      { t: "青山依旧在，几度夕阳红", by: "杨慎《临江仙》" }
    ]
  };

  const PHRASES = POEMS[document.body.dataset.poems] || POEMS.bay;
  const typed = document.getElementById("typed");
  const poemBy = document.getElementById("poemBy");

  const setPoemBy = (i) => {
    if (poemBy) poemBy.textContent = "—— " + PHRASES[i].by;
  };

  if (typed) {
    if (reduce) {
      typed.textContent = PHRASES[0].t;
      setPoemBy(0);
    } else {
      let p = 0;
      let i = 0;
      let deleting = false;

      const step = () => {
        const text = PHRASES[p].t;
        if (!deleting) {
          i += 1;
          typed.textContent = text.slice(0, i);
          if (i === text.length) {
            setPoemBy(p);
            deleting = true;
            window.setTimeout(step, 2400);
            return;
          }
          window.setTimeout(step, 100 + Math.random() * 80);
        } else {
          i -= 1;
          typed.textContent = text.slice(0, i);
          if (i === 0) {
            deleting = false;
            p = (p + 1) % PHRASES.length;
            if (poemBy) poemBy.textContent = "";
            window.setTimeout(step, 460);
            return;
          }
          window.setTimeout(step, 34);
        }
      };

      window.setTimeout(step, 700);
    }
  }

  /* ---------- 2. 顶栏状态 + 启动页淡出 ---------- */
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

  /* ---------- 3. 夜间纸色（记忆偏好） ---------- */
  const KEY = "gblog-night";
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

  /* ---------- 4. 搜索 + 标签 联合筛选 ---------- */
  const cards = Array.from(document.querySelectorAll("[data-tags]"));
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

  /* ---------- 5. 回到顶部 ---------- */
  const toTop = document.getElementById("toTop");
  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 6. 网站运行天数 ---------- */
  const runDays = document.getElementById("runDays");
  if (runDays) {
    const start = new Date(2023, 7, 1);
    const days = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000));
    runDays.textContent = days.toLocaleString("en-US");
  }

  /* ---------- 7. 入场 ---------- */
  if (!reduce && "IntersectionObserver" in window) {
    const targets = Array.from(document.querySelectorAll(".post, .row, .tile, .item"));
    targets.forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(20px)";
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
    targets.forEach((el) => io.observe(el));
  }

  /* ---------- 8. 便签条问候语 ---------- */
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

/* ---------- 9. 启动页 ⇄ 首页 吸附切换 ---------- */
(function () {
  const intro = document.getElementById("intro");
  if (!intro) return;

  const dots = Array.from(document.querySelectorAll(".snap-dots button"));
  const page2 = document.querySelector(".page");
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
