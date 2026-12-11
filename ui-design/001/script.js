/* =========================================================
   001 · 极光毛玻璃 — 交互脚本
   ========================================================= */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 背景极光：指针视差 ---------- */
  const blobs = Array.from(document.querySelectorAll(".blob"));
  if (blobs.length && !reduceMotion) {
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let raf = null;

    window.addEventListener(
      "pointermove",
      (e) => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        targetX = (e.clientX / w - 0.5) * 2;
        targetY = (e.clientY / h - 0.5) * 2;
        if (!raf) raf = requestAnimationFrame(tick);
      },
      { passive: true }
    );

    function tick() {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;

      blobs.forEach((blob) => {
        const depth = Number(blob.dataset.depth || 20);
        blob.style.setProperty("--mx", (curX * depth).toFixed(1) + "px");
        blob.style.setProperty("--my", (curY * depth).toFixed(1) + "px");
      });

      if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    }
  }

  /* ---------- 2. 本地时间 ---------- */
  const clock = document.getElementById("localTime");
  if (clock) {
    const paint = () => {
      const d = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      clock.textContent = pad(d.getHours()) + ":" + pad(d.getMinutes());
    };
    paint();
    setInterval(paint, 20000);
  }

  /* ---------- 3. 音乐播放器（演示版：只跑进度条） ---------- */
  const player = document.querySelector("[data-playable]");
  const playBtn = document.getElementById("playBtn");
  const fill = document.getElementById("fill");
  const bar = document.getElementById("bar");
  const tCur = document.getElementById("tCur");

  if (player && playBtn && fill && bar) {
    const TOTAL = 260; // 4:20
    let seconds = 0;
    let timer = null;

    const fmt = (s) => {
      const m = Math.floor(s / 60);
      const r = Math.floor(s % 60);
      return String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
    };

    const paint = () => {
      fill.style.width = (seconds / TOTAL) * 100 + "%";
      bar.setAttribute("aria-valuenow", String(Math.round((seconds / TOTAL) * 100)));
      tCur.textContent = fmt(seconds);
    };

    const stop = () => {
      window.clearInterval(timer);
      timer = null;
    };

    const start = () => {
      stop();
      timer = window.setInterval(() => {
        seconds += 1;
        if (seconds >= TOTAL) {
          seconds = 0;
          stop();
          player.classList.remove("is-playing");
          playBtn.setAttribute("aria-label", "播放");
        }
        paint();
      }, 1000);
    };

    playBtn.addEventListener("click", () => {
      const playing = player.classList.toggle("is-playing");
      playBtn.setAttribute("aria-label", playing ? "暂停" : "播放");
      playing ? start() : stop();
    });

    bar.addEventListener("click", (e) => {
      const rect = bar.getBoundingClientRect();
      const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      seconds = Math.round(ratio * TOTAL);
      paint();
    });

    paint();
  }

  /* ---------- 4. 分类筛选 ---------- */
  const chips = Array.from(document.querySelectorAll(".chip"));
  const cards = Array.from(document.querySelectorAll(".post-card"));
  const emptyTip = document.getElementById("emptyTip");

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.toggle("is-on", c === chip));
      const key = chip.dataset.filter;
      let visible = 0;

      cards.forEach((card) => {
        const match = key === "all" || card.dataset.cat === key;
        card.classList.toggle("is-hidden", !match);
        if (match) {
          visible += 1;
          // 重新触发一次入场动画，筛选后不至于僵在那里
          card.classList.remove("in");
          window.requestAnimationFrame(() => card.classList.add("in"));
        }
      });

      if (emptyTip) emptyTip.hidden = visible !== 0;
    });
  });

  /* ---------- 5. 滚动入场 ---------- */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  if (!("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach((el, i) => {
      el.style.transitionDelay = Math.min(i * 60, 320) + "ms";
      io.observe(el);
    });
  }

  /* ---------- 6. 导航高亮跟随滚动 ---------- */
  const navLinks = Array.from(document.querySelectorAll(".nav a"));
  if (navLinks.length) {
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.forEach((l) => l.classList.toggle("is-active", l === link));
      });
    });
  }
})();
