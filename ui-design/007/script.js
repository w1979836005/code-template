/* gblog · 站点交互
   仅处理演示性的 UI 状态切换，无外部依赖。 */
(function () {
  "use strict";

  /* ---------- 1. 排序分段控件 ---------- */
  document.querySelectorAll(".seg").forEach(function (seg) {
    seg.addEventListener("click", function (e) {
      var btn = e.target.closest("button[role='tab']");
      if (!btn || btn.getAttribute("aria-selected") === "true") return;
      seg.querySelectorAll("button[role='tab']").forEach(function (b) {
        b.setAttribute("aria-selected", String(b === btn));
      });
    });
  });

  /* ---------- 2. 收藏按钮 ---------- */
  document.querySelectorAll('.post__save, .article__actions button[aria-pressed]').forEach(function (btn) {
    btn.addEventListener("click", function () {
      var on = btn.getAttribute("aria-pressed") === "true";
      btn.setAttribute("aria-pressed", String(!on));
      btn.lastChild.textContent = on ? " 收藏" : " 已收藏";
    });
  });

  /* ---------- 3. 分页 ---------- */
  document.querySelectorAll(".pager").forEach(function (pager) {
    var pages = Array.prototype.slice
      .call(pager.querySelectorAll("button[type='button']"))
      .filter(function (b) { return !b.getAttribute("aria-label"); });

    pager.addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;

      if (btn.hasAttribute("aria-label")) {
        /* 上一页 / 下一页 */
        var i = pages.findIndex(function (b) {
          return b.getAttribute("aria-current") === "true";
        });
        i += btn.getAttribute("aria-label") === "下一页" ? 1 : -1;
        if (i < 0 || i >= pages.length) return;
        btn = pages[i];
      }
      pages.forEach(function (b) {
        b.setAttribute("aria-current", String(b === btn));
      });
    });
  });

  /* ---------- 4. 订阅表单 ---------- */
  var form = document.querySelector(".subscribe__form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input");
      var btn = form.querySelector("button");
      var value = (input.value || "").trim();
      if (!value) {
        input.focus();
        input.style.borderColor = "rgba(255,255,255,.75)";
        return;
      }
      btn.textContent = "已订阅";
      btn.disabled = true;
      input.value = "";
      input.placeholder = "确认邮件已发出 ✓";
      input.disabled = true;
    });
  }

  /* ---------- 5. 快捷键：/ 打开全站搜索 ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    if (e.key !== "/") return;
    if (!window.gblogSearch) return;
    e.preventDefault();
    window.gblogSearch.open();
  });

  /* ---------- 6. 阅读进度条（文章页） ---------- */
  var progress = document.getElementById("progress");
  var article = document.querySelector(".article");
  if (progress && article) {
    var rafPending = false;
    var paintProgress = function () {
      var de = document.documentElement;
      var total = de.scrollHeight - window.innerHeight;
      var ratio = total > 0 ? window.scrollY / total : 0;
      progress.style.width = (Math.min(Math.max(ratio, 0), 1) * 100).toFixed(2) + "%";
      rafPending = false;
    };
    window.addEventListener(
      "scroll",
      function () {
        if (!rafPending) {
          rafPending = true;
          window.requestAnimationFrame(paintProgress);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", paintProgress);
    paintProgress();
  }

  /* ---------- 7. 目录跟随高亮 ---------- */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc ol a[href^='#']"));
  if (tocLinks.length) {
    var heads = tocLinks
      .map(function (a) {
        return document.getElementById(a.getAttribute("href").slice(1));
      })
      .filter(Boolean);

    var markActive = function () {
      var line = window.innerHeight * 0.3;
      var active = null;
      heads.forEach(function (h) {
        if (h.getBoundingClientRect().top <= line) active = h;
      });
      tocLinks.forEach(function (a) {
        a.classList.toggle("is-active", !!active && a.getAttribute("href") === "#" + active.id);
      });
    };

    var tocTick = false;
    window.addEventListener(
      "scroll",
      function () {
        if (!tocTick) {
          tocTick = true;
          window.requestAnimationFrame(function () {
            markActive();
            tocTick = false;
          });
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", markActive);
    markActive();
  }

  /* ---------- 8. 评论：点赞与发表 ---------- */
  document.querySelectorAll(".cmt__acts button[aria-pressed], .moment__foot button[aria-pressed]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var on = btn.getAttribute("aria-pressed") === "true";
      btn.setAttribute("aria-pressed", String(!on));
      var text = btn.lastChild;
      if (text && text.nodeType === 3) {
        var n = parseInt(text.textContent.replace(/\D/g, ""), 10) || 0;
        text.textContent = String(Math.max(n + (on ? -1 : 1), 0));
      }
    });
  });

  var cmtForm = document.querySelector(".cmt-form");
  if (cmtForm) {
    cmtForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var area = cmtForm.querySelector("textarea");
      var btn = cmtForm.querySelector("button");
      if (!area.value.trim()) {
        area.focus();
        return;
      }
      var old = btn.textContent;
      btn.textContent = "已发布";
      btn.disabled = true;
      area.value = "";
      area.placeholder = "演示页面，评论不会真的保存";
      window.setTimeout(function () {
        btn.textContent = old;
        btn.disabled = false;
      }, 2200);
    });
  }

  /* ---------- 10. 留言板表单 ---------- */
  var gbForm = document.querySelector(".gbform");
  if (gbForm) {
    gbForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var area = gbForm.querySelector("textarea");
      var btn = gbForm.querySelector("button");
      if (!area.value.trim()) {
        area.focus();
        return;
      }
      var old = btn.textContent;
      btn.textContent = "已发表";
      btn.disabled = true;
      area.value = "";
      area.placeholder = "演示页面，留言不会真的保存";
      window.setTimeout(function () {
        btn.textContent = old;
        btn.disabled = false;
      }, 2200);
    });
  }


  /* ---------- 9. 登录表单（login.html 独立页） ---------- */
  var authForm = document.querySelector(".auth__form");
  if (authForm) {
    var authErr = document.getElementById("authErr");
    var showAuthErr = function (msg) {
      if (!authErr) return;
      authErr.textContent = msg;
      authErr.hidden = false;
    };
    authForm.addEventListener("input", function () {
      if (authErr) authErr.hidden = true;
    });

    authForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = authForm.querySelector("button");
      var tip = document.querySelector(".auth__tip");
      var accountInput = authForm.querySelector('input[name="account"]');
      var passInput = authForm.querySelector('input[name="password"]');
      var account = accountInput ? accountInput.value.trim() : "";
      var pass = passInput ? passInput.value : "";

      if (authErr) authErr.hidden = true;
      if (account.toLowerCase() !== "admin" || pass !== "123456") {
        showAuthErr("账号或密码不对。演示账号 admin / 123456。");
        (account.toLowerCase() === "admin" && passInput ? passInput : accountInput || passInput).focus();
        return false;
      }

      btn.textContent = "登录中…";
      btn.disabled = true;
      window.setTimeout(function () {
        /* 和弹窗登录写同一份登录态 */
        try {
          localStorage.setItem(
            "gblog-user",
            JSON.stringify({ name: account, account: account })
          );
        } catch (err) {}

        var next = "";
        try {
          next = new URLSearchParams(window.location.search).get("next") || "";
        } catch (err) {}
        if (!next || !/^[\w.-]+\.html$/.test(next)) next = "index.html";

        btn.textContent = "已登录";
        if (tip) tip.textContent = "登录成功，正在前往 " + next + "…";
        window.setTimeout(function () {
          window.location.href = next;
        }, 700);
      }, 600);
      return false;
    });
  }

  /* ---------- 11. 入场动效：滚动渐现 + 组内错峰 ---------- */
  (function () {
    var reduce =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;

    var SEL = [
      ".pagetop",
      ".abouthero",
      ".year__h",
      ".year__m",
      ".arc__items a",
      ".pcard",
      ".catbig",
      ".cloud a",
      ".moment",
      ".gblist .cmt",
      ".linkcard",
      ".topiccard",
      ".post",
      ".tagbox a",
      ".aboutstats > div",
      ".prevnext a",
      ".authorbox",
      ".deflist > div",
      ".widehead",
      ".foot-cols > div",
      ".foot-social a"
    ].join(",");

    var items = Array.prototype.slice.call(document.querySelectorAll(SEL));
    if (!items.length) return;

    var counts = new Map();
    items.forEach(function (el) {
      var parent = el.parentNode;
      var i = counts.get(parent) || 0;
      counts.set(parent, i + 1);
      el.style.setProperty("--d", Math.min(i, 8) * 55 + "ms");
      el.classList.add("reveal");
    });

    var show = function (el) {
      el.classList.add("is-in");
      var d = parseInt(el.style.getPropertyValue("--d"), 10) || 0;
      // 动画结束后清掉状态类，避免 forwards 填充压住 :hover 的 transform
      window.setTimeout(function () {
        el.classList.remove("reveal", "is-in");
        el.style.removeProperty("--d");
      }, d + 720);
    };

    // 用滚动位置探测而不是 IntersectionObserver：
    // 后者在"直接跳到页底"时会漏掉中间元素，导致它们永远隐藏。
    var pending = items.slice();
    var ticking = false;

    var tick = function () {
      ticking = false;
      var line = window.innerHeight * 0.96;
      for (var i = pending.length - 1; i >= 0; i--) {
        var el = pending[i];
        if (el.classList.contains("is-extra")) continue;
        if (el.getBoundingClientRect().top < line) {
          show(el);
          pending.splice(i, 1);
        }
      }
    };

    var request = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    tick();
})();

  /* ---------- 12. 列表"加载更多" ---------- */
  document.querySelectorAll("[data-loadmore]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var scope = btn.closest("main") || document;
      var extras = Array.prototype.slice.call(scope.querySelectorAll(".is-extra"));
      if (!extras.length) {
        btn.remove();
        return;
      }
      btn.disabled = true;
      extras.forEach(function (el, i) {
        el.classList.remove("is-extra");
        el.style.setProperty("--d", Math.min(i, 6) * 60 + "ms");
        el.classList.add("reveal", "is-in");
        window.setTimeout(function () {
          el.classList.remove("reveal", "is-in");
          el.style.removeProperty("--d");
        }, i * 60 + 800);
      });
      btn.remove();
    });
  });

  /* ---------- 13. 白天 / 夜间主题 ---------- */
  (function () {
    var root = document.documentElement;

    /* 页头的图标钮 + 抽屉里的开关，统一按现在的主题上色 */
    function paint(theme) {
      var dark = theme === "dark";
      var label = dark ? "\u5207\u6362\u5230\u767d\u5929\u6a21\u5f0f" : "\u5207\u6362\u5230\u591c\u95f4\u6a21\u5f0f";
      Array.prototype.forEach.call(
        document.querySelectorAll("[data-theme-toggle]"),
        function (btn) {
          var isSwitch = btn.getAttribute("role") === "switch";
          btn.setAttribute("aria-pressed", String(dark));
          if (isSwitch) {
            /* 开关：开=夜间，标签固定「夜间模式」 */
            btn.setAttribute("aria-checked", String(dark));
          } else {
            btn.setAttribute("aria-label", label);
            btn.setAttribute("title", label);
          }
          /* 开关那行图标固定月亮：文字说的是「夜间模式」，图标跟着状态换会自相矛盾 */
          var use = btn.querySelector("use");
          if (use && !isSwitch)
            use.setAttribute("href", dark ? "#i-sun" : "#i-moon");
        }
      );
    }

    paint(root.getAttribute("data-theme") || "light");

    /* 事件委托：抽屉里的切换钮是后插入的，也能直接用 */
    document.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-theme-toggle]") : null;
      if (!btn) return;
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.classList.add("theme-anim");
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("gblog-theme", next);
      } catch (err) {}
      paint(next);
      window.setTimeout(function () {
        root.classList.remove("theme-anim");
      }, 300);
    });

    window.gblogTheme = { paint: paint };
  })();

  /* ---------- 14. 全局搜索面板（Ctrl / ⌘ + K） ---------- */
  (function () {
    var ART = "文章";
    var CAT = "分类";
    var TAG = "标签";
    var PAG = "页面";

    var DATA = [
      { t: ART, n: "把交互做减法：一套让阅读沉下来的排版系统", m: "12 分钟", u: "post.html", k: "设计系统 排版 留白 减法 交互" },
      { t: ART, n: "用 8 个 CSS 变量撑起一整套界面", m: "8 分钟", u: "post.html", k: "css 变量 token 设计系统" },
      { t: ART, n: "中文长文的行高、字距与最佳行长", m: "11 分钟", u: "post.html", k: "排版 阅读体验 行高 字距 行长" },
      { t: ART, n: "为什么我把目录从侧边栏挪进了正文", m: "6 分钟", u: "post.html", k: "目录 导航 正文 锚点" },
      { t: ART, n: "首页改版复盘：删掉 60% 的元素之后", m: "9 分钟", u: "post.html", k: "复盘 改版 首页 重构" },
      { t: ART, n: "静态博客的搜索，可以不用后端", m: "7 分钟", u: "post.html", k: "搜索 性能 worker 索引" },
      { t: ART, n: "深色模式：变量、层级与一点耐心", m: "10 分钟", u: "post.html", k: "深色模式 夜间 主题 变量" },
      { t: ART, n: "无障碍不是加个 aria-label 就完事", m: "13 分钟", u: "post.html", k: "无障碍 键盘 焦点 aria" },
      { t: ART, n: "表格在窄屏上的三种活法", m: "8 分钟", u: "post.html", k: "表格 响应式 移动端 窄屏" },
      { t: ART, n: "我的 2025 年度小结", m: "5 分钟", u: "post.html", k: "随笔 年度 小结" },

      { t: CAT, n: "设计系统", m: "24 篇", u: "category.html", k: "分类 设计系统" },
      { t: CAT, n: "前端工程", m: "31 篇", u: "category.html", k: "分类 前端工程" },
      { t: CAT, n: "阅读体验", m: "18 篇", u: "category.html", k: "分类 阅读体验" },
      { t: CAT, n: "复盘", m: "12 篇", u: "category.html", k: "分类 复盘" },
      { t: CAT, n: "随笔", m: "43 篇", u: "category.html", k: "分类 随笔" },

      { t: TAG, n: "CSS", m: "42 篇", u: "tag.html", k: "标签 css 样式" },
      { t: TAG, n: "排版", m: "28 篇", u: "tag.html", k: "标签 排版 字体" },
      { t: TAG, n: "设计系统", m: "24 篇", u: "tag.html", k: "标签 设计系统 规范" },
      { t: TAG, n: "动效", m: "16 篇", u: "tag.html", k: "标签 动效 动画" },
      { t: TAG, n: "无障碍", m: "9 篇", u: "tag.html", k: "标签 无障碍 可访问性" },
      { t: TAG, n: "性能", m: "14 篇", u: "tag.html", k: "标签 性能 加载" },
      { t: TAG, n: "工作流", m: "11 篇", u: "tag.html", k: "标签 工作流 流程" },
      { t: TAG, n: "颜色", m: "18 篇", u: "tag.html", k: "标签 颜色 配色 灰度" },

      { t: PAG, n: "首页", m: "最新与精选", u: "index.html", k: "首页 home 推荐", pin: true },
      { t: PAG, n: "全部文章", m: "128 篇", u: "posts.html", k: "文章 列表 全部", pin: true },
      { t: PAG, n: "归档", m: "按月份", u: "archive.html", k: "归档 时间 年表", pin: true },
      { t: PAG, n: "分类", m: "5 个", u: "categories.html", k: "分类 主题" },
      { t: PAG, n: "标签", m: "17 个", u: "tags.html", k: "标签 云" },
      { t: PAG, n: "说说", m: "12 条", u: "shuoshuo.html", k: "说说 动态 碎念", pin: true },
      { t: PAG, n: "留言板", m: "9 条留言", u: "guestbook.html", k: "留言 留言板 反馈", pin: true },
      { t: PAG, n: "友链", m: "12 个站点", u: "links.html", k: "友链 朋友 链接" },
      { t: PAG, n: "关于本站", m: "作者与说明", u: "about.html", k: "关于 作者 介绍", pin: true },
      { t: PAG, n: "登录", m: "账号", u: "login.html", k: "登录 账号 注册" },
    ];

    var TABS = [
      { id: "all", n: "全部" },
      { id: ART, n: ART },
      { id: CAT, n: CAT },
      { id: TAG, n: TAG },
      { id: PAG, n: PAG },
    ];

    var isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || "");
    var combo = isMac ? "\u2318K" : "Ctrl K";

    var modal = null;
    var input, listEl, countEl, tabsEl;
    var tab = "all";
    var active = 0;
    var shown = [];
    var lastFocus = null;
    var hideTimer = null;

    function esc(s) {
      return String(s).replace(/[&<>"]/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
      });
    }

    function mark(text, tokens) {
      var out = esc(text);
      tokens.forEach(function (t) {
        var safe = esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        out = out.replace(new RegExp("(" + safe + ")", "gi"), "<mark>$1</mark>");
      });
      return out;
    }

    function build() {
      modal = document.createElement("div");
      modal.className = "smodal";
      modal.hidden = true;
      modal.innerHTML =
        '<div class="smodal__panel" role="dialog" aria-modal="true" aria-label="全站搜索">' +
        '<div class="smodal__bar">' +
        '<svg class="i" aria-hidden="true"><use href="#i-search"/></svg>' +
        '<input class="smodal__input" type="text" autocomplete="off" spellcheck="false" ' +
        'placeholder="搜索文章、分类、标签、页面…" aria-label="全站搜索" aria-controls="smodalList">' +
        '<span class="kbd">Esc</span>' +
        "</div>" +
        '<div class="smodal__tabs" role="tablist" aria-label="搜索范围"></div>' +
        '<ul class="smodal__list" id="smodalList" role="listbox" aria-label="搜索结果"></ul>' +
        '<div class="smodal__foot">' +
        '<span><span class="kbd">\u2191</span><span class="kbd">\u2193</span>选择</span>' +
        '<span><span class="kbd">\u21b5</span>打开</span>' +
        '<span><span class="kbd">Esc</span>关闭</span>' +
        '<span class="smodal__count"></span>' +
        "</div>" +
        "</div>";
      document.body.appendChild(modal);

      input = modal.querySelector(".smodal__input");
      listEl = modal.querySelector(".smodal__list");
      countEl = modal.querySelector(".smodal__count");
      tabsEl = modal.querySelector(".smodal__tabs");

      TABS.forEach(function (t) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "smodal__tab";
        b.setAttribute("role", "tab");
        b.setAttribute("aria-selected", String(t.id === tab));
        b.dataset.id = t.id;
        b.textContent = t.n;
        b.addEventListener("click", function () {
          tab = t.id;
          normaliseTabs();
          render();
          input.focus();
        });
        tabsEl.appendChild(b);
      });

      input.addEventListener("input", render);

      listEl.addEventListener("click", function (e) {
        var li = e.target.closest(".smodal__item");
        if (li) go(Number(li.dataset.i));
      });

      listEl.addEventListener("mousemove", function (e) {
        var li = e.target.closest(".smodal__item");
        if (!li) return;
        var i = Number(li.dataset.i);
        if (i !== active) {
          active = i;
          normaliseActive();
        }
      });

      modal.addEventListener("mousedown", function (e) {
        if (e.target === modal) close();
      });
    }

    function normaliseTabs() {
      Array.prototype.forEach.call(tabsEl.children, function (b) {
        b.setAttribute("aria-selected", String(b.dataset.id === tab));
      });
    }

    function normaliseActive() {
      Array.prototype.forEach.call(listEl.children, function (li, i) {
        li.classList.toggle("is-active", i === active);
        li.setAttribute("aria-selected", String(i === active));
      });
      var cur = listEl.children[active];
      if (cur) cur.scrollIntoView({ block: "nearest" });
    }

    function render() {
      var q = input.value.trim().toLowerCase();
      var tokens = q ? q.split(/\s+/) : [];

      shown = DATA.filter(function (it) {
        if (tab !== "all" && it.t !== tab) return false;
        /* 没输入时：全部页给快捷入口，单一类型给该类型的全部条目 */
        if (!tokens.length) return tab === "all" ? !!it.pin : true;
        var hay = (it.n + " " + it.k + " " + it.t).toLowerCase();
        return tokens.every(function (t) {
          return hay.indexOf(t) > -1;
        });
      }).slice(0, 40);

      active = 0;
      listEl.innerHTML = "";

      if (!shown.length) {
        listEl.innerHTML =
          '<li class="smodal__empty"><b>没有找到「' +
          esc(input.value.trim()) +
          "」</b>换个说法试试，比如「排版」「深色模式」「留言」。</li>";
        countEl.textContent = "0 条结果";
        return;
      }

      shown.forEach(function (it, i) {
        var li = document.createElement("li");
        li.className = "smodal__item" + (i === 0 ? " is-active" : "");
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", String(i === 0));
        li.dataset.i = String(i);
        li.innerHTML =
          '<span class="smodal__type">' + it.t + "</span>" +
          '<span class="smodal__title">' + mark(it.n, tokens) + "</span>" +
          '<span class="smodal__meta">' + esc(it.m) + "</span>";
        listEl.appendChild(li);
      });

      countEl.textContent = shown.length + " 条结果";
    }

    function go(i) {
      var it = shown[i];
      if (!it) return;
      window.location.href = it.u;
    }

    function move(step) {
      if (!shown.length) return;
      active = (active + step + shown.length) % shown.length;
      normaliseActive();
    }

    function open() {
      if (!modal) build();
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }
      lastFocus = document.activeElement;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      input.value = "";
      tab = "all";
      normaliseTabs();
      render();
      window.requestAnimationFrame(function () {
        modal.classList.add("is-open");
      });
      input.focus();
    }

    function close() {
      if (!modal || modal.hidden) return;
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(function () {
        modal.hidden = true;
      }, 180);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    /* 页头搜索胶囊：加提示 + 点击直接开面板 */
    Array.prototype.forEach.call(
      document.querySelectorAll(".head .search"),
      function (form) {
        var hint = document.createElement("kbd");
        hint.className = "search__kbd";
        hint.textContent = combo;
        form.appendChild(hint);

        form.addEventListener("click", function (e) {
          e.preventDefault();
          open();
        });
      }
    );

    document.addEventListener("keydown", function (e) {
      var k = e.key.toLowerCase();

      if ((e.metaKey || e.ctrlKey) && k === "k") {
        e.preventDefault();
        if (modal && !modal.hidden) close();
        else open();
        return;
      }

      if (!modal || modal.hidden) return;

      if (k === "escape") {
        e.preventDefault();
        close();
      } else if (k === "arrowdown") {
        e.preventDefault();
        move(1);
      } else if (k === "arrowup") {
        e.preventDefault();
        move(-1);
      } else if (k === "enter") {
        e.preventDefault();
        go(active);
      }
    });

    /* 供其它脚本/调试触发 */
    window.gblogSearch = { open: open, close: close };
  })();

  /* ---------- 15. 登录 / 注册弹窗 ---------- */
  (function () {
    var KEY = "gblog-user";
    var DEMO_ACCOUNT = "admin";
    var DEMO_PASS = "123456";
    var trigger = document.querySelector(".head__login");
    var modal = null;
    var hideTimer = null;
    var lastFocus = null;
    var mode = "login";
    var el = {};

    function esc(s) {
      return String(s).replace(/[&<>"]/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
      });
    }

    function readUser() {
      try {
        var raw = localStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    }

    function writeUser(u) {
      try {
        if (u) localStorage.setItem(KEY, JSON.stringify(u));
        else localStorage.removeItem(KEY);
      } catch (e) {}
    }

    /* 页头不再放「写文章」按钮：入口在账号头像的下拉菜单里，
       手机 / 平板的抽屉底部也有一份（抽屉宽度由 CSS 控制）。 */
    function paintHeader() {
      var u = readUser();


      if (trigger) {
        if (u) {
          /* 登录后只留一个圆头像（不带昵称、不带按钮外壳），点开 / 悬浮出下拉菜单 */
          trigger.className = "head__login is-user";
          trigger.innerHTML =
            '<span class="avatar">' + esc((u.name || "?").slice(0, 1)) + "</span>";
          trigger.setAttribute("aria-label", (u.name || "账号") + "，账号菜单");
          trigger.setAttribute("aria-haspopup", "menu");
          trigger.setAttribute(
            "aria-expanded",
            String(!!menu && !menu.hidden)
          );
          trigger.removeAttribute("title");
        } else {
          trigger.className = "btn btn--ghost btn--sm head__login";
          trigger.textContent = "登录";
          trigger.removeAttribute("aria-label");
          trigger.removeAttribute("aria-haspopup");
          trigger.removeAttribute("aria-expanded");
          closeMenu();
        }
      }

      /* 通知其它脚本（写作台等）登录态变了 */
      try {
        window.dispatchEvent(new CustomEvent("gblog:auth", { detail: u }));
      } catch (e) {}
    }

    function build() {
      modal = document.createElement("div");
      modal.className = "amodal";
      modal.hidden = true;
      modal.innerHTML = [
        '<div class="amodal__panel" role="dialog" aria-modal="true" aria-label="登录或注册 gblog">',
        '  <button class="amodal__close" type="button" aria-label="关闭">',
        '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>',
        "  </button>",
        '  <a class="amodal__logo" href="index.html">',
        '    <svg class="logo__mark" viewBox="0 0 24 24" aria-hidden="true">',
        '      <path d="M12 1.6l2.5 7.9 7.9 2.5-7.9 2.5L12 22.4l-2.5-7.9L1.6 12l7.9-2.5z"/>',
        '      <circle cx="12" cy="12" r="2.6" opacity=".9"/>',
        "    </svg>",
        '    <span class="logo__name">gblog</span>',
        "  </a>",
        '  <div class="amodal__tabs" role="tablist" aria-label="登录或注册">',
        '    <button class="amodal__tab" type="button" role="tab" data-mode="login" aria-selected="true">登录</button>',
        '    <button class="amodal__tab" type="button" role="tab" data-mode="signup" aria-selected="false">注册</button>',
        "  </div>",
        '  <p class="amodal__lead">登录后可以收藏文章、进入写作台发布文章。留言不需要登录。</p>',
        '  <form class="amodal__form" novalidate>',
        '    <label class="afield" data-only="signup" hidden>',
        "      <span>昵称（显示在文章署名与页头）</span>",
        '      <input name="name" type="text" autocomplete="nickname" placeholder="留空就用账号名" aria-label="昵称">',
        "    </label>",
        '    <label class="afield">',
        "      <span>账号</span>",
        '      <input name="account" type="text" autocomplete="username" placeholder="admin" aria-label="账号">',
        "    </label>",
        '    <label class="afield">',
        "      <span>密码</span>",
        '      <input name="password" type="password" autocomplete="current-password" placeholder="123456" aria-label="密码">',
        "    </label>",
        '    <p class="amodal__err" hidden></p>',
        '    <button class="btn btn--dark" type="submit">登录</button>',
        "  </form>",
        '  <p class="amodal__foot">演示账号 admin · 密码 123456</p>',
        '  <div class="amodal__account" hidden>',
        '    <div class="amodal__user">',
        '      <span class="avatar"></span>',
        "      <div><b></b><span></span></div>",
        "    </div>",
        '    <a class="amodal__logout btn btn--dark" href="write.html">写文章</a>',
        '    <button class="amodal__logout btn btn--ghost" type="button">退出登录</button>',
        "  </div>",
        "</div>",
      ].join("\n");
      document.body.appendChild(modal);

      el.tabs = modal.querySelector(".amodal__tabs");
      el.form = modal.querySelector(".amodal__form");
      el.lead = modal.querySelector(".amodal__lead");
      el.foot = modal.querySelector(".amodal__foot");
      el.err = modal.querySelector(".amodal__err");
      el.submit = modal.querySelector('.amodal__form button[type="submit"]');
      el.account = modal.querySelector(".amodal__account");
      el.name = modal.querySelector('input[name="name"]');
      el.accountInput = modal.querySelector('input[name="account"]');
      el.pass = modal.querySelector('input[name="password"]');
      el.nameField = modal.querySelector('.afield[data-only="signup"]');

      modal.querySelector(".amodal__close").addEventListener("click", close);
      modal.addEventListener("mousedown", function (e) {
        if (e.target === modal) close();
      });

      el.tabs.addEventListener("click", function (e) {
        var b = e.target.closest(".amodal__tab");
        if (b) setMode(b.dataset.mode);
      });

      el.form.addEventListener("submit", onSubmit);

      modal.querySelector(".amodal__logout").addEventListener("click", function () {
        writeUser(null);
        paintHeader();
        close();
      });
    }

    function setMode(m) {
      mode = m;
      Array.prototype.forEach.call(
        el.tabs.children,
        function (b) {
          b.setAttribute("aria-selected", String(b.dataset.mode === m));
        }
      );
      el.nameField.hidden = m !== "signup";
      el.submit.textContent = m === "signup" ? "创建账号" : "登录";
      hideError();
    }

    function hideError() {
      el.err.hidden = true;
      el.err.textContent = "";
      Array.prototype.forEach.call(
        el.form.querySelectorAll(".afield"),
        function (f) {
          f.classList.remove("is-bad");
        }
      );
    }

    function fail(field, msg) {
      el.err.textContent = msg;
      el.err.hidden = false;

      if (field) field.classList.add("is-bad");
      var input = field ? field.querySelector("input") : null;
      if (input) input.focus();
    }

    function onSubmit(e) {
      e.preventDefault();
      hideError();

      var name = el.name.value.trim();
      var account = el.accountInput.value.trim();
      var pass = el.pass.value;

      if (!account) {
        fail(el.accountInput.closest(".afield"), "先填账号，演示账号是 admin。");
        return;
      }
      if (!pass) {
        fail(el.pass.closest(".afield"), "再填密码，演示密码是 123456。");
        return;
      }
      if (account.toLowerCase() !== DEMO_ACCOUNT || pass !== DEMO_PASS) {
        fail(
          el.pass.closest(".afield"),
          "账号或密码不对。演示账号 admin / 123456。"
        );
        return;
      }

      var label = el.submit.textContent;
      el.submit.disabled = true;
      el.submit.textContent = mode === "signup" ? "创建中…" : "登录中…";

      window.setTimeout(function () {
        var u = { name: name || account, account: account };
        writeUser(u);
        paintHeader();
        showAccount(u);
        el.submit.disabled = false;
        el.submit.textContent = label;
        window.setTimeout(close, 900);
      }, 520);
    }

    function showAccount(u) {
      el.tabs.hidden = true;
      el.lead.hidden = true;
      el.form.hidden = true;
      el.foot.hidden = true;
      el.account.hidden = false;
      var av = el.account.querySelector(".avatar");
      var nm = el.account.querySelector("b");
      var ml = el.account.querySelector(".amodal__user div span");
      av.textContent = (u.name || u.account || "?").slice(0, 1);
      nm.textContent = u.name || u.account || "已登录";
      ml.textContent = "@" + (u.account || u.email || "admin");
    }

    function showForm() {
      el.tabs.hidden = false;
      el.lead.hidden = false;
      el.form.hidden = false;
      el.foot.hidden = false;
      el.account.hidden = true;
      el.form.reset();
      hideError();
    }

    function open() {
      if (!modal) build();
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }
      lastFocus = document.activeElement;

      var u = readUser();
      if (u) {
        showAccount(u);
      } else {
        showForm();
        setMode("login");
      }

      modal.hidden = false;
      document.body.style.overflow = "hidden";
      window.requestAnimationFrame(function () {
        modal.classList.add("is-open");
      });

      var first = u ? modal.querySelector(".amodal__logout") : el.accountInput;
      if (first) first.focus();
    }

    function close() {
      if (!modal || modal.hidden) return;
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(function () {
        modal.hidden = true;
      }, 180);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    /* 全站所有 login.html 链接都改成开弹窗，禁用 JS 时才跳页面 */
    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href="login.html"]') : null;
      if (!a || (modal && modal.contains(a))) return;
      e.preventDefault();
      open();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key.toLowerCase() !== "escape") return;
      if (!modal || modal.hidden) return;
      e.preventDefault();
      close();
    });

    /* ---------- 账号下拉菜单：悬浮或点击头像展开 ---------- */
    var menu = null;
    var hoverOut = 0;

    function menuHost() {
      /* 普通页面挂在页头动作区；沉浸式写作台挂在它自己的顶栏 */
      return document.querySelector(".head__actions") || document.querySelector(".wr-top__acts");
    }

    function buildMenu() {
      var acts = menuHost();
      if (!acts) return null;
      if (menu) return menu;
      menu = document.createElement("div");
      menu.className = "usermenu";
      menu.hidden = true;
      menu.setAttribute("role", "menu");
      menu.innerHTML = [
        '<div class="usermenu__who">',
        '  <span class="avatar"></span>',
        "  <div><b></b><span></span></div>",
        "</div>",
        '<a class="usermenu__item" role="menuitem" href="write.html">',
        '  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.5 20H21"/><path d="M16.6 3.6a2.1 2.1 0 0 1 3 3L7.4 18.8 3 20l1.2-4.4z"/></svg>写文章',
        "</a>",
        '<button class="usermenu__item" role="menuitem" type="button" data-usermenu-out>',
        '  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.4 4.8H6.8a1 1 0 0 0-1 1v12.4a1 1 0 0 0 1 1h7.6"/><path d="M15.2 8.4 18.8 12l-3.6 3.6"/><path d="M18.6 12H9.8"/></svg>退出登录',
        "</button>",
      ].join("\n");
      acts.appendChild(menu);

      menu.querySelector("[data-usermenu-out]").addEventListener("click", function () {
        writeUser(null);
        paintHeader();
        closeMenu();
      });

      /* 鼠标进到面板里就别收，移出去再稍后收起 */
      menu.addEventListener("mouseenter", function () {
        window.clearTimeout(hoverOut);
      });
      menu.addEventListener("mouseleave", function () {
        scheduleClose();
      });
      document.addEventListener("click", function (e) {
        if (menu.hidden) return;
        if (menu.contains(e.target) || (trigger && trigger.contains(e.target))) return;
        closeMenu();
      });
      document.addEventListener("keydown", function (e) {
        if (menu.hidden || e.key.toLowerCase() !== "escape") return;
        closeMenu();
      });

      return menu;
    }

    function paintMenu(u) {
      var m = buildMenu();
      if (!m) return;
      m.querySelector(".avatar").textContent = (u.name || "?").slice(0, 1);
      m.querySelector("b").textContent = u.name || "已登录";
      m.querySelector(".usermenu__who div span").textContent =
        "@" + (u.account || u.email || "admin");
    }

    function openMenu() {
      var m = buildMenu();
      if (!m) return;
      paintMenu(readUser() || {});
      m.hidden = false;
      if (trigger) trigger.setAttribute("aria-expanded", "true");
    }

    function closeMenu() {
      if (menu) menu.hidden = true;
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    }

    if (trigger) {
      trigger.addEventListener("click", function (e) {
        /* 未登录时交回全局的登录弹窗拦截 */
        if (!readUser()) return;
        e.preventDefault();
        e.stopPropagation();
        if (menu && !menu.hidden) closeMenu();
        else openMenu();
      });
    }

    if (trigger) {
      /* 鼠标停在头像上就展开，移开（且没进菜单）稍后收起 */
      trigger.addEventListener("mouseenter", function () {
        if (!readUser()) return;
        window.clearTimeout(hoverOut);
        if (!menu || menu.hidden) openMenu();
      });
      trigger.addEventListener("mouseleave", function () {
        scheduleClose();
      });
    }

    function scheduleClose() {
      window.clearTimeout(hoverOut);
      hoverOut = window.setTimeout(function () {
        if (menu && !menu.hidden) closeMenu();
      }, 220);
    }

    paintHeader();
    /* 退出登录也走同一个入口，页头头像、抽屉、写作台都能用 */
    function logout() {
      writeUser(null);
      paintHeader();
    }

    window.gblogAuth = { open: open, close: close, user: readUser, logout: logout };
  })();

  /* ---------- 16. 手机端汉堡导航 ---------- */
  (function () {
    var head = document.querySelector(".head");
    if (!head) return;
    var nav = head.querySelector(".nav");
    var acts = head.querySelector(".head__actions");
    if (!nav || !acts) return;

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "icon-btn navtoggle";
    toggle.setAttribute("aria-label", "打开导航菜单");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "gblogDrawer");
    toggle.innerHTML =
      '<svg class="i" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>';
    acts.appendChild(toggle);

    var drawer = null;
    var hideTimer = null;
    var openRaf = 0;
    var lastFocus = null;

    function build() {
      drawer = document.createElement("div");
      drawer.className = "drawer";
      drawer.id = "gblogDrawer";
      drawer.hidden = true;

      var links = Array.prototype.map
        .call(nav.querySelectorAll("a"), function (a) {
          var cur = a.getAttribute("aria-current") === "page";
          return (
            '<a href="' +
            a.getAttribute("href") +
            '"' +
            (cur ? ' aria-current="page"' : "") +
            "><span>" +
            a.textContent +
            "</span>" +
            (cur
              ? '<svg class="i" aria-hidden="true"><use href="#i-chev"/></svg>'
              : "") +
            "</a>"
          );
        })
        .join("");

      drawer.innerHTML =
        '<div class="drawer__scrim"></div>' +
        '<div class="drawer__panel" role="dialog" aria-modal="true" aria-label="站点导航" tabindex="-1">' +
        '<div class="drawer__head">' +
        '<span class="logo"><svg class="logo__mark" viewBox="0 0 24 24" aria-hidden="true">' +
        '<path d="M12 1.6l2.5 7.9 7.9 2.5-7.9 2.5L12 22.4l-2.5-7.9L1.6 12l7.9-2.5z"/>' +
        '<circle cx="12" cy="12" r="2.6" opacity=".9"/></svg>' +
        '<span class="logo__name">gblog</span></span>' +
        '<button class="drawer__close" type="button" aria-label="关闭菜单">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>' +
        "</button>" +
        "</div>" +
        '<button class="drawer__search" type="button">' +
        '<svg class="i" aria-hidden="true"><use href="#i-search"/></svg>搜索全站</button>' +
        '<nav class="drawer__nav" aria-label="站点导航">' +
        links +
        "</nav>" +
        '<div class="drawer__foot">' +
        '<div class="drawer__me" hidden>' +
        '<span class="avatar"></span>' +
        '<div class="drawer__me-txt"><b></b><span class="drawer__me-handle"></span></div>' +
        "</div>" +
        '<div class="drawer__acts" hidden>' +
        '<a class="drawer__write" href="write.html">写文章</a>' +
        '<button class="drawer__logout" type="button">退出登录</button>' +
        "</div>" +
        '<button class="drawer__auth" type="button">登录 / 注册</button>' +
        '<button class="drawer__theme" type="button" data-theme-toggle role="switch" aria-checked="false" aria-label="夜间模式">' +
        '<svg class="i" aria-hidden="true"><use href="#i-moon"/></svg>' +
        "<span>夜间模式</span>" +
        '<span class="switch" aria-hidden="true"></span>' +
        "</button>" +
        "<p>慢一点写，慢一点读。</p>" +
        "</div>" +
        "</div>";

      document.body.appendChild(drawer);

      drawer.querySelector(".drawer__scrim").addEventListener("click", close);
      drawer.querySelector(".drawer__close").addEventListener("click", close);
      drawer.querySelector(".drawer__search").addEventListener("click", function () {
        close();
        window.setTimeout(function () {
          if (window.gblogSearch) window.gblogSearch.open();
        }, 220);
      });

      drawer.querySelector(".drawer__auth").addEventListener("click", function () {
        close();
        window.setTimeout(function () {
          if (window.gblogAuth) window.gblogAuth.open();
        }, 220);
      });
      drawer.querySelector(".drawer__logout").addEventListener("click", function () {
        if (window.gblogAuth && window.gblogAuth.logout) window.gblogAuth.logout();
        syncAuth();
        toastInDrawer("已退出登录");
      });
      drawer.addEventListener("click", function (e) {
        if (e.target.closest("a")) close();
      });
    }

    /* 抽屉里的小提示（退出登录后给个反馈） */
    function toastInDrawer(text) {
      var p = drawer.querySelector(".drawer__foot p");
      if (!p) return;
      p.textContent = text;
      window.setTimeout(function () {
        p.textContent = "慢一点写，慢一点读。";
      }, 1800);
    }

    function syncAuth() {
      if (!drawer) return;
      var u =
        window.gblogAuth && window.gblogAuth.user ? window.gblogAuth.user() : null;

      /* 底部：登录后是一张用户胶囊 + 写文章 + 退出登录；未登录只留登录按钮 */
      var me = drawer.querySelector(".drawer__me");
      if (me) {
        me.hidden = !u;
        if (u) {
          var name = u.name || u.account || "已登录";
          me.querySelector(".avatar").textContent = name.slice(0, 1);
          me.querySelector("b").textContent = name;
          me.querySelector(".drawer__me-handle").textContent =
            "@" + (u.account || u.email || "admin");
        }
      }

      /* 写文章 + 退出登录并排成一组；未登录时整组收起，只留登录按钮 */
      var acts = drawer.querySelector(".drawer__acts");
      if (acts) acts.hidden = !u;
      var auth = drawer.querySelector(".drawer__auth");
      if (auth) auth.hidden = !!u;

      /* 抽屉是后建的，把主题按钮按当前主题刷一遍 */
      if (window.gblogTheme) {
        window.gblogTheme.paint(
          document.documentElement.getAttribute("data-theme") || "light"
        );
      }
    }

    function open() {
      if (!drawer) build();
      syncAuth();
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }
      lastFocus = document.activeElement;
      drawer.hidden = false;
      document.body.style.overflow = "hidden";
      window.cancelAnimationFrame(openRaf);
      openRaf = window.requestAnimationFrame(function () {
        drawer.classList.add("is-open");
      });
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "关闭导航菜单");
      /* 焦点落在面板上，别让第一个链接顶着焦点框 */
      var panel = drawer.querySelector(".drawer__panel");
      if (panel) panel.focus();
    }

    function close() {
      if (!drawer || drawer.hidden) return;
      window.cancelAnimationFrame(openRaf);
      drawer.classList.remove("is-open");
      document.body.style.overflow = "";
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "打开导航菜单");
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(function () {
        drawer.hidden = true;
      }, 200);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    toggle.addEventListener("click", function () {
      if (drawer && !drawer.hidden) close();
      else open();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key.toLowerCase() !== "escape") return;
      if (!drawer || drawer.hidden) return;
      e.preventDefault();
      close();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) close();
    });

    window.gblogNav = { open: open, close: close };
  })();

  /* ---------- 17. 代码块 / 复制块 ---------- */
  (function () {
    function legacyCopy(text) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (e) {}
      document.body.removeChild(ta);
    }

    function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text)["catch"](function () {
          legacyCopy(text);
        });
      }
      legacyCopy(text);
      return Promise.resolve();
    }

    document.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".codeblock__copy") : null;
      if (!btn || btn.dataset.busy) return;

      var block = btn.closest(".codeblock");
      var code = block ? block.querySelector("code") : null;
      if (!code) return;

      var label = btn.textContent;
      btn.dataset.busy = "1";

      copyText(code.textContent).then(function () {
        btn.textContent = "已复制";
        btn.classList.add("is-done");
        window.setTimeout(function () {
          btn.textContent = label;
          btn.classList.remove("is-done");
          delete btn.dataset.busy;
        }, 1600);
      });
    });
  })();

  /* ---------- 18. 说说整条点击进详情 ---------- */
  (function () {
    var cards = document.querySelectorAll(".moments .moment");
    if (!cards.length) return;

    Array.prototype.forEach.call(cards, function (card) {
      var link = card.querySelector(".moment__link");
      var href = link ? link.getAttribute("href") : "moment.html";
      if (!href) return;

      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "link");
      card.setAttribute("aria-label", "查看这条说说的详情");

      card.addEventListener("click", function (e) {
        /* 内部链接、点赞按钮各干各的 */
        if (e.target.closest("a, button")) return;
        /* 拖选文字时不要跳走 */
        var sel = window.getSelection();
        if (sel && String(sel).length) return;
        window.location.href = href;
      });

      card.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        if (e.target.closest("a, button")) return;
        e.preventDefault();
        window.location.href = href;
      });
    });
  })();
})();
