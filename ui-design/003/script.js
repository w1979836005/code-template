/* =========================================================
   003 · 编辑体反常规 — 交互脚本
   ========================================================= */
(function () {
  "use strict";

  /* ---------- 1. 反色（纸 ⇄ 墨） ---------- */
  const KEY = "bias-invert";
  const btn = document.getElementById("invertBtn");

  const paint = (on) => {
    document.body.classList.toggle("invert", on);
    if (btn) {
      btn.setAttribute("aria-pressed", String(on));
      btn.lastChild.textContent = on ? "反白" : "反色";
    }
  };

  let on = false;
  try {
    on = localStorage.getItem(KEY) === "1";
  } catch (e) {
    /* 忽略 */
  }
  paint(on);

  if (btn) {
    btn.addEventListener("click", () => {
      on = !document.body.classList.contains("invert");
      paint(on);
      try {
        localStorage.setItem(KEY, on ? "1" : "0");
      } catch (e) {
        /* 忽略 */
      }
    });
  }

  /* ---------- 2. 今天（编辑部日期戳） ---------- */
  const today = document.getElementById("today");
  if (today) {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const week = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][d.getDay()];
    today.textContent = `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} / ${week}`;
  }

  /* ---------- 3. 列表 / 网格 视图切换 ---------- */
  const indexSection = document.getElementById("index");
  const viewBtns = Array.from(document.querySelectorAll(".view-btn"));

  const setView = (view) => {
    if (!indexSection) return;
    indexSection.classList.toggle("is-grid", view === "grid");
    viewBtns.forEach((b) => b.classList.toggle("is-on", b.dataset.view === view));
    try {
      localStorage.setItem("bias-view", view);
    } catch (e) {
      /* 忽略 */
    }
  };

  viewBtns.forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));

  try {
    const saved = localStorage.getItem("bias-view");
    if (saved === "grid") setView("grid");
  } catch (e) {
    /* 忽略 */
  }

  /* ---------- 4. 目录键盘：↑ ↓ 在条目间移动 ---------- */
  const rows = Array.from(document.querySelectorAll(".row-main"));
  let cursor = -1;

  document.addEventListener("keydown", (e) => {
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") return;

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!rows.length) return;
      e.preventDefault();
      cursor = e.key === "ArrowDown"
        ? Math.min(cursor + 1, rows.length - 1)
        : Math.max(cursor - 1, 0);
      rows[cursor].scrollIntoView({ block: "center", behavior: "smooth" });
      rows[cursor].style.outline = "2px solid var(--accent)";
      rows[cursor].style.outlineOffset = "-2px";
      rows.forEach((r, i) => {
        if (i !== cursor) r.style.outline = "none";
      });
    }

    // 按 i 直接反色，按 g 切换视图
    if (!e.metaKey && !e.ctrlKey && !e.altKey) {
      if (e.key.toLowerCase() === "i") btn && btn.click();
      if (e.key.toLowerCase() === "g") {
        const now = indexSection && indexSection.classList.contains("is-grid") ? "list" : "grid";
        setView(now);
      }
    }
  });

  /* ---------- 5. 目录滚动进度（页脚的视觉提示） ---------- */
  const bar = document.createElement("div");
  bar.style.cssText =
    "position:fixed;left:0;top:0;height:2px;width:0;z-index:60;background:var(--accent);transition:width .1s linear;pointer-events:none;";
  document.body.appendChild(bar);

  const syncBar = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  };
  window.addEventListener("scroll", syncBar, { passive: true });
  window.addEventListener("resize", syncBar);
  syncBar();
})();
