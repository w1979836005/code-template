/* =========================================================
   002 · 文章页
   目录 / 阅读进度 / 代码高亮与复制 / 沉浸阅读 / 字号调节
   ========================================================= */
(function () {
  "use strict";

  const body = document.getElementById("articleBody");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 顶栏滚动状态 + 阅读态（收起导航、显示文章标题） ---------- */
  const headTitle = document.getElementById("headTitle");
  const articleTitle = document.querySelector(".article-title");
  const articleHead = document.querySelector(".article-head");

  if (headTitle && articleTitle) headTitle.textContent = articleTitle.textContent.trim();

  /* 标题不贴 logo、也不居中：取 logo 与右侧工具栏之间偏左的位置 */
  const headInner = document.querySelector(".site-head .head-inner");
  const headLogo = document.querySelector(".site-head .logo");
  const headTools = document.querySelector(".site-head .tools");

  const placeHeadTitle = () => {
    if (!headTitle || !headInner || !headLogo) return;
    const box = headInner.getBoundingClientRect();
    const logoRight = headLogo.getBoundingClientRect().right - box.left;
    const toolsLeft = headTools ? headTools.getBoundingClientRect().left - box.left : box.width;
    const offset = Math.max(30, (toolsLeft - logoRight) * 0.34);
    headTitle.style.setProperty("--head-title-left", Math.round(logoRight + offset) + "px");
  };

  placeHeadTitle();
  window.addEventListener("resize", placeHeadTitle);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeHeadTitle);

  /* 题头读完之后才算进入阅读态 */
  const readingStart = () => {
    if (!articleHead) return 220;
    return articleHead.getBoundingClientRect().bottom + window.scrollY - 60;
  };

  let ticking = false;
  const onScrollTop = () => {
    const y = window.scrollY;
    document.body.classList.toggle("scrolled", y > 24);
    document.body.classList.toggle("reading", y > readingStart());
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScrollTop);
      }
    },
    { passive: true }
  );
  onScrollTop();

  /* ---------- 2. 夜间纸色 ---------- */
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

  /* ---------- 3. 代码高亮 + 复制 ---------- */
  const GRAMMARS = {
    js: [
      ["comment", /\/\/[^\n]*|\/\*[\s\S]*?\*\//],
      ["string", /"[^"\n]*"|'[^'\n]*'|`[^`]*`/],
      ["keyword", /\b(?:const|let|var|function|return|if|else|for|while|do|class|new|await|async|import|from|export|default|try|catch|finally|throw|typeof|instanceof|in|of|this|null|undefined|true|false|switch|case|break|continue|delete|void|yield|static|extends|super|Map|Set|Promise)\b/],
      ["number", /\b\d+(?:\.\d+)?\b/],
      ["fn", /\b[A-Za-z_$][\w$]*(?=\s*\()/],
      ["punct", /[{}()[\];,.=+\-<>!?:&|]/]
    ],
    css: [
      ["comment", /\/\*[\s\S]*?\*\//],
      ["string", /"[^"\n]*"|'[^'\n]*'/],
      ["atrule", /@[a-zA-Z-]+/],
      ["prop", /[a-zA-Z-]+(?=\s*:)/],
      ["number", /-?\b\d+(?:\.\d+)?(?:px|em|rem|s|ms|%|vh|vw|fr|deg)?\b|#[0-9a-fA-F]{3,8}\b/],
      ["punct", /[{}();:,]/]
    ],
    bash: [
      ["comment", /#[^\n]*/],
      ["flag", /--?[A-Za-z][\w-]*/],
      ["string", /"[^"\n]*"|'[^'\n]*'/],
      ["cmd", /\b(?:npm|npx|node|rsync|git|cd|ls|cat|mkdir|curl|docker|make|echo)\b/],
      ["punct", /[|&;<>(){}\[\]]/]
    ]
  };

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const highlight = (code, lang) => {
    const rules = GRAMMARS[lang];
    if (!rules) return esc(code);

    const re = new RegExp(rules.map((r) => "(" + r[1].source + ")").join("|"), "g");
    let out = "";
    let last = 0;
    let m;

    while ((m = re.exec(code)) !== null) {
      if (m[0].length === 0) {
        re.lastIndex += 1;
        continue;
      }
      out += esc(code.slice(last, m.index));
      const hit = m.slice(1).findIndex((g) => g !== undefined);
      const type = rules[hit] ? rules[hit][0] : "punct";
      out += '<span class="tok-' + type + '">' + esc(m[0]) + "</span>";
      last = m.index + m[0].length;
    }

    out += esc(code.slice(last));
    return out;
  };

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {
        /* 浏览器拒绝（未聚焦 / 无权限）时退回手动方案 */
      }
    }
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

  Array.from(document.querySelectorAll("pre.code")).forEach((pre) => {
    const codeEl = pre.querySelector("code") || pre;
    const lang = (pre.dataset.lang || "text").toLowerCase();
    const raw = codeEl.textContent.replace(/^\n|\s+$/g, "");

    codeEl.innerHTML = highlight(raw, lang);
    codeEl.classList.add("hl");

    const wrap = document.createElement("div");
    wrap.className = "code-wrap";
    pre.parentNode.insertBefore(wrap, pre);

    const bar = document.createElement("div");
    bar.className = "code-bar";
    const label = document.createElement("span");
    label.className = "code-lang";
    label.textContent = lang;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "code-copy";
    btn.textContent = "复制";
    btn.addEventListener("click", () => {
      copyText(raw).then((ok) => {
        btn.textContent = ok ? "已复制" : "请手动复制";
        btn.classList.add("is-done");
        window.setTimeout(() => {
          btn.textContent = "复制";
          btn.classList.remove("is-done");
        }, 1300);
      });
    });
    bar.appendChild(label);
    bar.appendChild(btn);

    wrap.appendChild(bar);
    wrap.appendChild(pre);
  });

  /* ---------- 4. 目录 + 阅读进度 ---------- */
  const toc = document.getElementById("toc");
  const readBar = document.getElementById("readBar");
  const readPct = document.getElementById("readPct");
  const readFill = document.getElementById("readFill");

  const heads = body ? Array.from(body.querySelectorAll("h2, h3")) : [];

  heads.forEach((h, i) => {
    if (!h.id) h.id = "h-" + i;

    const anchor = document.createElement("a");
    anchor.className = "h-anchor";
    anchor.href = "#" + h.id;
    anchor.setAttribute("aria-label", "本节链接");
    anchor.textContent = "#";
    h.appendChild(anchor);

    if (toc) {
      const link = document.createElement("a");
      link.className = "toc-item" + (h.tagName === "H3" ? " is-sub" : "");
      link.href = "#" + h.id;
      link.textContent = h.textContent.replace("#", "").trim();
      toc.appendChild(link);
    }
  });

  const tocItems = toc ? Array.from(toc.querySelectorAll(".toc-item")) : [];

  const paintProgress = () => {
    if (!body) return;
    const rect = body.getBoundingClientRect();
    const total = rect.height - window.innerHeight * 0.6;
    const passed = -rect.top + window.innerHeight * 0.15;
    const v = total > 0 ? Math.max(0, Math.min(1, passed / total)) : 1;

    if (readBar) readBar.style.width = (v * 100).toFixed(1) + "%";
    if (readFill) readFill.style.width = (v * 100).toFixed(1) + "%";
    if (readPct) readPct.textContent = Math.round(v * 100) + "%";

    /* 当前小节高亮 */
    let active = 0;
    heads.forEach((h, i) => {
      if (h.getBoundingClientRect().top <= window.innerHeight * 0.28) active = i;
    });
    tocItems.forEach((item, i) => item.classList.toggle("is-active", i === active));
  };

  let progressTick = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!progressTick) {
        progressTick = true;
        window.requestAnimationFrame(() => {
          paintProgress();
          progressTick = false;
        });
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", paintProgress);
  paintProgress();

  /* 目录点击：平滑滚动并留出顶栏高度 */
  tocItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      const id = item.getAttribute("href");
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - 84,
        behavior: reduce ? "auto" : "smooth"
      });
      history.replaceState(null, "", id);
    });
  });

  /* ---------- 5. 沉浸阅读 ---------- */
  const focusBtn = document.getElementById("focusBtn");
  const focusExit = document.getElementById("focusExit");

  const isTyping = (el) => {
    const tag = (el && el.tagName ? el.tagName : "").toLowerCase();
    return tag === "input" || tag === "textarea" || (el && el.isContentEditable);
  };

  const setFocus = (on) => {
    document.body.classList.toggle("focus-mode", on);
    if (focusBtn) focusBtn.setAttribute("aria-pressed", String(on));
  };

  if (focusBtn) {
    focusBtn.addEventListener("click", () => {
      setFocus(!document.body.classList.contains("focus-mode"));
    });
  }
  if (focusExit) {
    focusExit.addEventListener("click", () => setFocus(false));
  }

  document.addEventListener("keydown", (e) => {
    if (isTyping(e.target)) return;
    if (e.key === "Escape") setFocus(false);
    if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      setFocus(!document.body.classList.contains("focus-mode"));
    }
  });

  /* ---------- 6. 字号调节（记忆偏好） ---------- */
  const SIZE_KEY = "persimmon-read-size";
  const fontMinus = document.getElementById("fontMinus");
  const fontPlus = document.getElementById("fontPlus");
  let size = 18;
  try {
    size = Number(localStorage.getItem(SIZE_KEY)) || 18;
  } catch (e) {
    /* ignore */
  }

  const applySize = () => {
    const clamped = Math.max(15, Math.min(22, size));
    document.documentElement.style.setProperty("--read-size", clamped + "px");
    if (fontMinus) fontMinus.disabled = clamped <= 15;
    if (fontPlus) fontPlus.disabled = clamped >= 22;
  };

  const bumpSize = (delta) => {
    size = Math.max(15, Math.min(22, size + delta));
    applySize();
    try {
      localStorage.setItem(SIZE_KEY, String(size));
    } catch (e) {
      /* ignore */
    }
    paintProgress();
  };

  if (fontMinus) fontMinus.addEventListener("click", () => bumpSize(-1));
  if (fontPlus) fontPlus.addEventListener("click", () => bumpSize(1));
  applySize();

  /* ---------- 7. 回到顶部 ---------- */
  const toTop = document.getElementById("toTop");
  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }
})();
