/* =========================================================
   002 · 留言页交互
   发布留言（本地演示）/ 字数统计 / 搜索留言 / 夜间纸色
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

  /* ---------- 3. 字数统计 ---------- */
  const text = document.getElementById("msgText");
  const countEl = document.getElementById("msgCount");
  const LIMIT = 200;

  const paintCount = () => {
    if (text && countEl) countEl.textContent = text.value.length + " / " + LIMIT;
  };
  if (text) {
    text.addEventListener("input", paintCount);
    paintCount();
  }

  /* ---------- 4. 发布留言（本地演示，不上传） ---------- */
  const form = document.getElementById("msgForm");
  const nameInput = document.getElementById("msgName");
  const tip = document.getElementById("msgTip");
  const list = document.getElementById("msgList");
  const listCount = document.getElementById("msgListCount");
  const total = document.getElementById("msgTotal");
  const railCount = document.getElementById("railCount");

  const pad = (n) => String(n).padStart(2, "0");
  const now = () => {
    const d = new Date();
    return {
      iso: d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes()),
      text: d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes())
    };
  };

  const refreshCounts = () => {
    const shown = list ? list.querySelectorAll(".msg-item:not(.is-hidden)").length : 0;
    const all = list ? list.querySelectorAll(".msg-item").length : 0;
    if (listCount) listCount.textContent = shown + " 条";
    if (total) total.textContent = String(all);
    if (railCount) railCount.textContent = String(all);
  };

  const say = (message, ok) => {
    if (!tip) return;
    tip.textContent = message;
    tip.classList.toggle("is-ok", !!ok);
    window.setTimeout(() => {
      tip.textContent = "本地演示：发布后先显示在这台设备上，不会上传。";
      tip.classList.remove("is-ok");
    }, 3200);
  };

  if (form && list) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = (nameInput && nameInput.value.trim()) || "匿名";
      const body = text ? text.value.trim() : "";

      if (!body) {
        say("留言还没写呢，随便说一句也行。", false);
        if (text) text.focus();
        return;
      }

      const stamp = now();
      const li = document.createElement("li");
      li.className = "msg-item is-new";

      const ava = document.createElement("span");
      ava.className = "msg-ava";
      ava.setAttribute("aria-hidden", "true");
      ava.textContent = name.slice(0, 1);

      const wrap = document.createElement("div");
      wrap.className = "msg-body";

      const head = document.createElement("p");
      head.className = "msg-head";
      const who = document.createElement("b");
      who.textContent = name;
      const time = document.createElement("time");
      time.setAttribute("datetime", stamp.iso);
      time.textContent = stamp.text;
      head.appendChild(who);
      head.appendChild(time);

      const p = document.createElement("p");
      p.className = "msg-text";
      p.textContent = body;

      wrap.appendChild(head);
      wrap.appendChild(p);
      li.appendChild(ava);
      li.appendChild(wrap);
      list.insertBefore(li, list.firstChild);

      form.reset();
      paintCount();
      refreshCounts();
      say("已发布，谢谢你的留言。", true);
      li.scrollIntoView({ behavior: "smooth", block: "center" });

      /* 入场动画结束后撤掉 is-new，让 hover 抬起恢复正常 */
      window.setTimeout(() => li.classList.remove("is-new"), 800);
    });
  }

  /* ---------- 5. 搜索留言 ---------- */
  const searchInput = document.getElementById("searchMini");
  const noResult = document.getElementById("noResult");

  const filter = () => {
    if (!list) return;
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const items = Array.from(list.querySelectorAll(".msg-item"));

    items.forEach((item) => {
      const ok = !q || item.textContent.toLowerCase().includes(q);
      item.classList.toggle("is-hidden", !ok);
    });

    const shown = items.filter((item) => !item.classList.contains("is-hidden")).length;
    if (noResult) noResult.hidden = shown !== 0;
    if (listCount) listCount.textContent = shown + " 条";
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

  refreshCounts();

  /* ---------- 6. 回到顶部 ---------- */
  const toTop = document.getElementById("toTop");
  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 7. 运行天数 ---------- */
  const runDays = document.getElementById("runDays");
  if (runDays) {
    const start = new Date(2023, 7, 1);
    const days = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000));
    runDays.textContent = days.toLocaleString("en-US");
  }

  /* ---------- 8. 列表错峰入场（CSS 用 --i 计算延迟） ---------- */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && list) {
    Array.from(list.querySelectorAll(".msg-item")).forEach((item, i) => {
      item.style.setProperty("--i", String(Math.min(i, 12)));
    });
  }
})();
