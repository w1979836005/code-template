/* gblog · 文章页 Markdown 引导脚本
   —— 编译器本体在 md-core.js（window.gblogMD），这里只做三件事：
      1) 把 <script type="text/markdown"> 里的源码编译进正文容器
      2) 用编译好的标题生成右侧目录
      3) 把编译器挂到 window.gblogMarkdown，供其它脚本复用
   页面里先引 md-core.js，再引 md.js。 */
(function () {
  "use strict";

  var MD = window.gblogMD;
  if (!MD) return;

  var srcEl = document.querySelector('script[type="text/markdown"]');
  if (!srcEl) return;

  var host = document.querySelector(srcEl.getAttribute("data-target") || ".prose");
  if (!host) return;

  var raw = MD.normalize(srcEl.textContent);


  /* ---------------- 写作台刚发布的那一篇（?id=xxx） ----------------
     写作页把已发布文章存在 localStorage 的 gblog-published 里，
     带着 id 打开文章页时，用它替换掉页面里的示例正文。 */
  function readPublished() {
    var m = /[?&]id=([^&#]+)/.exec(window.location.search || "");
    if (!m) return null;
    var id = decodeURIComponent(m[1]);
    try {
      var list = JSON.parse(localStorage.getItem("gblog-published") || "[]");
      for (var i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].id === id) return list[i];
      }
    } catch (e) {}
    return null;
  }

  function applyPublished(post) {
    raw = MD.normalize(post.content || "");
    document.title = (post.title || "文章") + " · gblog";

    var h1 = document.querySelector(".article__title");
    if (h1) h1.textContent = post.title || "未命名文章";

    var cover = document.querySelector(".article__cover");
    if (cover) cover.className = "article__cover cover " + (post.cover || "cv-a");

    var meta = document.querySelector(".article__meta");
    if (meta) {
      var acts = meta.querySelector(".article__actions");
      var who = "我";
      try {
        var u = JSON.parse(localStorage.getItem("gblog-user") || "null");
        if (u && u.name) who = u.name;
      } catch (e) {}
      var d = new Date(post.publishedAt || Date.now());
      var dateText =
        d.getFullYear() + " 年 " + (d.getMonth() + 1) + " 月 " + d.getDate() + " 日";
      var mins = MD.stats(post.content || "").minutes || 1;

      meta.innerHTML =
        '<span class="avatar">' + MD.escape(who.slice(0, 1)) + "</span>" +
        "<b>" + MD.escape(who) + "</b>" +
        '<span class="dot">·</span><span>' + dateText + "</span>" +
        '<span class="dot">·</span><span>' + mins + " 分钟</span>" +
        '<span class="dot">·</span><span>刚刚发布</span>';
      if (acts) meta.appendChild(acts);
    }

    var tags = document.querySelector(".article__tags");
    if (tags) {
      var chips = ['<span class="k">标签</span>'];
      var names = post.tags && post.tags.length ? post.tags : [post.cat || "随笔"];
      names.forEach(function (t) {
        chips.push('<a class="chip" href="tag.html">' + MD.escape(t) + "</a>");
      });
      tags.innerHTML = chips.join("");
    }
  }
  /* ---------------- 目录 ---------------- */
  function buildToc() {
    var toc = document.querySelector(".toc ol");
    if (!toc) return;
    var heads = host.querySelectorAll("h2, h3");
    if (!heads.length) return;

    toc.innerHTML = "";
    heads.forEach(function (h) {
      if (!h.id) h.id = MD.slugify(h.textContent);
      var li = document.createElement("li");
      if (h.tagName === "H3") li.className = "toc__sub";
      var a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent;
      li.appendChild(a);
      toc.appendChild(li);
    });

    var jump = document.querySelector(".toc .widget__head a");
    if (jump) jump.setAttribute("href", "#" + heads[heads.length - 1].id);
  }

  /* ---------------- 启动 ---------------- */
  var published = readPublished();
  if (published) applyPublished(published);

  /* 复制按钮由 script.js 统一委托，这里只负责渲染 */
  host.innerHTML = MD.render(raw);
  buildToc();

  /* 供其它脚本复用（写作台、搜索摘要等） */
  window.gblogMarkdown = {
    render: MD.render,
    inline: MD.inline,
    highlight: MD.highlight,
    stats: MD.stats,
    toc: MD.toc,
  };
})();
