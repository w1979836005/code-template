/* =========================================================
   002 · 文章页评论区
   发表 / 回复（嵌套）/ 点赞 / 排序 / 计数同步（本地演示）
   ========================================================= */
(function () {
  "use strict";

  const list = document.getElementById("cmtList");
  if (!list) return;

  const form = document.getElementById("cmtForm");
  const textarea = document.getElementById("cmtText");
  const lenEl = document.getElementById("cmtLen");
  const tip = document.getElementById("cmtTip");
  const countEl = document.getElementById("cmtCount");
  const emptyEl = document.getElementById("cmtEmpty");
  const sortBtns = Array.from(document.querySelectorAll(".cmt-sort .sort-btn"));
  const metaCount = Array.from(document.querySelectorAll(".article-meta span")).find((el) => el.textContent.indexOf("条评论") >= 0);

  let replyTo = null;

  /* ---------- 分页：一次显示 BATCH 条主评论 ---------- */
  const moreBtn = document.getElementById("cmtMore");
  const endEl = document.getElementById("cmtEnd");
  const BATCH = 4;
  let shownCount = 0;

  const topLevel = () =>
    Array.from(list.children).filter((el) => el.classList.contains("cmt-item") && !el.classList.contains("is-child"));

  const show = (count) => {
    const items = topLevel();
    shownCount = Math.max(BATCH, Math.min(items.length, count));
    items.forEach((el, i) => el.classList.toggle("is-hidden", i >= shownCount));

    const rest = Math.max(0, items.length - shownCount);
    if (moreBtn) {
      moreBtn.hidden = rest === 0;
      moreBtn.textContent = "加载更多评论（还有 " + rest + " 条）";
    }
    if (endEl) endEl.hidden = rest > 0 || items.length === 0;
  };

  if (moreBtn) moreBtn.addEventListener("click", () => show(shownCount + BATCH));

  /* ---------- 计数 ---------- */
  const refreshCount = () => {
    const total = list.querySelectorAll(".cmt-item").length;
    const tops = list.querySelectorAll(":scope > .cmt-item").length;
    if (countEl) countEl.textContent = String(total);
    if (metaCount) metaCount.textContent = total + " 条评论";
    if (emptyEl) emptyEl.hidden = tops !== 0;
  };

  /* ---------- 字数 ---------- */
  const paintLen = () => {
    if (textarea && lenEl) lenEl.textContent = textarea.value.length + " / 500";
  };

  const say = (message, ok) => {
    if (!tip) return;
    tip.textContent = message;
    tip.classList.toggle("is-ok", !!ok);
    window.setTimeout(() => {
      tip.textContent = "本地演示：评论只存在这台设备上，不会上传。";
      tip.classList.remove("is-ok");
    }, 3000);
  };

  /* ---------- 点赞 ---------- */
  const bindLike = (btn) => {
    btn.addEventListener("click", () => {
      const em = btn.querySelector("em");
      const item = btn.closest(".cmt-item");
      const liked = btn.classList.toggle("is-on");
      const n = (Number(em.textContent) || 0) + (liked ? 1 : -1);
      em.textContent = String(Math.max(0, n));
      if (item) item.dataset.likes = String(Math.max(0, n));
    });
  };

  /* ---------- 回复 ---------- */
  const bindReply = (btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".cmt-item");
      if (!item) return;

      const nameEl = item.querySelector(".cmt-meta b");
      const name = nameEl ? nameEl.textContent : "你";

      replyTo = item;
      document.querySelectorAll(".cmt-item.is-replying").forEach((el) => el.classList.remove("is-replying"));
      item.classList.add("is-replying");

      if (textarea) {
        textarea.value = "@" + name + " ";
        textarea.focus();
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);
        paintLen();
      }
      if (form) form.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const bindActions = (root) => {
    root.querySelectorAll(".cmt-like").forEach(bindLike);
    root.querySelectorAll(".cmt-reply").forEach(bindReply);
  };

  bindActions(list);

  /* ---------- 构造一条评论 ---------- */
  const buildComment = (text, name) => {
    const li = document.createElement("li");
    li.className = "cmt-item is-new";
    li.dataset.time = String(Math.floor(Date.now() / 1000));
    li.dataset.likes = "0";

    const ava = document.createElement("span");
    ava.className = "cmt-ava";
    ava.setAttribute("aria-hidden", "true");
    ava.textContent = name.slice(0, 1);

    const bodyEl = document.createElement("div");
    bodyEl.className = "cmt-body";

    const meta = document.createElement("p");
    meta.className = "cmt-meta";
    const who = document.createElement("b");
    who.textContent = name;
    const when = document.createElement("span");
    when.className = "cmt-time";
    when.textContent = "刚刚";
    meta.appendChild(who);
    meta.appendChild(when);

    const p = document.createElement("p");
    p.className = "cmt-text";
    p.textContent = text;

    const actions = document.createElement("div");
    actions.className = "cmt-actions";
    const like = document.createElement("button");
    like.type = "button";
    like.className = "cmt-like";
    like.setAttribute("aria-label", "点赞");
    like.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.2A4 4 0 0 1 12 8a4 4 0 0 1 7 2.8C19 15.6 12 20 12 20z"/></svg><em>0</em>';
    const reply = document.createElement("button");
    reply.type = "button";
    reply.className = "cmt-reply";
    reply.textContent = "回复";
    actions.appendChild(like);
    actions.appendChild(reply);

    bodyEl.appendChild(meta);
    bodyEl.appendChild(p);
    bodyEl.appendChild(actions);

    li.appendChild(ava);
    li.appendChild(bodyEl);

    bindActions(li);
    return li;
  };

  /* ---------- 发表 ---------- */
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const text = textarea ? textarea.value.trim() : "";
      if (!text) {
        say("先写点什么吧，哪怕一句也行。", false);
        if (textarea) textarea.focus();
        return;
      }

      const li = buildComment(text, "你");

      if (replyTo && replyTo.querySelector(".cmt-body")) {
        const wrap = replyTo.querySelector(".cmt-body");
        let children = wrap.querySelector(".cmt-children");
        if (!children) {
          children = document.createElement("ul");
          children.className = "cmt-children";
          wrap.appendChild(children);
        }
        li.classList.add("is-child");
        li.querySelector(".cmt-ava").classList.add("is-author");
        children.appendChild(li);
        replyTo.classList.remove("is-replying");
        replyTo = null;
      } else {
        list.insertBefore(li, list.firstElementChild);
        show(shownCount + 1);
      }

      if (textarea) textarea.value = "";
      paintLen();
      refreshCount();
      say("评论已发出，谢谢。", true);
      li.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => li.classList.remove("is-new"), 900);
    });

    if (textarea) {
      textarea.addEventListener("input", paintLen);
      textarea.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
        }
        if (e.key === "Escape" && replyTo) {
          replyTo.classList.remove("is-replying");
          replyTo = null;
          textarea.value = "";
          paintLen();
        }
      });
      paintLen();
    }
  }

  /* ---------- 排序 ---------- */
  const sortBy = (mode) => {
    const items = topLevel();
    items.sort((a, b) => {
      if (mode === "hot") return (Number(b.dataset.likes) || 0) - (Number(a.dataset.likes) || 0);
      return (Number(b.dataset.time) || 0) - (Number(a.dataset.time) || 0);
    });
    items.forEach((el) => list.appendChild(el));
    show(shownCount);
  };

  sortBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      sortBtns.forEach((b) => b.classList.toggle("on", b === btn));
      sortBy(btn.dataset.sort === "hot" ? "hot" : "new");
    });
  });

  refreshCount();
  show(BATCH);
})();
