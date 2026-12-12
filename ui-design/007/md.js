/* gblog · 文章 Markdown 渲染
   —— 把 <script type="text/markdown"> 里的源码渲染成正文
   —— 生成右侧目录
   —— 代码块加语言标签、复制按钮与单色高亮
   仅黑白灰，不引入任何外部依赖。 */
(function () {
  "use strict";

  var srcEl = document.querySelector('script[type="text/markdown"]');
  if (!srcEl) return;
  var host = document.querySelector(srcEl.getAttribute("data-target") || ".prose");
  if (!host) return;

  var raw = srcEl.textContent.replace(/\r\n?/g, "\n");
  raw = raw.replace(/^\s*\n+/, "").replace(/\s+$/, "");

  /* ---------------- 工具 ---------------- */
  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  var slugN = 0;
  function nextId() {
    slugN += 1;
    return "s" + slugN;
  }

  /* ---------------- 行内 ---------------- */
  function inline(text) {
    var codes = [];
    var out = text.replace(/`([^`]+)`/g, function (_, code) {
      codes.push(code);
      return "\u0000" + (codes.length - 1) + "\u0000";
    });

    out = esc(out);

    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
    out = out.replace(/~~([^~]+)~~/g, "<del>$1</del>");
    out = out.replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      '<a href="$2">$1</a>'
    );
    out = out.replace(/\u0000(\d+)\u0000/g, function (_, i) {
      return "<code>" + esc(codes[Number(i)]) + "</code>";
    });
    return out;
  }

  /* ---------------- 高亮（单色） ---------------- */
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
      /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(function|return|var|let|const|if|else|for|while|new|typeof|instanceof|this|true|false|null|undefined|class|try|catch|switch|case|break|default)\b|(\b\d+(?:\.\d+)?\b)/g,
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
        if (attr && eq) {
          return span("p", attr) + eq + (val ? span("s", val) : "");
        }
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

  function hl(code, lang) {
    var t = esc(code);
    if (lang === "css") return hlCss(t);
    if (lang === "js" || lang === "javascript") return hlJs(t);
    if (lang === "html" || lang === "markup" || lang === "xml") return hlMarkup(t);
    if (lang === "bash" || lang === "sh" || lang === "shell") return hlBash(t);
    return t;
  }

  /* ---------------- 代码块 ---------------- */
  function codeBlock(code, lang) {
    var label = lang || "text";
    return (
      '<div class="codeblock" data-lang="' + label + '">' +
      '<div class="codeblock__bar">' +
      '<span class="codeblock__lang">' + label + "</span>" +
      '<button class="codeblock__copy" type="button" aria-label="复制代码">复制</button>' +
      "</div>" +
      "<pre><code>" + hl(code, label) + "</code></pre>" +
      "</div>"
    );
  }

  /* ---------------- 列表 ---------------- */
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
        html += "<" + (it.ordered ? "ol" : "ul") + "><li>" + it.text;
      } else {
        html += "</li><li>" + it.text;
      }
    });
    while (stack.length) {
      html += "</li></" + (stack.pop().ordered ? "ol" : "ul") + ">";
    }
    return html;
  }

  /* ---------------- 表格 ---------------- */
  function buildTable(head, rows) {
    var html = "<table><thead><tr>";
    head.forEach(function (c) {
      html += "<th>" + inline(c) + "</th>";
    });
    html += "</tr></thead><tbody>";
    rows.forEach(function (r) {
      html += "<tr>";
      r.forEach(function (c) {
        html += "<td>" + inline(c) + "</td>";
      });
      html += "</tr>";
    });
    return html + "</tbody></table>";
  }

  /* ---------------- 块级解析 ---------------- */
  function render(md) {
    var lines = md.split("\n");
    var out = [];
    var i = 0;
    var n = lines.length;

    while (i < n) {
      var line = lines[i];

      if (!line.trim()) {
        i++;
        continue;
      }

      // 围栏代码
      var fence = line.match(/^```([\w#+-]*)\s*$/);
      if (fence) {
        var lang = (fence[1] || "").toLowerCase();
        var buf = [];
        i++;
        while (i < n && !/^```\s*$/.test(lines[i])) {
          buf.push(lines[i]);
          i++;
        }
        i++;
        out.push(codeBlock(buf.join("\n"), lang));
        continue;
      }

      // 原始 HTML 块（figure 之类）
      if (/^<(figure|div|section|aside|table|iframe|img)\b/.test(line.trim())) {
        var html = [];
        while (i < n && lines[i].trim()) {
          html.push(lines[i]);
          i++;
        }
        out.push(html.join("\n"));
        continue;
      }

      // 标题
      var head = line.match(/^(#{1,4})\s+(.*)$/);
      if (head) {
        var lv = head[1].length;
        out.push(
          "<h" + lv + ' id="' + nextId() + '">' + inline(head[2]) + "</h" + lv + ">"
        );
        i++;
        continue;
      }

      // 分割线
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        out.push("<hr>");
        i++;
        continue;
      }

      // 引用
      if (/^>\s?/.test(line)) {
        var quote = [];
        while (i < n && /^>\s?/.test(lines[i])) {
          quote.push(lines[i].replace(/^>\s?/, ""));
          i++;
        }
        out.push("<blockquote>" + render(quote.join("\n")) + "</blockquote>");
        continue;
      }

      // 表格
      if (/\|/.test(line) && i + 1 < n && /^\s*\|?[\s:|-]+\|[\s:|-]+/.test(lines[i + 1])) {
        var cells = function (row) {
          return row
            .replace(/^\s*\|/, "")
            .replace(/\|\s*$/, "")
            .split("|")
            .map(function (c) {
              return c.trim();
            });
        };
        var headRow = cells(line);
        i += 2;
        var rows = [];
        while (i < n && /\|/.test(lines[i]) && lines[i].trim()) {
          rows.push(cells(lines[i]));
          i++;
        }
        out.push(buildTable(headRow, rows));
        continue;
      }

      // 列表
      if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
        var items = [];
        while (i < n && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
          var m = lines[i].match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
          items.push({
            indent: Math.floor(m[1].replace(/\t/g, "  ").length / 2),
            ordered: /\d/.test(m[2]),
            text: inline(m[3]),
          });
          i++;
        }
        out.push(buildList(items));
        continue;
      }

      // 段落
      var para = [];
      while (
        i < n &&
        lines[i].trim() &&
        !/^```/.test(lines[i]) &&
        !/^#{1,4}\s/.test(lines[i]) &&
        !/^>\s?/.test(lines[i]) &&
        !/^\s*([-*+]|\d+\.)\s+/.test(lines[i]) &&
        !/^<(figure|div|section|aside|table)\b/.test(lines[i].trim())
      ) {
        para.push(lines[i]);
        i++;
      }
      out.push("<p>" + inline(para.join("\n")) + "</p>");
    }

    return out.join("\n");
  }

  /* ---------------- 目录 ---------------- */
  function buildToc() {
    var toc = document.querySelector(".toc ol");
    if (!toc) return;
    var heads = host.querySelectorAll("h2, h3");
    if (!heads.length) return;

    toc.innerHTML = "";
    heads.forEach(function (h) {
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
  /* 复制按钮由 script.js 统一委托，这里只负责渲染 */
  host.innerHTML = render(raw);
  buildToc();

  /* 供其它脚本复用 */
  window.gblogMarkdown = { render: render, highlight: hl };
})();
