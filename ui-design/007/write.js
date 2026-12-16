/* gblog · 写作台（write.html）
   —— 沉浸式：页面上只有一个「编辑 + 预览」合一的内容区，
      工具条直接作用在富文本上，Markdown / HTML 与草稿、发布之间靠
      markdownToEditor() / editorToMarkdown() 双向转换。
   —— 草稿：localStorage gblog-drafts（自动保存）
   —— 已发布：localStorage gblog-published；登录态：gblog-user */
(function () {
  "use strict";

  var MD = window.gblogMD;
  var $ = function (id) {
    return document.getElementById(id);
  };

  var KEY_USER = "gblog-user";
  var KEY_DRAFTS = "gblog-drafts";
  var KEY_POSTS = "gblog-published";

  var el = {
    gate: $("wrGate"),
    login: $("wrLogin"),
    desk: $("wrDesk"),
    state: $("wrState"),
    publish: $("wrPublish"),
    tools: $("wrTools"),
    heading: $("wrHeading"),
    headMenu: $("wrHeadingMenu"),
    headLabel: $("wrHeadingLabel"),
    editor: $("wrEditor"),
    stats: $("wrStats"),
    copyHtml: $("wrCopyHtml"),
    copyMd: $("wrCopyMd"),
    download: $("wrDownload"),
    title: $("wrTitle"),
    cat: $("wrCat"),
    tagInput: $("wrTagInput"),
    tags: $("wrTags"),
    summary: $("wrSummary"),
    covers: $("wrCovers"),
    priv: $("wrPrivate"),
    drafts: $("wrDrafts"),
    draftN: $("wrDraftN"),
    newBtn: $("wrNew"),
    modal: $("wrModal"),
    modalClose: $("wrModalClose"),
    pubConfirm: $("wrPubConfirm"),
    pubBusy: $("wrPubBusy"),
    pubDone: $("wrPubDone"),
    pubFill: $("wrPubFill"),
    pubStep: $("wrPubStep"),
    pubCover: $("wrPubCover"),
    pubTitle: $("wrPubTitle"),
    pubSummary: $("wrPubSummary"),
    pubMeta: $("wrPubMeta"),
    pubGo: $("wrPubGo"),
    pubCancel: $("wrPubCancel"),
    pubAgain: $("wrPubAgain"),
    pubView: $("wrPubView"),
    doneText: $("wrDoneText"),
    toast: $("wrToast"),
  };

  if (!el.desk || !el.editor || !MD) return;

  /* ===================== 小工具 ===================== */

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function readKey(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeKey(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function readUser() {
    try {
      var raw = localStorage.getItem(KEY_USER);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function hhmm(ts) {
    var d = new Date(ts || Date.now());
    var p = function (n) {
      return (n < 10 ? "0" : "") + n;
    };
    return p(d.getHours()) + ":" + p(d.getMinutes());
  }

  function uid() {
    return "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  var toastTimer = 0;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("is-on");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.toast.classList.remove("is-on");
    }, 1800);
  }

  function setState(text, cls) {
    el.state.textContent = text;
    el.state.className = "wr-state" + (cls ? " " + cls : "");
  }

  /* ===================== Markdown ⇄ 编辑区 DOM ===================== */

  /* Markdown → 编辑器里可编辑的 HTML：
     借用 md-core 编译，再把代码块换成可编辑的 pre、待办勾选框解禁。 */
  function markdownToEditor(md) {
    if (!md || !String(md).trim()) return "";
    var box = document.createElement("div");
    box.innerHTML = MD.render(md);

    Array.prototype.forEach.call(box.querySelectorAll(".codeblock"), function (cb) {
      var pre = document.createElement("pre");
      var lang = cb.getAttribute("data-lang") || "";
      if (lang) pre.setAttribute("data-lang", lang);
      var code = cb.querySelector("code");
      pre.textContent = code ? code.textContent : "";
      cb.parentNode.replaceChild(pre, cb);
    });

    Array.prototype.forEach.call(box.querySelectorAll("input.taskbox"), function (c) {
      c.removeAttribute("disabled");
    });

    Array.prototype.forEach.call(box.querySelectorAll("[id]"), function (n) {
      n.removeAttribute("id");
    });

    return box.innerHTML;
  }

  /* 编辑区 DOM → Markdown */
  function editorToMarkdown(root) {
    var out = [];
    Array.prototype.forEach.call(root.childNodes, function (node) {
      var md = blockMd(node);
      if (md != null && md !== "") out.push(md);
    });
    return out.join("\n\n").replace(/\n{3,}/g, "\n\n").replace(/\s+$/, "");
  }

  function escMd(t) {
    return String(t).replace(/^([#>*+\-]|\d+\.)/, "\\$1");
  }

  function inlineMd(node) {
    var out = "";
    Array.prototype.forEach.call(node.childNodes, function (n) {
      if (n.nodeType === 3) {
        out += n.textContent;
        return;
      }
      if (n.nodeType !== 1) return;
      var tag = n.tagName.toLowerCase();
      if (tag === "strong" || tag === "b") {
        out += innerMarks(n, "**");
      } else if (tag === "em" || tag === "i") {
        out += innerMarks(n, "*");
      } else if (tag === "del" || tag === "s" || tag === "strike") {
        out += innerMarks(n, "~~");
      } else if (tag === "code") {
        out += "`" + n.textContent + "`";
      } else if (tag === "a") {
        out += "[" + inlineMd(n) + "](" + (n.getAttribute("href") || "") + ")";
      } else if (tag === "img") {
        out +=
          "![" + (n.getAttribute("alt") || "") + "](" + (n.getAttribute("src") || "") + ")";
      } else if (tag === "br") {
        out += "  \n";
      } else if (tag === "input" || tag === "ul" || tag === "ol") {
        /* 勾选框和子列表单独处理，不当正文文字 */
      } else {
        out += inlineMd(n);
      }
    });
    return out;
  }

  function innerMarks(node, mark) {
    var inner = inlineMd(node);
    if (!inner.trim()) return inner;
    var trail = /\s+$/.exec(inner);
    return mark + inner.replace(/\s+$/, "") + mark + (trail ? trail[0] : "");
  }

  function listToMd(list, ordered, depth) {
    var pad = new Array(depth + 1).join("  ");
    var rows = [];
    var n = 0;
    Array.prototype.forEach.call(list.children, function (li) {
      if (li.tagName !== "LI") return;
      n += 1;
      var box = null;
      Array.prototype.forEach.call(li.children, function (child) {
        if (child.tagName === "INPUT" && child.type === "checkbox") box = child;
      });
      var nested = [];
      Array.prototype.forEach.call(li.children, function (child) {
        if (child.tagName === "UL" || child.tagName === "OL") nested.push(child);
      });

      var prefix = ordered ? n + ". " : box ? (box.checked ? "- [x] " : "- [ ] ") : "- ";
      rows.push(pad + prefix + inlineMd(li).trim());

      nested.forEach(function (sub) {
        rows.push(listToMd(sub, sub.tagName === "OL", depth + 1));
      });
    });
    return rows.join("\n");
  }

  function tableToMd(table) {
    var out = [];
    Array.prototype.forEach.call(table.querySelectorAll("tr"), function (tr, i) {
      var cells = Array.prototype.map.call(tr.children, function (c) {
        return inlineMd(c).trim().replace(/\n/g, " ");
      });
      out.push("| " + cells.join(" | ") + " |");
      if (i === 0) {
        out.push(
          "| " +
            cells
              .map(function () {
                return "---";
              })
              .join(" | ") +
            " |"
        );
      }
    });
    return out.join("\n");
  }

  function blockMd(node) {
    if (node.nodeType === 3) {
      var t = node.textContent.replace(/^\s+|\s+$/g, "");
      return t ? escMd(t) : "";
    }
    if (node.nodeType !== 1) return "";

    var tag = node.tagName.toLowerCase();
    var level;

    if ((level = /^h([1-6])$/.exec(tag))) {
      var hashes = new Array(parseInt(level[1], 10) + 1).join("#");
      return hashes + " " + inlineMd(node).trim();
    }
    if (tag === "p" || tag === "div") {
      var text = inlineMd(node).trim();
      return text;
    }
    if (tag === "hr") return "---";
    if (tag === "blockquote") {
      var inner = editorToMarkdown(node);
      if (!inner) return "";
      return inner
        .split("\n")
        .map(function (line) {
          return line ? "> " + line : ">";
        })
        .join("\n");
    }
    if (tag === "pre") {
      var lang = node.getAttribute("data-lang") || "";
      var code = node.textContent.replace(/\n+$/, "");
      return "```" + lang + "\n" + code + "\n```";
    }
    if (tag === "ul" || tag === "ol") return listToMd(node, tag === "ol", 0);
    if (tag === "table") return tableToMd(node);
    if (tag === "figure" || tag === "img" || tag === "iframe") return node.outerHTML;
    if (tag === "br") return "";
    return inlineMd(node).trim();
  }

  /* ===================== 编辑区命令 ===================== */

  function focusEditor() {
    el.editor.focus();
  }

  function insertHtml(html) {
    focusEditor();
    document.execCommand("insertHTML", false, html);
  }

  function wrapSelection(tag, placeholder) {
    focusEditor();
    var sel = window.getSelection();
    var text = sel && !sel.isCollapsed ? sel.toString() : placeholder || "";
    insertHtml("<" + tag + ">" + esc(text) + "</" + tag + ">");
  }

  function caretTo(node, atStart) {
    var r = document.createRange();
    r.selectNodeContents(node);
    r.collapse(!!atStart);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  }

  /* 把光标所在的块换成另一种块（H2 / BLOCKQUOTE / PRE …），内容包括字一起搬过去 */
  function convertBlock(block, tag) {
    if (!block || block.tagName === tag) return block;
    var next = document.createElement(tag);
    while (block.firstChild) next.appendChild(block.firstChild);
    block.parentNode.replaceChild(next, block);
    caretTo(next, false);
    return next;
  }

  /* 段落换成列表：内容搬进 li */
  function convertToList(block, ordered) {
    if (!block || /^(UL|OL)$/.test(block.tagName)) return block;
    var list = document.createElement(ordered ? "OL" : "UL");
    var li = document.createElement("li");
    while (block.firstChild) li.appendChild(block.firstChild);
    list.appendChild(li);
    block.parentNode.replaceChild(list, block);
    caretTo(li, false);
    return list;
  }

  function runTool(action) {
    focusEditor();
    var sel = window.getSelection();
    var picked = sel && !sel.isCollapsed ? sel.toString() : "";
    var block = blockOf(sel ? sel.anchorNode : null);
    var isList = block && /^(UL|OL)$/.test(block.tagName);

    switch (action) {
      /* 段落样式：正文 / H1–H6（菜单里选，列表里不换） */
      case "p":
      case "h1":
      case "h2":
      case "h3":
      case "h4":
      case "h5":
      case "h6":
        if (isList) break;
        convertBlock(block, action.toUpperCase());
        break;
      case "bold":
        document.execCommand("bold");
        break;
      case "italic":
        document.execCommand("italic");
        break;
      case "del":
        document.execCommand("strikeThrough");
        break;
      case "quote":
        if (isList) break;
        convertBlock(block, block && block.tagName === "BLOCKQUOTE" ? "P" : "BLOCKQUOTE");
        break;
      case "code":
        wrapSelection("code", "行内代码");
        break;
      case "codeblock":
        if (isList) break;
        convertBlock(block, block && block.tagName === "PRE" ? "P" : "PRE");
        break;
      case "ul":
        convertToList(block, false);
        break;
      case "ol":
        convertToList(block, true);
        break;
      case "task":
        insertHtml(
          '<ul class="tasklist"><li><input type="checkbox" class="taskbox"> ' +
            esc(picked || "待办事项") +
            "</li></ul><p><br></p>"
        );
        break;
      case "link":
        insertHtml(
          '<a href="https://" target="_blank" rel="noopener">' +
            esc(picked || "链接文字") +
            "</a>"
        );
        break;
      case "image":
        insertHtml('<img src="图片地址" alt="' + esc(picked || "图注") + '">');
        break;
      case "table":
        insertHtml(
          "<table><thead><tr><th>列一</th><th>列二</th></tr></thead>" +
            "<tbody><tr><td>内容</td><td>内容</td></tr></tbody></table><p><br></p>"
        );
        break;
      case "hr":
        document.execCommand("insertHorizontalRule");
        break;
      default:
        break;
    }

    markDirty();
    paintHeading();
  }

  /* ---------- 段落样式（正文 / H1–H6）下拉 ---------- */
  function currentHeading() {
    var sel = window.getSelection();
    var block = blockOf(sel && sel.rangeCount ? sel.anchorNode : null);
    return block && /^H[1-6]$/.test(block.tagName) ? block.tagName : "P";
  }

  function paintHeading() {
    if (!el.heading || !el.headMenu) return;
    var cur = currentHeading();
    var text = cur === "P" ? "正文" : cur;
    if (el.headLabel) el.headLabel.textContent = text;
    el.heading.setAttribute("aria-label", "段落样式：" + text);
    Array.prototype.forEach.call(
      el.headMenu.querySelectorAll("[data-heading]"),
      function (item) {
        item.setAttribute(
          "aria-checked",
          String(item.getAttribute("data-heading").toUpperCase() === cur)
        );
      }
    );
  }

  function openHeading() {
    if (!el.headMenu) return;
    paintHeading();
    el.headMenu.hidden = false;
    el.heading.setAttribute("aria-expanded", "true");
  }

  function closeHeading() {
    if (!el.headMenu || el.headMenu.hidden) return;
    el.headMenu.hidden = true;
    el.heading.setAttribute("aria-expanded", "false");
  }

  function toggleHeading() {
    if (!el.headMenu) return;
    if (el.headMenu.hidden) openHeading();
    else closeHeading();
  }

  /* 光标所在的最外层块（editor 的直接子节点） */
  function blockOf(node) {
    var cur = node;
    if (!cur) return null;
    while (cur && cur.parentNode && cur.parentNode !== el.editor) cur = cur.parentNode;
    return cur && cur.parentNode === el.editor ? cur : null;
  }

  function textBeforeCaret(block) {
    var sel = window.getSelection();
    if (!sel.rangeCount) return "";
    var r = sel.getRangeAt(0);
    var pre = document.createRange();
    pre.selectNodeContents(block);
    try {
      pre.setEnd(r.startContainer, r.startOffset);
    } catch (e) {
      return "";
    }
    return pre.toString();
  }

  function clearBeforeCaret(block) {
    var sel = window.getSelection();
    if (!sel.rangeCount) return;
    var r = sel.getRangeAt(0);
    var del = document.createRange();
    del.selectNodeContents(block);
    try {
      del.setEnd(r.startContainer, r.startOffset);
    } catch (e) {
      return;
    }
    del.deleteContents();
  }

  /* 行首敲 Markdown 语法 + 空格，就地变成对应格式 */
  function tryMarkdownShortcut(e) {
    if (e.key !== " ") return false;
    var sel = window.getSelection();
    if (!sel.rangeCount || !sel.isCollapsed) return false;
    var block = blockOf(sel.anchorNode);
    if (!block || block.tagName !== "P") return false;

    var typed = textBeforeCaret(block);
    if (!typed || typed !== block.textContent) return false;

    var done = true;

    if (/^#{1,6}$/.test(typed)) {
      clearBeforeCaret(block);
      convertBlock(block, "H" + typed.length);
    } else if (/^[-*]$/.test(typed)) {
      clearBeforeCaret(block);
      convertToList(block, false);
    } else if (typed === "1.") {
      clearBeforeCaret(block);
      convertToList(block, true);
    } else if (typed === ">") {
      clearBeforeCaret(block);
      convertBlock(block, "BLOCKQUOTE");
    } else if (/^```[\w-]*$/.test(typed)) {
      var lang = typed.slice(3);
      clearBeforeCaret(block);
      var pre = convertBlock(block, "PRE");
      if (pre && lang) pre.setAttribute("data-lang", lang);
    } else if (typed === "[]") {
      clearBeforeCaret(block);
      var ul = document.createElement("ul");
      ul.className = "tasklist";
      var li = document.createElement("li");
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.className = "taskbox";
      li.appendChild(cb);
      li.appendChild(document.createTextNode(" "));
      ul.appendChild(li);
      block.parentNode.replaceChild(ul, block);
      caretTo(li, false);
    } else {
      done = false;
    }

    if (done) markDirty();
    return done;
  }

  /* 标题 / 引用里回车，新起一个普通段落（和记事本一样顺手） */
  function handleEnter(e) {
    if (e.shiftKey || e.metaKey || e.ctrlKey) return false;
    var sel = window.getSelection();
    if (!sel.rangeCount || !sel.isCollapsed) return false;
    var block = blockOf(sel.anchorNode);
    if (!block || !/^(H[1-6]|BLOCKQUOTE)$/.test(block.tagName)) return false;

    e.preventDefault();
    var r = sel.getRangeAt(0);
    var p = document.createElement("p");
    var tail = document.createRange();
    tail.setStart(r.startContainer, r.startOffset);
    tail.setEnd(block, block.childNodes.length);
    p.appendChild(tail.extractContents());
    if (!p.firstChild) p.appendChild(document.createElement("br"));
    block.parentNode.insertBefore(p, block.nextSibling);
    caretTo(p, true);
    markDirty();
    return true;
  }

  /* ===================== 草稿状态 ===================== */

  var catDefault = el.cat.options.length ? el.cat.options[0].value : "设计系统";
  var draft = null;
  var booted = false;

  function newDraft() {
    return {
      id: uid(),
      title: "",
      content: "",
      summary: "",
      cat: catDefault,
      tags: [],
      cover: "cv-a",
      priv: false,
      updatedAt: 0,
    };
  }

  function allDrafts() {
    var list = readKey(KEY_DRAFTS, []);
    return Array.isArray(list) ? list : [];
  }

  function sortedDrafts() {
    return allDrafts()
      .slice()
      .sort(function (a, b) {
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });
  }

  function serialize() {
    return editorToMarkdown(el.editor);
  }

  /* 界面 → draft */
  function syncDraft() {
    draft.title = el.title.value;
    draft.content = serialize();
    draft.summary = el.summary.value;
    draft.cat = el.cat.value;
    draft.cover = currentCover();
    draft.priv = el.priv.checked;
  }

  /* draft → 界面 */
  function fillForm() {
    el.title.value = draft.title || "";
    el.editor.innerHTML = markdownToEditor(draft.content || "");
    el.summary.value = draft.summary || "";
    el.cat.value = draft.cat || catDefault;
    el.priv.checked = !!draft.priv;
    setCover(draft.cover || "cv-a");
    renderTags();
    refreshStats();
  }

  var statsTimer = 0;
  function refreshStats() {
    var st = MD.stats(serialize());
    el.stats.textContent =
      st.chars + " 字 · " + st.lines + " 行 · " + st.headings + " 个标题 · 约 " + st.minutes + " 分钟";
  }

  function scheduleStats() {
    window.clearTimeout(statsTimer);
    statsTimer = window.setTimeout(refreshStats, 180);
  }

  /* ===================== 自动保存 ===================== */

  var saveTimer = 0;

  function persist(silent) {
    syncDraft();
    draft.updatedAt = Date.now();

    var list = allDrafts();
    var empty = !draft.title.trim() && !draft.content.trim();
    var idx = -1;
    list.forEach(function (d, i) {
      if (d.id === draft.id) idx = i;
    });

    if (empty) {
      if (idx >= 0) list.splice(idx, 1);
    } else if (idx >= 0) {
      list[idx] = clone(draft);
    } else {
      list.unshift(clone(draft));
    }

    writeKey(KEY_DRAFTS, list);
    renderDrafts();
    setState("草稿 · 已自动保存 " + hhmm(draft.updatedAt));
    if (!silent) toast("已保存");
  }

  function markDirty() {
    syncDraft();
    setState("草稿 · 编辑中…", "is-dirty");
    scheduleStats();
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(function () {
      persist(true);
    }, 700);
  }

  /* ===================== 草稿箱 ===================== */

  function renderDrafts() {
    var list = sortedDrafts();
    el.draftN.textContent = list.length ? list.length + " 篇" : "";
    el.drafts.innerHTML = "";

    if (!list.length) {
      var empty = document.createElement("li");
      empty.className = "wr-empty";
      empty.textContent = "还没有草稿。写下的内容会自动存在这台设备上。";
      el.drafts.appendChild(empty);
      return;
    }

    list.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "wr-draft" + (draft && item.id === draft.id ? " is-current" : "");

      var open = document.createElement("button");
      open.type = "button";
      open.className = "wr-draft__t";
      open.innerHTML =
        "<b>" +
        esc(item.title || "未命名草稿") +
        '</b><span class="wr-draft__m">' +
        hhmm(item.updatedAt) +
        " · " +
        MD.stats(item.content || "").chars +
        " 字</span>";
      open.addEventListener("click", function () {
        syncDraft();
        draft = clone(item);
        fillForm();
        renderDrafts();
        setState("草稿 · 已自动保存 " + hhmm(item.updatedAt));
        toast("已打开「" + (item.title || "未命名草稿") + "」");
        el.editor.focus();
      });

      var del = document.createElement("button");
      del.type = "button";
      del.className = "wr-draft__del";
      del.setAttribute("aria-label", "删除草稿");
      del.textContent = "×";
      del.addEventListener("click", function () {
        var rest = allDrafts().filter(function (x) {
          return x.id !== item.id;
        });
        writeKey(KEY_DRAFTS, rest);
        if (draft && draft.id === item.id) {
          draft = newDraft();
          fillForm();
          setState("草稿 · 尚未保存");
        }
        renderDrafts();
        toast("草稿已删除");
      });

      li.appendChild(open);
      li.appendChild(del);
      el.drafts.appendChild(li);
    });
  }

  /* ===================== 标签 ===================== */

  function renderTags() {
    el.tags.innerHTML = "";
    (draft.tags || []).forEach(function (tag, i) {
      var chip = document.createElement("span");
      chip.className = "wr-tag";
      chip.appendChild(document.createTextNode(tag));

      var x = document.createElement("button");
      x.type = "button";
      x.setAttribute("aria-label", "移除标签 " + tag);
      x.textContent = "×";
      x.addEventListener("click", function () {
        draft.tags.splice(i, 1);
        renderTags();
        markDirty();
      });
      chip.appendChild(x);
      el.tags.appendChild(chip);
    });
  }

  function addTag(raw) {
    var tag = String(raw || "").trim().replace(/^#/, "");
    if (!tag) return;
    if (draft.tags.length >= 5) {
      toast("最多 5 个标签");
      return;
    }
    if (draft.tags.indexOf(tag) >= 0) {
      toast("这个标签已经加过了");
      return;
    }
    draft.tags.push(tag);
    renderTags();
    markDirty();
  }

  /* ===================== 封面 ===================== */

  function coverButtons() {
    return Array.prototype.slice.call(el.covers.querySelectorAll(".wr-cover"));
  }

  function currentCover() {
    var on = coverButtons().filter(function (b) {
      return b.getAttribute("aria-pressed") === "true";
    })[0];
    return on ? on.dataset.cover : "cv-a";
  }

  function setCover(name) {
    coverButtons().forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.cover === name));
    });
  }

  /* ===================== 发布流程 ===================== */

  var pubBusy = false;

  function summaryText() {
    var s = el.summary.value.trim();
    if (s) return s;
    var body = serialize()
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/[`*_~>|-]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!body) return "还没有正文摘要。";
    return body.length > 62 ? body.slice(0, 62) + "…" : body;
  }

  function show(node) {
    node.hidden = false;
  }
  function hide(node) {
    node.hidden = true;
  }

  function openModal() {
    el.pubTitle.textContent = el.title.value.trim() || "未命名文章";
    el.pubSummary.textContent = summaryText();
    el.pubCover.className = "wr-pubcard__cover cover " + currentCover();

    var meta = ['<span class="chip">' + esc(el.cat.value) + "</span>"];
    (draft.tags || []).forEach(function (t) {
      meta.push('<span class="chip chip--plain"># ' + esc(t) + "</span>");
    });
    if (el.priv.checked) meta.push('<span class="chip chip--plain">仅自己可见</span>');
    el.pubMeta.innerHTML = meta.join("");

    show(el.pubConfirm);
    hide(el.pubBusy);
    hide(el.pubDone);

    el.modal.hidden = false;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(function () {
      el.modal.classList.add("is-open");
    });
    el.pubGo.focus();
  }

  function closeModal() {
    if (el.modal.hidden) return;
    el.modal.classList.remove("is-open");
    document.body.style.overflow = "";
    window.setTimeout(function () {
      if (!pubBusy) el.modal.hidden = true;
    }, 180);
  }

  function validate() {
    if (!el.title.value.trim()) {
      setState("给文章起个标题", "is-error");
      el.title.classList.add("is-bad");
      el.title.focus();
      toast("先在「发布设置」里给文章起个标题");
      return false;
    }
    if (!serialize().trim()) {
      setState("正文还是空的", "is-error");
      el.editor.focus();
      toast("正文还是空的，写两句再发布");
      return false;
    }
    return true;
  }

  function finishPublish() {
    var content = serialize();
    var post = {
      id: draft.id,
      title: el.title.value.trim(),
      summary: summaryText(),
      cat: el.cat.value,
      tags: (draft.tags || []).slice(),
      cover: currentCover(),
      priv: el.priv.checked,
      content: content,
      html: MD.render(content),
      words: MD.stats(content).words,
      publishedAt: Date.now(),
    };

    var list = readKey(KEY_POSTS, []);
    if (!Array.isArray(list)) list = [];
    list = list.filter(function (p) {
      return p.id !== post.id;
    });
    list.unshift(post);
    writeKey(KEY_POSTS, list);

    pubBusy = false;
    hide(el.pubBusy);
    show(el.pubDone);
    el.doneText.textContent =
      "「" + post.title + "」共 " + post.words + " 字，已收录进「" + post.cat + "」。";
    el.pubView.setAttribute("href", "post.html?id=" + encodeURIComponent(post.id));
    persist(true);
    setState("已发布 · " + hhmm(Date.now()));
    toast("发布成功");
  }

  function startPublish() {
    if (pubBusy) return;
    pubBusy = true;
    hide(el.pubConfirm);
    show(el.pubBusy);
    el.pubFill.style.width = "0%";

    var steps = [
      ["正在渲染正文…", 22],
      ["正在处理封面与摘要…", 56],
      ["正在写入归档…", 86],
      ["发布完成", 100],
    ];
    var i = 0;

    (function next() {
      if (i >= steps.length) {
        window.setTimeout(finishPublish, 320);
        return;
      }
      el.pubStep.textContent = steps[i][0];
      el.pubFill.style.width = steps[i][1] + "%";
      i++;
      window.setTimeout(next, 400);
    })();
  }

  function resetEditor() {
    draft = newDraft();
    fillForm();
    renderDrafts();
    setState("草稿 · 尚未保存");
    el.editor.focus();
  }

  /* ===================== 复制 / 下载 ===================== */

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

  function download(name, text, type) {
    var blob = new Blob([text], { type: type || "text/markdown;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1200);
  }

  /* ===================== 事件绑定 ===================== */

  /* 登录门 */
  el.login.addEventListener("click", function () {
    if (window.gblogAuth && window.gblogAuth.open) window.gblogAuth.open();
    else window.location.href = "login.html?next=write.html";
  });

  /* 编辑器：输入、快捷键、粘贴（粘贴只收纯文本，别把外站样式带进来） */
  el.editor.addEventListener("input", markDirty);

  el.editor.addEventListener("keydown", function (e) {
    if (tryMarkdownShortcut(e)) {
      e.preventDefault();
      return;
    }
    if (handleEnter(e)) return;

    var cmd = e.metaKey || e.ctrlKey;
    if (!cmd) return;
    var k = e.key.toLowerCase();
    if (k === "s") {
      e.preventDefault();
      persist();
    } else if (k === "b") {
      e.preventDefault();
      runTool("bold");
    } else if (k === "i") {
      e.preventDefault();
      runTool("italic");
    } else if (e.key === "Enter") {
      e.preventDefault();
      requestPublish();
    }
  });

  el.editor.addEventListener("paste", function (e) {
    var data = e.clipboardData || window.clipboardData;
    if (!data) return;
    var text = data.getData("text/plain");
    if (!text) return;
    e.preventDefault();
    document.execCommand("insertText", false, text);
  });

  /* 工具条 */
  el.tools.addEventListener("mousedown", function (e) {
    /* 别让按钮抢走编辑区的选区 */
    if (e.target.closest(".wr-tool, .wr-hitem")) e.preventDefault();
  });
  el.tools.addEventListener("click", function (e) {
    var item = e.target.closest("[data-heading]");
    if (item) {
      closeHeading();
      runTool(item.getAttribute("data-heading"));
      return;
    }
    if (e.target.closest("#wrHeading")) {
      toggleHeading();
      return;
    }
    var btn = e.target.closest(".wr-tool");
    if (btn && btn.dataset.md) runTool(btn.dataset.md);
  });

  /* 点外面或按 Esc 收起段落样式菜单 */
  document.addEventListener("click", function (e) {
    if (!el.headMenu || el.headMenu.hidden) return;
    if (e.target.closest(".wr-hsel")) return;
    closeHeading();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && el.headMenu && !el.headMenu.hidden) {
      e.preventDefault();
      closeHeading();
      el.heading.focus();
    }
  });

  /* 光标在编辑区里移动时，工具条上的段落样式跟着变 */
  document.addEventListener("selectionchange", function () {
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    if (!sel.anchorNode || !el.editor.contains(sel.anchorNode)) return;
    paintHeading();
  });
  paintHeading();

  /* 标题 / 右侧设置 */
  el.title.addEventListener("input", function () {
    el.title.classList.remove("is-bad");
    markDirty();
  });
  el.cat.addEventListener("change", markDirty);
  el.summary.addEventListener("input", markDirty);
  el.priv.addEventListener("change", markDirty);
  el.tagInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === "," || e.key === "，") {
      e.preventDefault();
      addTag(el.tagInput.value);
      el.tagInput.value = "";
    } else if (e.key === "Backspace" && !el.tagInput.value && draft.tags.length) {
      draft.tags.pop();
      renderTags();
      markDirty();
    }
  });
  el.tagInput.addEventListener("blur", function () {
    if (el.tagInput.value.trim()) {
      addTag(el.tagInput.value);
      el.tagInput.value = "";
    }
  });
  el.covers.addEventListener("click", function (e) {
    var btn = e.target.closest(".wr-cover");
    if (!btn) return;
    setCover(btn.dataset.cover);
    markDirty();
  });
  el.newBtn.addEventListener("click", function () {
    if (serialize().trim() || el.title.value.trim()) persist(true);
    resetEditor();
    toast("已新建一篇草稿");
  });

  /* 复制 / 下载 */
  el.copyHtml.addEventListener("click", function () {
    copyText(MD.render(serialize())).then(function () {
      toast("HTML 已复制");
    });
  });
  el.copyMd.addEventListener("click", function () {
    copyText(serialize()).then(function () {
      toast("Markdown 已复制");
    });
  });
  el.download.addEventListener("click", function () {
    var name =
      (el.title.value.trim() || "未命名文章").replace(/[\\/:*?"<>|]/g, "") + ".md";
    download(name, serialize());
    toast("已下载 " + name);
  });

  /* 发布 */
  function requestPublish() {
    if (!validate()) return;
    openModal();
  }

  el.publish.addEventListener("click", requestPublish);
  el.modalClose.addEventListener("click", function () {
    if (!pubBusy) closeModal();
  });
  el.pubCancel.addEventListener("click", closeModal);
  el.pubGo.addEventListener("click", startPublish);
  el.pubAgain.addEventListener("click", function () {
    closeModal();
    window.setTimeout(resetEditor, 200);
    toast("开始写新的一篇");
  });
  el.modal.addEventListener("mousedown", function (e) {
    if (e.target === el.modal && !pubBusy) closeModal();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !el.modal.hidden && !pubBusy) closeModal();
  });

  /* 关页面 / 切后台之前，把还没落盘的改动补上 */
  window.addEventListener("beforeunload", function () {
    if (draft && (draft.title || serialize().trim())) persist(true);
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden" && booted) persist(true);
  });

  /* ===================== 登录态 ===================== */

  function isLoggedIn() {
    if (window.gblogAuth && window.gblogAuth.user) return !!window.gblogAuth.user();
    return !!readUser();
  }

  function applyAuth() {
    var on = isLoggedIn();
    el.gate.hidden = on;
    el.desk.hidden = !on;
    if (on) boot();
  }

  function boot() {
    if (booted) return;
    booted = true;
    var list = sortedDrafts();
    if (list.length) {
      draft = clone(list[0]);
      fillForm();
      renderDrafts();
      setState("草稿 · 已自动保存 " + hhmm(draft.updatedAt));
    } else {
      draft = newDraft();
      fillForm();
      renderDrafts();
      setState("草稿 · 尚未保存");
    }
    el.editor.focus();
  }

  window.addEventListener("gblog:auth", applyAuth);
  window.addEventListener("storage", function (e) {
    if (e.key === KEY_USER) applyAuth();
  });

  applyAuth();
})();
