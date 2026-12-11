/* =========================================================
   gblog · 全站浮层
   1) Ctrl/⌘ + K 搜索面板（点顶栏搜索框也会打开）
   2) 顶栏「人」图标 → 登录 / 注册
   ========================================================= */
(function () {
  "use strict";

  /* ---------------- 数据：全部文章 + 页面 ---------------- */
  const POSTS = [
    { t: "当身体被强制暂停", c: "生活日常", d: "2026-06-06" },
    { t: "关于「延迟满足」的三十天实验", c: "生活日常", d: "2026-05-20" },
    { t: "用 Canvas 画一场极光", c: "实用技巧", d: "2026-05-02" },
    { t: "盘点开发者眼里的赛博大善人（一）", c: "经验分享", d: "2026-04-03" },
    { t: "博客系统核心设计总览", c: "建站项目", d: "2026-03-18" },
    { t: "在凌晨两点写代码的人", c: "生活日常", d: "2026-02-14" },
    { t: "站点一年的流量复盘", c: "建站项目", d: "2026-02-02" },
    { t: "2025 年度总结", c: "生活日常", d: "2026-01-01" },
    { t: "替代 Alist 的多存储文件列表程序 OpenList", c: "软件推荐", d: "2025-09-01" },
    { t: "随身 WiFi 刷入 Debian", c: "实用技巧", d: "2025-08-12" },
    { t: "中文排版里那些被忽略的呼吸感", c: "实用技巧", d: "2025-06-20" },
    { t: "一个博客需要多少个依赖？答案是零", c: "建站项目", d: "2025-03-02" },
    { t: "把博客做成一块玻璃：毛玻璃质感的三层实现", c: "建站项目", d: "2024-11-11" },
    { t: "开站那天，我删掉了七个插件", c: "建站项目", d: "2024-08-01" }
  ];

  const PAGES = [
    { t: "首页", h: "index.html", k: "home 首页" },
    { t: "归档", h: "archive.html", k: "archive 归档 年表" },
    { t: "分类", h: "category.html", k: "category 分类" },
    { t: "标签", h: "tag.html", k: "tag 标签 云" },
    { t: "友链", h: "links.html", k: "links 友链 邻居" },
    { t: "留言", h: "guestbook.html", k: "guestbook 留言 留言板" }
  ];

  const ICON = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    esc: '<kbd>Esc</kbd>',
    enter: '<kbd>Enter</kbd>'
  };

  const el = (tag, cls, html) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html !== undefined) node.innerHTML = html;
    return node;
  };

  const lockScroll = () => { document.documentElement.style.overflow = "hidden"; };
  const unlockScroll = () => { document.documentElement.style.overflow = ""; };

  /* ---------------- 搜索面板 ---------------- */
  const palette = el("div", "ovl ovl-palette");
  palette.setAttribute("aria-hidden", "true");
  palette.innerHTML =
    '<div class="ovl-backdrop" data-close="1"></div>' +
    '<div class="ovl-panel" role="dialog" aria-modal="true" aria-label="站内搜索">' +
    '  <div class="pal-head">' + ICON.search +
    '    <input class="pal-input" id="palInput" type="text" placeholder="搜索文章、分类、页面…" autocomplete="off" spellcheck="false">' +
    '    <button class="pal-close" type="button" aria-label="关闭">' + ICON.esc + '</button>' +
    '  </div>' +
    '  <div class="pal-body" id="palBody"></div>' +
    '  <div class="pal-foot"><span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>Enter</kbd> 打开</span><span><kbd>Esc</kbd> 关闭</span></div>' +
    '</div>';

  document.body.appendChild(palette);

  const palInput = palette.querySelector("#palInput");
  const palBody = palette.querySelector("#palBody");
  let palItems = [];
  let palIndex = 0;
  let palOpen = false;

  const buildRow = (label, sub, href, kind) => {
    const row = document.createElement("a");
    row.className = "pal-row";
    row.href = href;
    row.dataset.kind = kind;
    row.innerHTML =
      '<span class="pal-kind">' + label + '</span>' +
      '<span class="pal-main">' + sub.title + "</span>" +
      '<span class="pal-sub">' + sub.meta + "</span>";
    return row;
  };

  const paintPalette = (query) => {
    const q = (query || "").trim().toLowerCase();
    const hitPosts = POSTS.filter((p) => !q || (p.t + p.c + p.d).toLowerCase().indexOf(q) >= 0);
    const hitPages = PAGES.filter((p) => !q || (p.t + p.k).toLowerCase().indexOf(q) >= 0);

    palBody.innerHTML = "";
    palItems = [];
    palIndex = 0;

    if (hitPages.length) {
      palBody.appendChild(el("p", "pal-group", "页面"));
      hitPages.slice(0, q ? 6 : 6).forEach((p) => {
        const row = buildRow("页面", { title: p.t, meta: p.h }, p.h, "page");
        palBody.appendChild(row);
        palItems.push(row);
      });
    }

    if (hitPosts.length) {
      palBody.appendChild(el("p", "pal-group", "文章 · " + hitPosts.length + " 篇"));
      hitPosts.slice(0, q ? 8 : 6).forEach((p) => {
        const row = buildRow(p.c, { title: p.t, meta: p.d }, "post.html", "post");
        palBody.appendChild(row);
        palItems.push(row);
      });
    }

    if (!palItems.length) {
      palBody.appendChild(el("p", "pal-empty", "没有找到「" + query + "」，换个词试试。"));
    }

    if (palItems.length) palItems[0].classList.add("is-active");
  };

  const movePal = (delta) => {
    if (!palItems.length) return;
    palItems[palIndex].classList.remove("is-active");
    palIndex = (palIndex + delta + palItems.length) % palItems.length;
    const row = palItems[palIndex];
    row.classList.add("is-active");
    row.scrollIntoView({ block: "nearest" });
  };

  const openPalette = () => {
    if (palOpen) return;
    palOpen = true;
    palette.classList.add("is-open");
    palette.setAttribute("aria-hidden", "false");
    lockScroll();
    palInput.value = "";
    paintPalette("");
    window.setTimeout(() => palInput.focus(), 60);
  };

  const closePalette = () => {
    if (!palOpen) return;
    palOpen = false;
    palette.classList.remove("is-open");
    palette.setAttribute("aria-hidden", "true");
    unlockScroll();
  };

  if (palInput) {
    palInput.addEventListener("input", () => paintPalette(palInput.value));
    palInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); movePal(1); }
      if (e.key === "ArrowUp") { e.preventDefault(); movePal(-1); }
      if (e.key === "Enter" && palItems[palIndex]) {
        e.preventDefault();
        window.location.href = palItems[palIndex].getAttribute("href");
      }
    });
  }

  palette.addEventListener("click", (e) => {
    const t = e.target;
    if (t && t.getAttribute && t.getAttribute("data-close")) closePalette();
  });
  palette.querySelector(".pal-close").addEventListener("click", closePalette);

  /* ---------------- 顶栏搜索框 → 打开面板 ---------------- */
  Array.from(document.querySelectorAll(".search-mini input")).forEach((input) => {
    input.setAttribute("readonly", "readonly");
    input.addEventListener("mousedown", (e) => {
      e.preventDefault();
      openPalette();
    });
    input.addEventListener("focus", () => {
      input.blur();
      openPalette();
    });
    input.addEventListener("click", (e) => {
      e.preventDefault();
      openPalette();
    });
  });

  /* ---------------- Ctrl / ⌘ + K ---------------- */
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      openPalette();
    }
    if (e.key === "Escape") {
      closePalette();
      closeAuth();
    }
  });

  /* ---------------- 登录 / 注册 ---------------- */
  const USER_KEY = "gblog-user";
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch (e) {
    user = null;
  }

  const auth = el("div", "ovl ovl-auth");
  auth.setAttribute("aria-hidden", "true");
  auth.innerHTML =
    '<div class="ovl-backdrop" data-close="1"></div>' +
    '<div class="ovl-card" role="dialog" aria-modal="true" aria-label="登录或注册">' +
    '  <button class="auth-close" type="button" aria-label="关闭">×</button>' +
    '  <div class="auth-head">' +
    '    <p class="auth-brand">gblog</p>' +
    '    <p class="auth-tip" id="authTip">登录后可以收藏文章、留言时显示昵称。</p>' +
    "  </div>" +
    '  <div class="auth-tabs" role="tablist">' +
    '    <button class="auth-tab is-on" type="button" data-tab="login" role="tab">登录</button>' +
    '    <button class="auth-tab" type="button" data-tab="register" role="tab">注册</button>' +
    "  </div>" +
    '  <form class="auth-form" id="authForm" novalidate>' +
    '    <label class="auth-field" data-for="register"><span>昵称</span>' +
    '      <input id="auName" type="text" maxlength="20" placeholder="怎么称呼你" autocomplete="nickname"></label>' +
    '    <label class="auth-field"><span>邮箱</span>' +
    '      <input id="auMail" type="email" placeholder="you@example.com" autocomplete="email"></label>' +
    '    <label class="auth-field"><span>密码</span>' +
    '      <input id="auPass" type="password" placeholder="至少 6 位" autocomplete="current-password"></label>' +
    '    <div class="auth-row">' +
    '      <label class="auth-check"><input id="auKeep" type="checkbox" checked> 记住我</label>' +
    '      <button class="auth-link" type="button" id="auForgot">忘记密码？</button>' +
    "    </div>" +
    '    <button class="btn-mail auth-submit" type="submit" id="auSubmit">登录</button>' +
    '    <p class="auth-hint" id="authHint">本地演示：账号只存在这台设备上。</p>' +
    "  </form>" +
    '  <div class="auth-user" hidden>' +
    '    <span class="auth-ava" id="auAva">高</span>' +
    '    <b id="auWho">高桥凉介</b>' +
    '    <p class="auth-mail" id="auWhoMail">—</p>' +
    '    <button class="auth-logout" type="button" id="auLogout">退出登录</button>' +
    "  </div>" +
    "</div>";

  document.body.appendChild(auth);

  const authTip = auth.querySelector("#authTip");
  const authForm = auth.querySelector("#authForm");
  const authTabs = Array.from(auth.querySelectorAll(".auth-tab"));
  const auName = auth.querySelector("#auName");
  const auMail = auth.querySelector("#auMail");
  const auPass = auth.querySelector("#auPass");
  const authHint = auth.querySelector("#authHint");
  const auSubmit = auth.querySelector("#auSubmit");
  const authUser = auth.querySelector(".auth-user");
  const authUserAva = auth.querySelector("#auAva");
  const authUserWho = auth.querySelector("#auWho");
  const authUserMail = auth.querySelector("#auWhoMail");
  const authLogout = auth.querySelector("#auLogout");
  const personBtns = Array.from(document.querySelectorAll('.tool-btn[aria-label="个人主页"]'));

  let authOpen = false;
  let authTab = "login";

  const paintAuth = () => {
    const signed = !!user;
    auth.classList.toggle("is-signed", signed);
    if (authForm) authForm.hidden = signed;
    if (authUser) authUser.hidden = !signed;

    if (signed) {
      authUserAva.textContent = user.name.slice(0, 1);
      authUserWho.textContent = user.name;
      authUserMail.textContent = user.mail || "—";
      if (authTip) authTip.textContent = "已登录，随时可以退出。";
      return;
    }

    authTabs.forEach((b) => b.classList.toggle("is-on", b.dataset.tab === authTab));
    const card = auth.querySelector(".ovl-card");
    if (card) card.classList.toggle("is-register", authTab === "register");
    if (auSubmit) auSubmit.textContent = authTab === "register" ? "注册并登录" : "登录";
    if (authTip) {
      authTip.textContent =
        authTab === "register" ? "注册一个账号，之后留言会显示你的昵称。" : "登录后可以收藏文章、留言时显示昵称。";
    }
  };

  const paintPerson = () => {
    personBtns.forEach((btn) => {
      if (user) {
        btn.classList.add("is-signed");
        btn.setAttribute("aria-label", "已登录：" + user.name);
        btn.innerHTML = '<span class="tool-ava">' + user.name.slice(0, 1) + "</span>";
      } else {
        btn.classList.remove("is-signed");
        btn.setAttribute("aria-label", "个人主页");
        btn.innerHTML =
          '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-3.6 3.6-5.4 7-5.4s6 1.8 7 5.4"/></svg>';
      }
    });
  };

  const openAuth = () => {
    if (authOpen) return;
    authOpen = true;
    auth.classList.add("is-open");
    auth.setAttribute("aria-hidden", "false");
    lockScroll();
    paintAuth();
    if (!user && auMail) window.setTimeout(() => auMail.focus(), 60);
  };

  function closeAuth() {
    if (!authOpen) return;
    authOpen = false;
    auth.classList.remove("is-open");
    auth.setAttribute("aria-hidden", "true");
    unlockScroll();
  }

  auth.addEventListener("click", (e) => {
    const t = e.target;
    if (t && t.getAttribute && t.getAttribute("data-close")) closeAuth();
  });
  auth.querySelector(".auth-close").addEventListener("click", closeAuth);

  authTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      authTab = btn.dataset.tab === "register" ? "register" : "login";
      paintAuth();
      if (authTab === "register" && auName) auName.focus();
    });
  });

  const sayAuth = (msg, ok) => {
    if (!authHint) return;
    authHint.textContent = msg;
    authHint.classList.toggle("is-ok", !!ok);
    window.setTimeout(() => {
      authHint.textContent = "本地演示：账号只存在这台设备上。";
      authHint.classList.remove("is-ok");
    }, 2600);
  };

  if (authForm) {
    authForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const mail = (auMail.value || "").trim();
      const pass = auPass.value || "";
      const name = (auName.value || "").trim();

      if (!mail || mail.indexOf("@") < 0) {
        sayAuth("邮箱好像不太对。", false);
        auMail.focus();
        return;
      }
      if (pass.length < 6) {
        sayAuth("密码至少 6 位。", false);
        auPass.focus();
        return;
      }
      if (authTab === "register" && !name) {
        sayAuth("给自己起个昵称吧。", false);
        auName.focus();
        return;
      }

      user = {
        name: authTab === "register" ? name : name || mail.split("@")[0],
        mail: mail
      };
      try {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      } catch (err) {
        /* ignore */
      }
      paintAuth();
      paintPerson();
      window.setTimeout(closeAuth, 420);
    });
  }

  if (authLogout) {
    authLogout.addEventListener("click", () => {
      user = null;
      try {
        localStorage.removeItem(USER_KEY);
      } catch (err) {
        /* ignore */
      }
      paintAuth();
      paintPerson();
    });
  }

  const forgot = auth.querySelector("#auForgot");
  if (forgot) {
    forgot.addEventListener("click", () => sayAuth("演示版没有找回流程，用任意邮箱登录即可。", false));
  }

  personBtns.forEach((btn) => {
    btn.addEventListener("click", openAuth);
  });

  paintPerson();
})();
