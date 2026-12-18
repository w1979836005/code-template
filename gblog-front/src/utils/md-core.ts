/* eslint-disable */
/* oxlint-disable */
// @ts-nocheck
/* 说明：本文件是从 ui-design/007/md-core.js 原样移植的 Markdown 编译器，正则/var 等写法都按设计稿保留，不按 lint 规则改写 */
/* [移植] 来自 ui-design/007/md-core.js，逻辑未改，只把 UMD 外壳换成 ESM 默认导出。
    gblog · Markdown 编译机（md-core.js）
   ------------------------------------------------------------------
   纯函数、零依赖，浏览器与 Node 都能加载：
     gblogMD.render(md, opts)        Markdown → HTML
     gblogMD.inline(text)            单行里的行内语法
     gblogMD.highlight(code, lang)   代码高亮（CSS / JS / HTML / Bash）
     gblogMD.stats(md)               字数、行数、阅读时长
     gblogMD.toc(md)                 目录：[{ level, text, id }]
     gblogMD.normalize(md)           统一换行与首尾空白
     gblogMD.escape(s)               转义
   支持的语法：标题 1–6 / 段落与硬换行 / 粗体 斜体 删除线 / 行内代码 /
   围栏代码块（``` 与 ~~~）/ 引用（可嵌套）/ 有序 无序 任务列表（可嵌套）/
   表格（含对齐）/ 分割线 / 链接 图片 自动链接 / 白名单行内 HTML /
   原始 HTML 块（figure 之类）/ 反斜杠转义。
   输出结构对齐 style.css 的 .prose 与 .codeblock 约定。
   ------------------------------------------------------------------ */

const gblogMD = (function () {
  "use strict";

  var MARK = "\u0000"; /* 行内占位符分隔符 */

  /* ===================== 基础工具 ===================== */

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function unescapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&quot;/g, '"')
      .replace(/&gt;/g, ">")
      .replace(/&lt;/g, "<")
      .replace(/&amp;/g, "&");
  }

  function normalize(md) {
    return String(md == null ? "" : md)
      .replace(/\r\n?/g, "\n")
      .replace(/^\s*\n+/, "")
      .replace(/\s+$/, "");
  }

  /* 只放行安全协议：javascript: / data: / vbscript: 一律降级成 # */
  function safeUrl(u) {
    var s = String(u == null ? "" : u).trim();
    if (!s) return "#";
    var probe = unescapeHtml(s)
      .replace(/[\u0000-\u0020]/g, "")
      .toLowerCase();
    if (/^(javascript|data|vbscript):/.test(probe)) return "#";
    return s;
  }

  function isExternal(u) {
    return /^(https?:)?\/\//i.test(String(u || ""));
  }

  function linkAttrs(url, title) {
    var href = safeUrl(url);
    var out = ' href="' + href + '"';
    if (isExternal(href)) out += ' target="_blank" rel="noopener"';
    if (title) out += ' title="' + title + '"';
    return out;
  }

  /* 标题 → 锚点：中文保留，空白折成连字符，同名自动去重 */
  function slugify(text) {
    return String(text == null ? "" : text)
      .replace(/<[^>]*>/g, "")
      .replace(/[`*_~\[\]()!]/g, "")
      .trim()
      .toLowerCase()
      .replace(/[^\w\u4e00-\u9fff-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function idFactory() {
    var used = Object.create(null);
    return function (text) {
      var base = slugify(text) || "sec";
      var id = base;
      var n = 1;
      while (used[id]) {
        n += 1;
        id = base + "-" + n;
      }
      used[id] = 1;
      return id;
    };
  }

  /* ===================== 语法高亮（单色调色板） ===================== */

  function span(cls, text) {
    return '<span class="tok tok-' + cls + '">' + text + "</span>";
  }

  function hlCss(t) {
    return t.replace(
      /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|(#[0-9a-fA-F]{3,8})|(@[\w-]+)|(\b\d+(?:\.\d+)?(?:px|em|rem|%|s|ms|vh|vw|fr|deg)?\b)|([a-zA-Z-]+(?=\s*:))/g,
      function (m, com, str, hex, at, num, prop) {
        if (com) return span("c", com);
        if (str) return span("s", str);
        if (hex) return span("n", hex);
        if (at) return span("k", at);
        if (num) return span("n", num);
        if (prop) return span("p", prop);
        return m;
      }
    );
  }

  function hlJs(t) {
    return t.replace(
      /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(function|return|var|let|const|if|else|for|while|do|new|typeof|instanceof|this|true|false|null|undefined|class|extends|try|catch|finally|switch|case|break|default|import|export|from|await|async|delete|in|of)\b|(\b\d+(?:\.\d+)?\b)/g,
      function (m, com, str, kw, num) {
        if (com) return span("c", com);
        if (str) return span("s", str);
        if (kw) return span("k", kw);
        if (num) return span("n", num);
        return m;
      }
    );
  }

  function hlMarkup(t) {
    return t.replace(
      /(&lt;!--[\s\S]*?--&gt;)|(&lt;\/?)([\w-]+)|([\w:-]+)(=)(&quot;[^&]*?&quot;|'[^']*')?/g,
      function (m, com, open, tag, attr, eq, val) {
        if (com) return span("c", com);
        if (open) return open + span("k", tag);
        if (attr && eq) return span("p", attr) + eq + (val ? span("s", val) : "");
        return m;
      }
    );
  }

  function hlBash(t) {
    return t.replace(
      /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(^\s*[\w./-]+(?=\s))|(\s-{1,2}[\w-]+)/gm,
      function (m, com, str, cmd, flag) {
        if (com) return span("c", com);
        if (str) return span("s", str);
        if (cmd) return span("k", cmd);
        if (flag) return span("n", flag);
        return m;
      }
    );
  }

  function highlight(code, lang) {
    var t = escapeHtml(code);
    var l = String(lang || "").toLowerCase();
    if (l === "css" || l === "scss" || l === "less") return hlCss(t);
    if (l === "js" || l === "javascript" || l === "json" || l === "ts" || l === "typescript") {
      return hlJs(t);
    }
    if (l === "html" || l === "markup" || l === "xml" || l === "vue" || l === "svg") {
      return hlMarkup(t);
    }
    if (l === "bash" || l === "sh" || l === "shell" || l === "zsh") return hlBash(t);
    return t;
  }

  /* ===================== 行内语法 ===================== */

  /* 允许原样放行的行内标签（不含脚本类） */
  var INLINE_TAGS =
    /^(a|abbr|b|br|cite|code|del|em|i|img|ins|kbd|mark|q|s|small|span|strong|sub|sup|u)$/i;

  function inline(text) {
    var store = [];
    function keep(html) {
      store.push(html);
      return MARK + (store.length - 1) + MARK;
    }
    function release(html) {
      return html.replace(/\u0000(\d+)\u0000/g, function (_, i) {
        return store[Number(i)];
      });
    }

    var out = String(text == null ? "" : text).replace(/\n/g, " ");

    /* 1. 行内代码（反引号数量可变） */
    out = out.replace(/(`+)([\s\S]*?)\1/g, function (m, ticks, code) {
      var c = code.replace(/^ /, "").replace(/ $/, "");
      return keep("<code>" + escapeHtml(c) + "</code>");
    });

    /* 2. 反斜杠转义 */
    out = out.replace(/\\([\\`*_{}\[\]()#+\-.!>~|])/g, function (m, ch) {
      return keep(escapeHtml(ch));
    });

    /* 3. 全量转义 */
    out = escapeHtml(out);

    /* 4. 自动链接 <https://…> */
    out = out.replace(/&lt;((?:https?|mailto):[^\s<>]*?)&gt;/g, function (m, url) {
      return keep('<a href="' + safeUrl(url) + '">' + url + "</a>");
    });

    /* 5. 白名单行内 HTML 标签原样放行 */
    out = out.replace(
      /&lt;(\/?)([a-zA-Z][\w-]*)((?:\s+[^<>]*?)?)(\/?)&gt;/g,
      function (m, close, tag, attrs, self) {
        if (!INLINE_TAGS.test(tag)) return m;
        if (close) return keep("</" + tag.toLowerCase() + ">");
        var a = String(attrs || "")
          .replace(/\son[\w-]+\s*=\s*("[^"]*"|&quot;[\s\S]*?&quot;|[^\s>]+)/gi, "")
          .replace(/javascript:/gi, "");
        return keep("<" + tag.toLowerCase() + a + (self ? " /" : "") + ">");
      }
    );

    /* 6. 图片 ![alt](src "title") */
    out = out.replace(
      /!\[([^\]]*)\]\(\s*([^\s)]*)(?:\s+(?:&quot;([\s\S]*?)&quot;|'([\s\S]*?)'))?\s*\)/g,
      function (m, alt, src, t1, t2) {
        var title = t1 || t2 || "";
        return keep(
          '<img src="' +
            safeUrl(src) +
            '" alt="' +
            alt +
            '"' +
            (title ? ' title="' + title + '"' : "") +
            " loading=\"lazy\">"
        );
      }
    );

    /* 7. 链接 [text](url "title") */
    out = out.replace(
      /\[([^\]]+)\]\(\s*([^\s)]*)(?:\s+(?:&quot;([\s\S]*?)&quot;|'([\s\S]*?)'))?\s*\)/g,
      function (m, text2, url, t1, t2) {
        return keep("<a" + linkAttrs(url, t1 || t2 || "") + ">" + text2 + "</a>");
      }
    );

    /* 8. 强调与删除线 */
    out = out.replace(/~~([^~\n]+)~~/g, "<del>$1</del>");
    out = out.replace(/\*\*([\s\S]+?)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/(^|[^\w])__([\s\S]+?)__(?![\w])/g, "$1<strong>$2</strong>");
    out = out.replace(/(^|[^\w*])\*(?![\s*])([^*\n]+?)\*(?![\w*])/g, "$1<em>$2</em>");
    out = out.replace(/(^|[^\w_])_(?![\s_])([^_\n]+?)_(?![\w_])/g, "$1<em>$2</em>");

    return release(out);
  }

  /* ===================== 块级零件 ===================== */

  function codeBlock(code, lang) {
    var label = lang || "text";
    return (
      '<div class="codeblock" data-lang="' + label + '">' +
      '<div class="codeblock__bar">' +
      '<span class="codeblock__lang">' + label + "</span>" +
      '<button class="codeblock__copy" type="button" aria-label="复制代码">复制</button>' +
      "</div>" +
      "<pre><code>" + highlight(code, label) + "</code></pre>" +
      "</div>"
    );
  }

  function buildTable(head, aligns, rows) {
    var html = "<table><thead><tr>";
    head.forEach(function (c, i) {
      html += "<th" + (aligns[i] ? ' style="text-align:' + aligns[i] + '"' : "") + ">" +
        inline(c) + "</th>";
    });
    html += "</tr></thead><tbody>";
    rows.forEach(function (r) {
      html += "<tr>";
      for (var i = 0; i < head.length; i++) {
        html += "<td" + (aligns[i] ? ' style="text-align:' + aligns[i] + '"' : "") + ">" +
          inline(r[i] || "") + "</td>";
      }
      html += "</tr>";
    });
    return html + "</tbody></table>";
  }

  function buildList(items) {
    var html = "";
    var stack = [];
    items.forEach(function (it) {
      while (stack.length && it.indent < stack[stack.length - 1].indent) {
        html += "</li></" + (stack.pop().ordered ? "ol" : "ul") + ">";
      }
      var top = stack[stack.length - 1];
      if (!top || it.indent > top.indent) {
        stack.push({ indent: it.indent, ordered: it.ordered });
        html += "<" + (it.ordered ? "ol" : "ul") + "><li>" + it.html;
      } else {
        html += "</li><li>" + it.html;
      }
    });
    while (stack.length) {
      html += "</li></" + (stack.pop().ordered ? "ol" : "ul") + ">";
    }
    return html;
  }

  /* 列表项文本：任务列表 + 行内语法 */
  function listItemHtml(text) {
    var task = text.match(/^\[([ xX])\]\s+([\s\S]*)$/);
    if (task) {
      var done = task[1].toLowerCase() === "x";
      return (
        '<input class="taskbox" type="checkbox" disabled' + (done ? " checked" : "") + "> " +
        inline(task[2])
      );
    }
    return inline(text);
  }

  /* ===================== 块级解析 ===================== */

  var FENCE = /^(\s{0,3})(`{3,}|~{3,})\s*([\w#+.+-]*)\s*$/;
  var HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
  var HR = /^\s{0,3}((-{3,})|(\*{3,})|(_{3,}))\s*$/;
  var LI = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;
  var QUOTE = /^\s{0,3}>\s?/;
  var RAW_BLOCK = /^\s{0,3}<(figure|div|section|aside|table|iframe|img|details|summary|hr|br|pre|blockquote|ul|ol|dl|h[1-6])\b/i;
  var HTML_COMMENT = /^\s{0,3}<!--/;

  function isDelimiterRow(line) {
    return /^\s{0,3}\|?[\s:|-]*-[\s:|-]*\|[\s:|-]*$/.test(line) && /\|/.test(line);
  }

  function splitRow(row) {
    return row
      .replace(/^\s*\|/, "")
      .replace(/\|\s*$/, "")
      .split("|")
      .map(function (c) {
        return c.trim();
      });
  }

  function parseAligns(row) {
    return splitRow(row).map(function (c) {
      var left = /^:/.test(c);
      var right = /:$/.test(c);
      if (left && right) return "center";
      if (right) return "right";
      return "";
    });
  }

  function blocks(lines, idOf, opts) {
    var out = [];
    var i = 0;
    var n = lines.length;

    while (i < n) {
      var line = lines[i];

      if (!line.trim()) {
        i++;
        continue;
      }

      /* 围栏代码 */
      var fence = line.match(FENCE);
      if (fence) {
        var ch = fence[2].charAt(0);
        var len = fence[2].length;
        var lang = (fence[3] || "").toLowerCase();
        var closer = new RegExp("^\\s{0,3}" + (ch === "`" ? "`" : "~") + "{" + len + ",}\\s*$");
        var buf = [];
        i++;
        while (i < n && !closer.test(lines[i])) {
          buf.push(lines[i]);
          i++;
        }
        i++; /* 吃掉收尾围栏 */
        out.push(codeBlock(buf.join("\n"), lang));
        continue;
      }

      /* 原始 HTML 块（figure / div / 注释 之类） */
      if (RAW_BLOCK.test(line) || HTML_COMMENT.test(line)) {
        var raw = [];
        while (i < n && lines[i].trim()) {
          raw.push(lines[i]);
          i++;
        }
        out.push(raw.join("\n"));
        continue;
      }

      /* 标题 */
      var head = line.match(HEADING);
      if (head) {
        var lv = head[1].length;
        var inner = inline(head[2]);
        out.push(
          "<h" + lv + (opts.ids ? ' id="' + idOf(head[2]) + '"' : "") + ">" +
            inner + "</h" + lv + ">"
        );
        i++;
        continue;
      }

      /* 分割线 */
      if (HR.test(line)) {
        out.push("<hr>");
        i++;
        continue;
      }

      /* 引用（可嵌套） */
      if (QUOTE.test(line)) {
        var quote = [];
        while (i < n && QUOTE.test(lines[i])) {
          quote.push(lines[i].replace(QUOTE, ""));
          i++;
        }
        out.push("<blockquote>" + blocks(quote, idOf, opts).join("\n") + "</blockquote>");
        continue;
      }

      /* 表格 */
      if (/\|/.test(line) && i + 1 < n && isDelimiterRow(lines[i + 1])) {
        var headRow = splitRow(line);
        var aligns = parseAligns(lines[i + 1]);
        i += 2;
        var rows = [];
        while (i < n && lines[i].trim() && /\|/.test(lines[i])) {
          rows.push(splitRow(lines[i]));
          i++;
        }
        out.push(buildTable(headRow, aligns, rows));
        continue;
      }

      /* 列表 */
      if (LI.test(line)) {
        var items = [];
        var firstOrdered = null;
        while (i < n && LI.test(lines[i])) {
          var m = lines[i].match(LI);
          var indent = Math.floor(m[1].replace(/\t/g, "  ").length / 2);
          var ordered = /\d/.test(m[2]);
          /* 同级上无序与有序切换，算两个列表，别混进同一个 ul / ol */
          if (firstOrdered === null) firstOrdered = ordered;
          else if (indent === 0 && ordered !== firstOrdered) break;
          var text = m[3];
          i++;
          /* 缩进更深的续行并进当前条目 */
          while (i < n && lines[i].trim() && !LI.test(lines[i]) && /^\s{2,}\S/.test(lines[i])) {
            text += " " + lines[i].trim();
            i++;
          }
          items.push({
            indent: indent,
            ordered: ordered,
            html: listItemHtml(text),
          });
        }
        out.push(buildList(items));
        continue;
      }

      /* 段落 */
      var para = [];
      while (i < n) {
        var L = lines[i];
        if (!L.trim()) break;
        if (FENCE.test(L)) break;
        if (HEADING.test(L)) break;
        if (QUOTE.test(L)) break;
        if (HR.test(L)) break;
        if (LI.test(L)) break;
        if (RAW_BLOCK.test(L) || HTML_COMMENT.test(L)) break;
        if (/\|/.test(L) && i + 1 < n && isDelimiterRow(lines[i + 1])) break;
        para.push(L);
        i++;
      }
      if (!para.length) {
        i++;
        continue;
      }
      var chunks = [];
      for (var k = 0; k < para.length; k++) {
        var l = para[k];
        var hard = /(?:\s{2,}|\\)$/.test(l);
        var clean = l.replace(/(?:\s{2,}|\\)$/, "");
        chunks.push(inline(clean) + (hard && k < para.length - 1 ? "<br>" : ""));
      }
      out.push("<p>" + chunks.join("\n") + "</p>");
    }

    return out;
  }

  /* ===================== 对外 API ===================== */

  function render(md, opts) {
    opts = opts || {};
    var conf = { ids: opts.ids !== false };
    var source = normalize(md);
    if (!source) return "";
    return blocks(source.split("\n"), idFactory(), conf).join("\n");
  }

  function toc(md, opts) {
    opts = opts || {};
    var max = opts.max || 6;
    var lines = normalize(md).split("\n");
    var idOf = idFactory();
    var res = [];
    var open = null;
    lines.forEach(function (line) {
      var fence = line.match(FENCE);
      if (fence) {
        if (!open) open = fence[2].charAt(0).repeat(fence[2].length);
        else if (new RegExp("^\\s{0,3}" + open + "+\\s*$").test(line)) open = null;
        return;
      }
      if (open) return;
      var m = line.match(HEADING);
      if (!m) return;
      var level = m[1].length;
      var id = idOf(m[2]);
      if (level > max) return;
      res.push({
        level: level,
        text: m[2].replace(/[`*_~]/g, "").trim(),
        id: id,
      });
    });
    return res;
  }

  function stats(md) {
    var s = normalize(md);
    var cjkRe = /[\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g;
    var cjk = (s.match(cjkRe) || []).length;
    var latin = (
      s.replace(cjkRe, " ").match(/[A-Za-z0-9][A-Za-z0-9'’_-]*/g) || []
    ).length;
    var words = cjk + latin;
    var images = (s.match(/!\[[^\]]*\]\(/g) || []).length;
    var links = (s.match(/(^|[^!])\[[^\]]*\]\(/g) || []).length;
    var codeBlocks = (s.match(/^\s{0,3}(`{3,}|~{3,})/gm) || []).length;
    var headings = (s.match(/^\s{0,3}#{1,6}\s+/gm) || []).length;
    return {
      chars: s.replace(/\s/g, "").length,
      words: words,
      lines: s ? s.split("\n").length : 0,
      minutes: words ? Math.max(1, Math.ceil(words / 400)) : 0,
      headings: headings,
      codeBlocks: Math.floor(codeBlocks / 2) || (codeBlocks ? 1 : 0),
      images: images,
      links: links,
    };
  }

  return {
    version: "1.0.0",
    render: render,
    inline: inline,
    highlight: highlight,
    stats: stats,
    toc: toc,
    normalize: normalize,
    escape: escapeHtml,
    slugify: slugify,
  };
})();

export default gblogMD;
