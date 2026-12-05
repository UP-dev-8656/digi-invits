/* ============================================================================
   app.js — renders the invitation from config.js, runs the envelope intro,
   navigation, scroll reveals and WhatsApp sharing. Boots the other modules.
   ========================================================================== */
(function () {
  "use strict";
  var WI = (window.WI = window.WI || {});
  var CFG = window.WEDDING_CONFIG;
  document.documentElement.classList.add("js");

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function setText(id, text) { var el = $(id); if (el) el.textContent = text; }
  function icon(id, cls) {
    return '<svg class="' + (cls || "ico") + '" aria-hidden="true" focusable="false"><use href="#' + id + '"/></svg>';
  }
  function firstWord(s) { return String(s || "").trim().split(/\s+/)[0] || ""; }
  function firstChar(s) { return Array.from(String(s || "").trim())[0] || ""; }

  /* ------------------------------- Rendering ------------------------------ */
  function events() { return Array.isArray(CFG.events) ? CFG.events : []; }

  function eventCard(ev) {
    var city = WI.L(ev.city), country = WI.L(ev.country);
    var loc = [city, country].filter(Boolean).join(lang() === "ur" ? "، " : ", ");
    var rows = "";
    if (loc) rows += '<li>' + icon("i-pin") + '<span>' + esc(loc) + "</span></li>";
    if (WI.L(ev.venue)) rows += '<li>' + icon("i-building") + '<span><small>' + esc(WI.t("ev.venue")) + "</small>" + esc(WI.L(ev.venue)) + "</span></li>";
    if (WI.L(ev.address)) rows += '<li>' + icon("i-map") + '<span><small>' + esc(WI.t("ev.address")) + "</small>" + esc(WI.L(ev.address)) + "</span></li>";
    if (WI.L(ev.time)) rows += '<li>' + icon("i-clock") + '<span><small>' + esc(WI.t("ev.time")) + "</small>" + esc(WI.L(ev.time)) + "</span></li>";
    var map = "";
    if (/^https:\/\//i.test(ev.mapUrl || "")) {
      map = '<a class="event__map" href="' + esc(ev.mapUrl) + '" target="_blank" rel="noopener noreferrer">' + icon("i-map") + esc(WI.t("ev.map")) + "</a>";
    }
    var iconId = "ic-" + (ev.icon || "mehndi");
    return '<article class="card card--orn event reveal">' +
      '<div class="event__medal"><svg class="event__svg" aria-hidden="true" focusable="false"><use href="#' + esc(iconId) + '"/></svg></div>' +
      '<h3 class="event__name">' + esc(WI.L(ev.name)) + "</h3>" +
      '<p class="event__date"><time datetime="' + esc(ev.date) + '">' + esc(WI.fmtDate(ev.date, true)) + "</time></p>" +
      '<svg class="orn-line" aria-hidden="true" focusable="false"><use href="#o-divider"/></svg>' +
      '<ul class="event__meta">' + rows + "</ul>" + map + "</article>";
  }

  function lang() { return WI.lang(); }

  function renderEvents() {
    var grid = $("eventsGrid");
    if (!grid) return;
    grid.innerHTML = events().map(eventCard).join("");
    decorateCards(grid);
    revealNow(grid);
    var pending = CFG.showPendingNote !== false && events().some(function (e) { return !WI.L(e.venue) || !WI.L(e.time); });
    var note = $("eventsNote");
    if (note) note.hidden = !pending;
  }

  function renderNames() {
    var g = CFG.couple.groom, b = CFG.couple.bride;
    setText("heroGroom", WI.L(g.name));
    setText("heroBride", WI.L(b.name));
    setText("famGroomName", WI.L(g.name));
    setText("famBrideName", WI.L(b.name));
    setText("famGroomParents", WI.L(g.parents));
    setText("famBrideParents", WI.L(b.parents));
    setText("closeGroom", WI.L(g.name));
    setText("closeBride", WI.L(b.name));
    setText("footerNames", WI.L(g.name) + " & " + WI.L(b.name));
    var a = firstChar(WI.L(g.name)), c = firstChar(WI.L(b.name));
    setText("introMonoA", a); setText("introMonoB", c);
    setText("brandA", a); setText("brandB", c);
    setText("introNames", firstWord(WI.L(g.name)) + (lang() === "ur" ? " اور " : " & ") + firstWord(WI.L(b.name)));
    setText("heroWelcome", WI.L(CFG.messages.welcome));
    setText("closeMsg", WI.L(CFG.messages.closing));
    var dates = events().map(function (e) { return e.date; });
    setText("heroDates", WI.fmtRange(dates));
    var seen = {}, cities = [];
    events().forEach(function (e) { var c = WI.L(e.city); if (c && !seen[c]) { seen[c] = 1; cities.push(c); } });
    setText("heroCities", cities.join(" · "));
    // meta tags
    var title = WI.L(g.name) + " & " + WI.L(b.name) + " — " + WI.t("wa.heading");
    document.title = title;
    var desc = WI.fmtRange(dates) + (cities.length ? " · " + cities.join(" · ") : "");
    [["meta[name=description]", desc], ["meta[property='og:title']", title], ["meta[property='og:description']", desc],
     ["meta[name='twitter:title']", title], ["meta[name='twitter:description']", desc]].forEach(function (p) {
      var m = document.querySelector(p[0]); if (m) m.setAttribute("content", p[1]);
    });
  }

  // Four ornamental corners on every .card--orn (kept out of the HTML to keep it small)
  function decorateCards(root) {
    var cards = (root || document).querySelectorAll(".card--orn:not([data-orn])");
    for (var i = 0; i < cards.length; i++) {
      cards[i].setAttribute("data-orn", "1");
      var s = "";
      ["tl", "tr", "bl", "br"].forEach(function (p) {
        s += '<svg class="corner corner--' + p + '" aria-hidden="true" focusable="false"><use href="#o-corner"/></svg>';
      });
      cards[i].insertAdjacentHTML("beforeend", s);
    }
  }

  /* ------------------------------- WhatsApp ------------------------------- */
  function shareText() {
    var g = CFG.couple.groom, b = CFG.couple.bride, nl = "\n";
    var lines = ["*" + WI.t("wa.heading") + "*", WI.L(g.name) + " & " + WI.L(b.name), ""];
    events().forEach(function (e) {
      var loc = [WI.L(e.city), WI.L(e.country)].filter(Boolean).join(", ");
      lines.push("• " + WI.L(e.name) + " — " + WI.fmtDate(e.date, true) + (loc ? " — " + loc : ""));
    });
    lines.push("", WI.L(CFG.messages.shareClosing));
    var url = (CFG.share && CFG.share.url) || (location.protocol === "file:" ? "" : location.href.split("#")[0]);
    if (url) lines.push("", url);
    return lines.join(nl);
  }
  WI.shareText = shareText;

  function renderShare() {
    var a = $("shareBtn");
    if (a) a.setAttribute("href", "https://wa.me/?text=" + encodeURIComponent(shareText()));
  }

  /* --------------------------------- Intro -------------------------------- */
  var introState = "idle"; // idle | opening | done

  function finishIntro() {
    if (introState === "done") return;
    introState = "done";
    var intro = $("intro"), site = $("site");
    document.documentElement.classList.remove("is-locked");
    intro.classList.add("is-gone");
    intro.setAttribute("aria-hidden", "true");
    setTimeout(function () { intro.hidden = true; }, reducedMotion() ? 0 : 700);
    site.removeAttribute("inert");
    site.classList.add("is-ready");
    initReveal();
    var h = $("heroGroom");
    if (h) { window.scrollTo(0, 0); }
    var main = $("main");
    if (main) { main.setAttribute("tabindex", "-1"); main.focus({ preventScroll: true }); }
  }

  function openIntro(skip) {
    if (introState !== "idle") return;
    introState = "opening";
    var intro = $("intro");
    $("openBtn").disabled = true;
    if (!skip) WI.music && WI.music.startFromGesture(); // user gesture: allowed to start audio
    if (skip || reducedMotion()) { finishIntro(); return; }
    intro.classList.add("is-opening");
    setTimeout(function () { intro.classList.add("is-leaving"); }, 2500);
    setTimeout(finishIntro, 3300);
  }

  function initIntro() {
    var intro = $("intro"), site = $("site");
    site.setAttribute("inert", "");
    document.documentElement.classList.add("is-locked");
    $("openBtn").addEventListener("click", function () { openIntro(false); });
    $("skipBtn").addEventListener("click", function () { openIntro(true); });
    var seal = $("envSeal");
    if (seal) seal.addEventListener("click", function () { openIntro(false); });
    $("openBtn").focus({ preventScroll: true });
  }

  /* ------------------------------ Scroll reveal --------------------------- */
  var observer = null;
  function revealNow(root) {
    if (introState !== "done") return; // initReveal() handles everything once the intro is finished
    var els = (root || document).querySelectorAll(".reveal:not(.in)");
    Array.prototype.forEach.call(els, function (el) {
      if (observer) observer.observe(el); else el.classList.add("in");
    });
  }
  function initReveal() {
    if (!reducedMotion() && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); observer.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    revealNow(document);
  }

  /* ------------------------------ Header / nav ---------------------------- */
  function initNav() {
    var btn = $("menuBtn"), nav = $("nav"), bar = $("topbar");
    function closeMenu() { nav.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); }
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
    document.addEventListener("click", function (e) { if (!e.target.closest("#topbar")) closeMenu(); });
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () { bar.classList.toggle("is-stuck", window.scrollY > 24); ticking = false; });
    }, { passive: true });
  }

  /* ---------------------------------- Boot -------------------------------- */
  function renderAll() { renderNames(); renderEvents(); renderShare(); }

  function boot() {
    if (!CFG || !CFG.couple) { console.error("config.js is missing or invalid."); return; }
    WI.initLanguage();            // sets lang/dir and fires wi:langchange (renderAll runs below)
    renderAll();
    decorateCards(document);
    document.addEventListener("wi:langchange", renderAll);
    initNav();
    WI.countdown && WI.countdown.init();
    WI.music && WI.music.init();
    WI.rsvp && WI.rsvp.init();
    initIntro();
    document.documentElement.classList.add("is-booted");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
