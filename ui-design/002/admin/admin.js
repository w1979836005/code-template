/* =========================================================
   002 · gblog 管理端 — 交互脚本
   主题 / 侧栏 / 下拉菜单 / 表格全选 / 抽屉 / 编辑器预览 / 提示
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 夜间纸色（与前台共用同一个存储键） ---------- */
  const KEY = "persimmon-night";

  const applyTheme = (night) => {
    document.body.classList.toggle("night", night);
    $$("[data-theme-btn]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(night));
    });
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", night ? "#0d2233" : "#dce9f2");
  };

  let night = false;
  try {
    night = localStorage.getItem(KEY) === "1";
  } catch (err) {
    /* localStorage 不可用时忽略 */
  }
  applyTheme(night);

  $$("[data-theme-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      night = !document.body.classList.contains("night");
      applyTheme(night);
      try {
        localStorage.setItem(KEY, night ? "1" : "0");
      } catch (err) {
        /* 忽略 */
      }
    });
  });

  /* ---------- 2. 侧栏：桌面折叠 / 窄屏抽屉 ---------- */
  const narrow = () => window.matchMedia("(max-width: 900px)").matches;

  try {
    if (localStorage.getItem("gblog-admin-collapsed") === "1") {
      document.body.classList.add("is-collapsed");
    }
  } catch (err) {
    /* 忽略 */
  }

  $$("[data-aside-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (narrow()) {
        document.body.classList.toggle("is-drawer");
      } else {
        document.body.classList.toggle("is-collapsed");
        try {
          localStorage.setItem("gblog-admin-collapsed", document.body.classList.contains("is-collapsed") ? "1" : "0");
        } catch (err) {
          /* 忽略 */
        }
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!document.body.classList.contains("is-drawer")) return;
    const aside = $(".aside");
    if (!aside) return;
    if (aside.contains(e.target) || e.target.closest("[data-aside-toggle]")) return;
    document.body.classList.remove("is-drawer");
  });

  /* ---------- 3. 下拉菜单 / 通知面板 ---------- */
  $$(".menu-wrap").forEach((wrap) => {
    const trigger = $("[data-menu]", wrap);
    if (!trigger) return;
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = wrap.classList.contains("is-open");
      $$(".menu-wrap").forEach((w) => w.classList.remove("is-open"));
      wrap.classList.toggle("is-open", !open);
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".menu-wrap")) $$(".menu-wrap").forEach((w) => w.classList.remove("is-open"));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    $$(".menu-wrap").forEach((w) => w.classList.remove("is-open"));
    closeDrawer();
  });

  /* ---------- 4. 分段切换 / 标签页 ---------- */
  $$("[data-tabs]").forEach((group) => {
    const btns = $$("[data-tab]", group);
    const scope = group.getAttribute("data-tabs");
    const panels = scope ? $$('[data-panel]', document.querySelector(scope) || document) : $$("[data-panel]");

    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-tab");
        btns.forEach((b) => b.classList.toggle("on", b === btn));
        panels.forEach((p) => {
          p.hidden = p.getAttribute("data-panel") !== name;
        });
      });
    });
  });

  /* 单选型 chip 组 */
  $$("[data-chip-group]").forEach((group) => {
    $$(".chip", group).forEach((chip) => {
      chip.addEventListener("click", () => {
        $$(".chip", group).forEach((c) => c.classList.remove("on"));
        chip.classList.add("on");
        const target = group.getAttribute("data-chip-group");
        if (target) filterRows(target, chip.getAttribute("data-chip") || "");
      });
    });
  });

  /* ---------- 5. 表格：全选 / 批量条 ---------- */
  $$("[data-table]").forEach((table) => {
    const all = $("[data-check-all]", table);
    const rows = $$("[data-check]", table);
    const count = $("[data-picked]", table.closest(".card") || document);

    const sync = () => {
      const picked = rows.filter((r) => r.checked).length;
      if (all) {
        all.checked = picked > 0 && picked === rows.length;
        all.indeterminate = picked > 0 && picked < rows.length;
      }
      if (count) count.textContent = String(picked);
      const bar = $("[data-bulk]", table.closest(".card") || document);
      if (bar) bar.hidden = picked === 0;
    };

    if (all) {
      all.addEventListener("change", () => {
        rows.forEach((r) => {
          r.checked = all.checked;
        });
        sync();
      });
    }
    rows.forEach((r) => r.addEventListener("change", sync));
    sync();
  });

  /* ---------- 6. 表格内关键字过滤 ---------- */
  function filterRows(tableSel, keyword) {
    const table = $(tableSel);
    if (!table) return;
    const kw = keyword.trim().toLowerCase();
    let shown = 0;
    $$("tbody tr", table).forEach((tr) => {
      const hit = !kw || tr.textContent.toLowerCase().indexOf(kw) > -1;
      tr.hidden = !hit;
      if (hit) shown += 1;
    });
    const empty = $("[data-empty]", table.closest(".card") || document);
    if (empty) empty.hidden = shown > 0;
  }

  $$("[data-filter]").forEach((input) => {
    input.addEventListener("input", () => filterRows(input.getAttribute("data-filter"), input.value));
  });

  /* ---------- 7. 抽屉 ---------- */
  const overlay = $(".overlay");

  function openDrawer(id) {
    const drawer = document.getElementById(id);
    if (!drawer) return;
    drawer.classList.add("is-open");
    if (overlay) overlay.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    $$(".drawer").forEach((d) => d.classList.remove("is-open"));
    if (overlay) overlay.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  $$("[data-drawer]").forEach((btn) => {
    btn.addEventListener("click", () => openDrawer(btn.getAttribute("data-drawer")));
  });

  $$("[data-close]").forEach((btn) => btn.addEventListener("click", closeDrawer));
  if (overlay) overlay.addEventListener("click", closeDrawer);

  /* ---------- 8. 提示条 ---------- */
  const toastWrap = (() => {
    let wrap = $(".toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "toast-wrap";
      document.body.appendChild(wrap);
    }
    return wrap;
  })();

  function toast(msg) {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span></span>';
    $("span", el).textContent = msg;
    toastWrap.appendChild(el);
    window.setTimeout(() => {
      el.classList.add("is-out");
      window.setTimeout(() => el.remove(), 320);
    }, 2200);
  }

  $$("[data-toast]").forEach((btn) => {
    btn.addEventListener("click", () => toast(btn.getAttribute("data-toast")));
  });

  /* ---------- 9. 二次确认（删除类操作） ---------- */
  $$("[data-confirm]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const msg = btn.getAttribute("data-confirm");
      if (window.confirm(msg || "确定要执行这个操作吗？")) {
        toast(btn.getAttribute("data-done") || "操作已完成");
        const row = btn.closest("tr") || btn.closest(".q-item") || btn.closest(".shot");
        if (row && btn.hasAttribute("data-remove")) {
          row.style.opacity = "0.4";
          window.setTimeout(() => row.remove(), 180);
        }
      }
    });
  });

  /* ---------- 10. 数字滚动 ---------- */
  $$("[data-count]").forEach((el) => {
    const target = Number(el.getAttribute("data-count"));
    if (!isFinite(target) || reduce) return;
    const dur = 900;
    const start = performance.now();
    const fmt = (n) => n.toLocaleString("en-US");
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  /* ---------- 11. Markdown 预览（够用的子集） ---------- */
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  function inline(text) {
    return esc(text)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2">');
  }

  function renderMd(src) {
    const lines = src.replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let list = null;
    let inCode = false;
    let codeBuf = [];

    const closeList = () => {
      if (list) {
        out.push("</" + list + ">");
        list = null;
      }
    };

    lines.forEach((raw) => {
      const line = raw;

      if (/^```/.test(line.trim())) {
        if (inCode) {
          out.push("<pre><code>" + esc(codeBuf.join("\n")) + "</code></pre>");
          codeBuf = [];
          inCode = false;
        } else {
          closeList();
          inCode = true;
        }
        return;
      }
      if (inCode) {
        codeBuf.push(line);
        return;
      }

      const trimmed = line.trim();
      if (!trimmed) {
        closeList();
        return;
      }

      const h = trimmed.match(/^(#{1,3})\s+(.*)$/);
      if (h) {
        closeList();
        const level = h[1].length;
        out.push("<h" + level + ">" + inline(h[2]) + "</h" + level + ">");
        return;
      }

      if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
        closeList();
        out.push("<hr>");
        return;
      }

      const q = trimmed.match(/^>\s?(.*)$/);
      if (q) {
        closeList();
        out.push("<blockquote>" + inline(q[1]) + "</blockquote>");
        return;
      }

      const ul = trimmed.match(/^[-*+]\s+(.*)$/);
      const ol = trimmed.match(/^\d+[.)]\s+(.*)$/);
      if (ul || ol) {
        const want = ul ? "ul" : "ol";
        if (list !== want) {
          closeList();
          out.push("<" + want + ">");
          list = want;
        }
        out.push("<li>" + inline((ul || ol)[1]) + "</li>");
        return;
      }

      closeList();
      out.push("<p>" + inline(trimmed) + "</p>");
    });

    if (inCode && codeBuf.length) out.push("<pre><code>" + esc(codeBuf.join("\n")) + "</code></pre>");
    closeList();
    return out.join("\n");
  }

  /* ---------- 12. 编辑器 ---------- */
  const edInput = $("[data-editor]");
  const edPreview = $("[data-preview]");

  function updateEditor() {
    if (!edInput) return;
    const text = edInput.value;
    if (edPreview) edPreview.innerHTML = renderMd(text) || "<p>在左侧写下正文，这里会实时预览。</p>";

    const chars = text.replace(/\s/g, "").length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lines = text ? text.split("\n").length : 0;

    const cChars = $("[data-count-chars]");
    const cWords = $("[data-count-words]");
    const cLines = $("[data-count-lines]");
    const cMin = $("[data-readtime]");
    if (cChars) cChars.textContent = String(chars);
    if (cWords) cWords.textContent = String(words);
    if (cLines) cLines.textContent = String(lines);
    if (cMin) cMin.textContent = String(Math.max(1, Math.round(chars / 380)));

    const save = $(".autosave");
    if (save) {
      save.classList.add("is-saving");
      window.clearTimeout(updateEditor._t);
      updateEditor._t = window.setTimeout(() => save.classList.remove("is-saving"), 800);
    }
  }

  if (edInput) {
    edInput.addEventListener("input", updateEditor);
    updateEditor();

    /* 工具栏：包一层标记或插入片段 */
    $$("[data-insert]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kind = btn.getAttribute("data-insert");
        const start = edInput.selectionStart;
        const end = edInput.selectionEnd;
        const sel = edInput.value.slice(start, end);
        let text = "";
        let caret = 0;

        switch (kind) {
          case "h2":
            text = "\n## " + (sel || "小标题") + "\n";
            break;
          case "bold":
            text = "**" + (sel || "重点") + "**";
            break;
          case "italic":
            text = "*" + (sel || "斜体") + "*";
            break;
          case "quote":
            text = "\n> " + (sel || "引用一段话") + "\n";
            break;
          case "ul":
            text = "\n- " + (sel || "列表项") + "\n- 列表项\n";
            break;
          case "ol":
            text = "\n1. " + (sel || "第一步") + "\n2. 第二步\n";
            break;
          case "code":
            text = "\n```js\n" + (sel || "const river = 'gblog';\n") + "\n```\n";
            break;
          case "link":
            text = "[" + (sel || "链接文字") + "](https://)";
            break;
          case "image":
            text = "![图片说明](https://)";
            break;
          case "hr":
            text = "\n---\n";
            break;
          default:
            text = sel;
        }

        edInput.setRangeText(text, start, end, "end");
        caret = start + text.length;
        edInput.focus();
        edInput.setSelectionRange(caret, caret);
        updateEditor();
      });
    });

    /* Tab 缩进两个空格，而不是跳焦点 */
    edInput.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      e.preventDefault();
      const start = edInput.selectionStart;
      edInput.setRangeText("  ", start, edInput.selectionEnd, "end");
      updateEditor();
    });
  }

  /* Ctrl / Cmd + S：保存草稿 */
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      toast("草稿已保存 · 刚刚");
    }
  });

  /* ---------- 13. 媒体库多选 ---------- */
  $$("[data-media]").forEach((grid) => {
    $$(".shot", grid).forEach((shot) => {
      shot.addEventListener("click", (e) => {
        const pick = e.target.closest(".pick");
        if (pick) {
          shot.classList.toggle("is-picked");
          const n = $$(".shot.is-picked", grid).length;
          const badge = $("[data-picked-count]");
          if (badge) badge.textContent = String(n);
          const bar = $("[data-media-bar]");
          if (bar) bar.hidden = n === 0;
          return;
        }
        if (shot.tagName === "A") return;
      });
    });
  });

  /* ---------- 14. 设置页：保存按钮统一提示 ---------- */
  $$("[data-save]").forEach((btn) => {
    btn.addEventListener("click", () => toast(btn.getAttribute("data-save") || "设置已保存"));
  });

  /* ---------- 15. 登录页：演示登录 ---------- */
  const loginForm = $("[data-login]");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const hint = $(".hint", loginForm);
      if (hint) {
        hint.textContent = "正在校验账号…";
        hint.classList.remove("is-ok");
      }
      window.setTimeout(() => {
        if (hint) {
          hint.textContent = "登录成功，正在进入控制台…";
          hint.classList.add("is-ok");
        }
        window.setTimeout(() => {
          window.location.href = "index.html";
        }, 520);
      }, 420);
    });
  }
})();