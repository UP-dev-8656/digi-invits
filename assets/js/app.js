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

  /* ------------------------------- Data helpers --------------------------- */
  function lang() { return WI.lang(); }
  function weddings() { return Array.isArray(CFG.weddings) ? CFG.weddings : []; }
  function weddingById(id) {
    var w = weddings();
    for (var i = 0; i < w.length; i++) if (w[i].id === id) return w[i];
    return w[0] || null;
  }
  function weddingIndex(w) { var i = weddings().indexOf(w); return i < 0 ? 0 : i; }
  function parentsOf(key) {
    var f = key && CFG.families && CFG.families[key];
    return f ? WI.L(f.parents) : "";
  }
  function gname(w) { return WI.L(w.groom.name); }
  function bname(w) { return WI.L(w.bride.name); }
  function coupleText(w) { return gname(w) + " & " + bname(w); }
  // Placeholder weddings are described by their label in titles/share text.
  function coupleLabel(w) { return w.placeholder ? WI.L(w.label) : coupleText(w); }
  // Events in chronological order (stable for equal dates).
  function events() {
    var list = Array.isArray(CFG.events) ? CFG.events : [];
    return list.map(function (e, i) { return { e: e, i: i }; }).sort(function (a, b) {
      return a.e.date < b.e.date ? -1 : a.e.date > b.e.date ? 1 : a.i - b.i;
    }).map(function (x) { return x.e; });
  }
  // A location is shown ONLY when the event explicitly opts in (showLocation === true).
  function showLoc(ev) { return ev.showLocation === true; }
  function locText(ev) {
    if (!showLoc(ev)) return "";
    return [WI.L(ev.city), WI.L(ev.country)].filter(Boolean).join(lang() === "ur" ? "، " : ", ");
  }

  /* ------------------------------- Rendering ------------------------------ */
  function eventCard(ev) {
    var w = weddingById(ev.wedding), n = weddingIndex(w) + 1;
    var rows = "", loc = locText(ev);
    if (loc) rows += '<li>' + icon("i-pin") + '<span>' + esc(loc) + "</span></li>";
    if (showLoc(ev) && WI.L(ev.venue)) rows += '<li>' + icon("i-building") + '<span><small>' + esc(WI.t("ev.venue")) + "</small>" + esc(WI.L(ev.venue)) + "</span></li>";
    if (showLoc(ev) && WI.L(ev.address)) rows += '<li>' + icon("i-map") + '<span><small>' + esc(WI.t("ev.address")) + "</small>" + esc(WI.L(ev.address)) + "</span></li>";
    if (WI.L(ev.time)) rows += '<li>' + icon("i-clock") + '<span><small>' + esc(WI.t("ev.time")) + "</small>" + esc(WI.L(ev.time)) + "</span></li>";
    var map = "";
    if (showLoc(ev) && /^https:\/\//i.test(ev.mapUrl || "")) {
      map = '<a class="event__map" href="' + esc(ev.mapUrl) + '" target="_blank" rel="noopener noreferrer">' + icon("i-map") + esc(WI.t("ev.map")) + "</a>";
    }
    return '<article class="card card--orn event event--w' + n + ' reveal" data-wedding="' + esc(w ? w.id : "") + '" data-event="' + esc(ev.id || "") + '">' +
      '<div class="event__medal"><svg class="event__svg" aria-hidden="true" focusable="false"><use href="#ic-' + esc(ev.icon || "mehndi") + '"/></svg></div>' +
      '<h4 class="event__name">' + esc(WI.L(ev.name)) + "</h4>" +
      '<p class="event__tag event__tag--w' + n + '"><span class="event__tagDot" aria-hidden="true"></span>' + esc(w ? WI.L(w.label) : "") + "</p>" +
      '<svg class="orn-line" aria-hidden="true" focusable="false"><use href="#o-divider"/></svg>' +
      (rows ? '<ul class="event__meta">' + rows + "</ul>" : "") + map + "</article>";
  }

  function renderTimeline() {
    var box = $("timeline");
    if (!box) return;
    var days = [], byDate = {};
    events().forEach(function (ev) {
      if (!byDate[ev.date]) { byDate[ev.date] = { date: ev.date, list: [] }; days.push(byDate[ev.date]); }
      byDate[ev.date].list.push(ev);
    });
    box.innerHTML = days.map(function (d) {
      return '<section class="day" data-date="' + esc(d.date) + '" data-count="' + d.list.length + '">' +
        '<header class="day__head reveal"><span class="day__node" aria-hidden="true"><svg class="day__flower"><use href="#o-flower"/></svg></span>' +
        '<h3 class="day__weekday">' + esc(WI.weekday(d.date)) + '</h3>' +
        '<p class="day__date"><time datetime="' + esc(d.date) + '">' + esc(WI.fmtDate(d.date)) + "</time></p></header>" +
        '<div class="day__events">' + d.list.map(eventCard).join("") + "</div></section>";
    }).join("");
    decorateCards(box);
    revealNow(box);
    var pending = CFG.showPendingNote !== false && events().some(function (e) { return !WI.L(e.time) || (showLoc(e) && !WI.L(e.venue)); });
    var note = $("eventsNote");
    if (note) note.hidden = !pending;
  }

  function personBlock(p, role, rel) {
    var par = parentsOf(p.parents);
    return '<div class="person"><p class="person__role">' + esc(WI.t(role)) + '</p><h4 class="person__name">' + esc(WI.L(p.name)) + "</h4>" +
      (par ? '<p class="person__rel">' + esc(WI.t(rel)) + '</p><p class="person__parents">' + esc(par) + "</p>" : "") + "</div>";
  }

  function renderWeddings() {
    var grid = $("weddingsGrid");
    if (!grid) return;
    grid.innerHTML = weddings().map(function (w, i) {
      return '<article class="card card--orn wedding wedding--w' + (i + 1) + ' reveal" data-wedding="' + esc(w.id) + '">' +
        '<p class="wedding__tag">' + esc(WI.t(i === 0 ? "wed.first" : "wed.second")) + "</p>" +
        personBlock(w.groom, "fam.groom", "fam.sonOf") +
        '<svg class="wedding__rings" aria-hidden="true" focusable="false"><use href="#o-rings"/></svg>' +
        personBlock(w.bride, "fam.bride", "fam.daughterOf") + "</article>";
    }).join("");
    decorateCards(grid);
    revealNow(grid);
  }

  function renderFamilies() {
    var grid = $("familiesGrid");
    if (!grid) return;
    var keys = [], kids = {};
    weddings().forEach(function (w) {
      ["groom", "bride"].forEach(function (side) {
        var k = w[side].parents;
        if (!k || !CFG.families || !CFG.families[k]) return;
        if (!kids[k]) { kids[k] = []; keys.push(k); }
        kids[k].push(WI.L(w[side].name));
      });
    });
    var sep = lang() === "ur" ? " اور " : " & ";
    var html = "";
    keys.forEach(function (k, i) {
      if (i > 0) html += '<svg class="families__rings" aria-hidden="true" focusable="false"><use href="#o-flower"/></svg>';
      html += '<article class="card card--orn family reveal" data-family="' + esc(k) + '">' +
        '<p class="family__role">' + esc(WI.t("fam.hosts")) + "</p>" +
        '<h3 class="family__name">' + esc(parentsOf(k)) + "</h3>" +
        '<svg class="orn-line" aria-hidden="true" focusable="false"><use href="#o-divider"/></svg>' +
        '<p class="family__rel">' + esc(WI.t("fam.parentsOf")) + '</p><p class="family__parents">' + esc(kids[k].join(sep)) + "</p></article>";
    });
    grid.innerHTML = html;
    grid.setAttribute("data-count", String(keys.length));
    decorateCards(grid);
    revealNow(grid);
  }

  function coupleHtml(w, cls) {
    return '<span class="couple ' + cls + '" data-wedding="' + esc(w.id) + '"><span class="names__name">' + esc(gname(w)) + "</span>" +
      '<svg class="names__rings" aria-hidden="true" focusable="false"><use href="#o-rings"/></svg>' +
      '<span class="names__name">' + esc(bname(w)) + "</span></span>";
  }

  function renderNames() {
    var ws = weddings(), first = ws[0], i;
    // hero: first couple large, further couples smaller, separated by an ornament
    var hero = "";
    ws.forEach(function (w, n) {
      if (n > 0) hero += '<svg class="names__sep" aria-hidden="true" focusable="false"><use href="#o-divider"/></svg>';
      hero += coupleHtml(w, n === 0 ? "couple--primary" : "couple--secondary");
    });
    var h = $("heroTitle"); if (h) h.innerHTML = hero;
    // closing
    var close = ""; ws.forEach(function (w, n) { close += '<span class="closing__couple"><span>' + esc(gname(w)) + '</span><svg class="closing__rings" aria-hidden="true" focusable="false"><use href="#o-rings"/></svg><span>' + esc(bname(w)) + "</span></span>"; });
    var cn = $("closeNames"); if (cn) cn.innerHTML = close;
    setText("footerNames", ws.map(coupleText).join("  ·  "));
    var a = firstChar(gname(first)), c = firstChar(bname(first));
    setText("introMonoA", a); setText("introMonoB", c);
    setText("brandA", a); setText("brandB", c);
    setText("introNames", firstWord(gname(first)) + (lang() === "ur" ? " اور " : " & ") + firstWord(bname(first)));
    setText("heroWelcome", WI.L(CFG.messages.welcome));
    setText("closeMsg", WI.L(CFG.messages.closing));
    var evs = events();
    var dates = evs.map(function (e) { return e.date; });
    setText("heroDates", WI.fmtRange(dates));
    var seen = {}, cities = [];
    evs.forEach(function (e) { var c = showLoc(e) ? WI.L(e.city) : ""; if (c && !seen[c]) { seen[c] = 1; cities.push(c); } });
    setText("heroCities", cities.join(" · "));
    var cityEl = $("heroCities"); if (cityEl) cityEl.hidden = !cities.length;
    // meta tags
    var title = ws.map(coupleLabel).join(" · ") + " — " + WI.t("wa.heading");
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
  // Never includes a location for events with showLocation !== true.
  function shareText() {
    var ws = weddings(), nl = "\n";
    var lines = ["*" + WI.t("wa.heading") + "*"];
    ws.forEach(function (w) { lines.push(coupleLabel(w)); });
    lines.push("");
    events().forEach(function (e) {
      var w = weddingById(e.wedding), loc = locText(e);
      lines.push("• " + WI.L(e.name) + " (" + (w ? WI.L(w.label) : "") + ") — " + WI.fmtDate(e.date, true) + (loc ? " — " + loc : ""));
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
  function renderAll() { renderNames(); renderWeddings(); renderFamilies(); renderTimeline(); renderShare(); }

  function boot() {
    if (!CFG || !Array.isArray(CFG.weddings) || !CFG.weddings.length) { console.error("config.js is missing or invalid."); return; }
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
