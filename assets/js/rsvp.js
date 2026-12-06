/* ============================================================================
   rsvp.js — RSVP form + live guest counter (both talk to Google Apps Script)
   + MacroDroid webhook: har successful RSVP save/update par mobile notification.
   Private data never reaches this page: the public "stats" call returns only
   four aggregate values.
   ========================================================================== */
(function () {
  "use strict";
  var WI = (window.WI = window.WI || {});
  var CFG = window.WEDDING_CONFIG || {};
  var RS = CFG.rsvp || {};
  var MAX_GUESTS = Number(RS.maxGuests) > 0 ? Math.floor(RS.maxGuests) : 10;
  var MAX_MSG = Number(RS.maxMessageLength) > 0 ? Math.floor(RS.maxMessageLength) : 500;
  var STORE_KEY = "wi_rsvp";
  var TIMEOUT_MS = 25000;

  /* ---------------------- MacroDroid notification config ------------------- */
  // Data "notifi=" ke baad automatically append hota hai.
  var MACRODROID_URL = "https://trigger.macrodroid.com/3151b5a2-d032-41e9-b753-f5be8ce90ebe/digiinvits?notifi=";
  var NOTIFY_TZ = "Asia/Karachi";   // notification me time is timezone me aayega
  var NOTIFY_MSG_MAX = 300;         // lamba message URL me kaat diya jata hai

  function $(id) { return document.getElementById(id); }
  function reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  }
  function store(op, val) {
    try {
      if (op === "get") return JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (op === "set") localStorage.setItem(STORE_KEY, JSON.stringify(val));
      if (op === "clear") localStorage.removeItem(STORE_KEY);
    } catch (e) { /* private mode etc. */ }
    return null;
  }
  function endpoint() {
    var u = (CFG.appsScriptUrl || "").trim();
    return /^https:\/\//i.test(u) ? u : "";
  }

  /* ------------------------- MacroDroid notifier -------------------------- */
  function nowText() {
    var d = new Date();
    try {
      return d.toLocaleString("en-GB", {
        timeZone: NOTIFY_TZ, day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true
      });
    } catch (e) { return d.toString(); }
  }

  // Fire-and-forget: kabhi bhi RSVP flow ko block ya fail nahi karta.
  function notifyOwner(info) {
    try {
      var msg = String(info.message || "").replace(/\s+/g, " ").trim();
      if (Array.from(msg).length > NOTIFY_MSG_MAX) msg = Array.from(msg).slice(0, NOTIFY_MSG_MAX).join("") + "...";
      var lines = [
        info.mode === "update" ? "RSVP UPDATED" : "NEW RSVP",
        "Name: " + info.name,
        "Status: " + (info.attendance === "accept" ? "Accepted" : "Declined"),
        "Guests: " + info.guests,
        "Message: " + (msg || "-"),
        "Time: " + nowText()
      ];
      var url = MACRODROID_URL + encodeURIComponent(lines.join("\n"));
      if (typeof fetch === "function") {
        // no-cors: MacroDroid CORS headers nahi bhejta, request phir bhi pahunch jati hai.
        fetch(url, { method: "GET", mode: "no-cors", keepalive: true, cache: "no-store" })
          .catch(function () { new Image().src = url; });
      } else {
        new Image().src = url;
      }
    } catch (e) { /* notification fail ho to bhi RSVP theek rehta hai */ }
  }

  /* ------------------------------ API layer ------------------------------ */
  function failure(code, extra) {
    var e = new Error(code); e.code = code; e.extra = extra || null; return e;
  }
  function withTimeout(url, opts) {
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT_MS);
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(url, opts).then(
      function (r) { clearTimeout(timer); return r; },
      function (err) {
        clearTimeout(timer);
        throw failure(err && err.name === "AbortError" ? "TIMEOUT" : "NETWORK");
      }
    );
  }
  function readJson(res) {
    if (!res.ok) throw failure("SERVER");
    return res.json().catch(function () { throw failure("SERVER"); });
  }

  WI.api = {
    configured: function () { return !!endpoint(); },
    // text/plain keeps this a "simple" CORS request (no preflight), which Apps Script requires.
    post: function (payload) {
      var url = endpoint();
      if (!url) return Promise.reject(failure("NOT_CONFIGURED"));
      return withTimeout(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        redirect: "follow"
      }).then(readJson).then(function (data) {
        if (!data || data.ok !== true) throw failure((data && data.code) || "UNKNOWN");
        return data;
      });
    },
    stats: function () {
      var url = endpoint();
      if (!url) return Promise.reject(failure("NOT_CONFIGURED"));
      var sep = url.indexOf("?") === -1 ? "?" : "&";
      return withTimeout(url + sep + "action=stats&_=" + Date.now(), { method: "GET", redirect: "follow" })
        .then(readJson).then(function (data) {
          var s = data && data.ok === true && data.stats;
          if (!s || !isFinite(s.confirmedGuests) || !isFinite(s.totalResponses) || !isFinite(s.declined)) {
            throw failure("SERVER");
          }
          return s;
        });
    }
  };

  /* ------------------------------- RSVP form ------------------------------ */
  var F = {}; // element cache
  var state = { saved: null, submitting: false, pendingKey: null, lastGuests: 1 };

  function normName(s) { return String(s || "").replace(/\s+/g, " ").trim(); }

  function readValues() {
    var att = F.form.querySelector('input[name="attendance"]:checked');
    return {
      name: normName(F.name.value),
      attendance: att ? att.value : "",
      guestsRaw: String(F.guests.value).trim(),
      message: F.message.value.replace(/\r\n/g, "\n").trim()
    };
  }

  function validate(v) {
    var errs = {};
    if (!v.name) errs.name = "NAME_REQUIRED";
    else if (Array.from(v.name).length < 2) errs.name = "NAME_SHORT";
    else if (Array.from(v.name).length > 80) errs.name = "NAME_LONG";
    if (v.attendance !== "accept" && v.attendance !== "decline") errs.attendance = "ATTENDANCE_REQUIRED";
    if (v.attendance === "accept") {
      var g = Number(v.guestsRaw);
      if (v.guestsRaw === "" || !/^\d+$/.test(v.guestsRaw) || g < 1 || g > MAX_GUESTS) errs.guests = "GUESTS_INVALID";
    }
    if (Array.from(v.message).length > MAX_MSG) errs.message = "MESSAGE_LONG";
    return Object.keys(errs).length ? errs : null;
  }

  var ERR_FIELD = { name: "nameErr", attendance: "attErr", guests: "guestsErr", message: "msgErr" };
  var ERR_INPUT = { name: "name", attendance: "attAccept", guests: "guests", message: "message" };

  function showFieldErrors(errs) {
    Object.keys(ERR_FIELD).forEach(function (k) {
      var el = $(ERR_FIELD[k]), input = F[ERR_INPUT[k]];
      var code = errs && errs[k];
      el.textContent = code ? WI.t("err." + code, { max: k === "guests" ? MAX_GUESTS : MAX_MSG }) : "";
      el.dataset.code = code || "";
      if (input) { code ? input.setAttribute("aria-invalid", "true") : input.removeAttribute("aria-invalid"); }
    });
  }

  // Messages are stored as keys so they re-translate when the language changes.
  function setStatus(kind, text, key, vars) {
    state.statusKey = key || null; state.statusVars = vars || null;
    F.status.className = "form-status" + (kind ? " is-" + kind : "");
    F.status.textContent = text || "";
    F.status.hidden = !text;
  }

  function setBusy(busy) {
    F.submit.disabled = busy;
    F.submit.setAttribute("aria-busy", busy ? "true" : "false");
    F.spinner.hidden = !busy;
    F.form.classList.toggle("is-busy", busy);
    renderSubmitLabel(busy);
  }

  function renderSubmitLabel(busy) {
    F.submitLabel.textContent = busy ? WI.t("rsvp.sending") : WI.t(state.saved ? "rsvp.update" : "rsvp.submit");
  }

  function applyAttendance() {
    var att = F.form.querySelector('input[name="attendance"]:checked');
    var declined = att && att.value === "decline";
    if (declined) {
      var n = parseInt(F.guests.value, 10);
      if (n > 0) state.lastGuests = n;
      F.guests.value = "0";
    } else if (F.guests.value === "0" || F.guests.value === "") {
      F.guests.value = String(state.lastGuests || 1);
    }
    F.guests.disabled = !!declined;
    F.minus.disabled = !!declined;
    F.plus.disabled = !!declined;
    F.guestsField.classList.toggle("is-disabled", !!declined);
    F.guestsHint.textContent = WI.t(declined ? "rsvp.guestsDecline" : "rsvp.guestsHint");
  }

  function stepGuests(delta) {
    if (F.guests.disabled) return;
    var n = parseInt(F.guests.value, 10);
    if (!isFinite(n)) n = 1;
    n = Math.min(MAX_GUESTS, Math.max(1, n + delta));
    F.guests.value = String(n);
    state.lastGuests = n;
    if (F.guestsErr.dataset.code) showFieldErrors(validate(readValues()));
  }

  function fillForm(s) {
    F.name.value = s.name || "";
    var radio = F.form.querySelector('input[name="attendance"][value="' + (s.attendance === "decline" ? "decline" : "accept") + '"]');
    if (radio) radio.checked = true;
    state.lastGuests = s.guests > 0 ? s.guests : 1;
    F.guests.value = String(s.attendance === "decline" ? 0 : state.lastGuests);
    F.message.value = s.message || "";
    updateCounter();
    applyAttendance();
  }

  function resetForm() {
    F.form.reset();
    state.lastGuests = 1;
    F.guests.value = "1";
    F.guests.disabled = false; F.minus.disabled = false; F.plus.disabled = false;
    F.guestsField.classList.remove("is-disabled");
    F.guestsHint.textContent = WI.t("rsvp.guestsHint");
    updateCounter();
    showFieldErrors(null);
    setStatus("", "");
  }

  function updateCounter() {
    var len = Array.from(F.message.value).length;
    F.msgCount.textContent = WI.num(len) + " / " + WI.num(MAX_MSG);
    F.msgCount.classList.toggle("is-over", len > MAX_MSG);
  }

  function renderNotice() {
    var key = null;
    if (!WI.api.configured()) key = "rsvp.notConfigured";
    else if (state.saved) key = "rsvp.existing";
    F.notice.hidden = !key;
    F.noticeText.textContent = key ? WI.t(key) : "";
    F.newGuest.hidden = !(state.saved && WI.api.configured());
  }

  function showSuccess(kind, name) {
    var key = kind === "update" ? "rsvp.okUpdate" : (state.saved && state.saved.attendance === "decline" ? "rsvp.okDecline" : "rsvp.okNew");
    state.successKey = key; state.successName = name;
    F.successText.textContent = WI.t(key, { name: name });
    F.form.hidden = true;
    F.success.hidden = false;
    F.successText.focus();
  }

  function onSubmit(e) {
    e.preventDefault();
    if (state.submitting) return; // guards double-clicks / double Enter
    setStatus("", "");
    var v = readValues();
    var errs = validate(v);
    showFieldErrors(errs);
    if (errs) {
      setStatus("error", WI.t("err.FIX_FIELDS"), "err.FIX_FIELDS");
      var first = Object.keys(errs)[0];
      var target = first === "attendance" ? F.attAccept : F[ERR_INPUT[first]];
      if (target && target.focus) target.focus();
      return;
    }
    if (!WI.api.configured()) { setStatus("error", WI.t("err.NOT_CONFIGURED"), "err.NOT_CONFIGURED"); return; }

    var mode = state.saved ? "update" : "submit";
    var guests = v.attendance === "accept" ? parseInt(v.guestsRaw, 10) : 0;
    // One key per logical submission: if the reply gets lost and the guest retries,
    // the server recognises the key and does not create a second row.
    if (!state.pendingKey) state.pendingKey = uuid();
    var payload = {
      action: mode,
      submissionKey: state.pendingKey,
      name: v.name, attendance: v.attendance, guests: guests, message: v.message,
      website: F.honey.value // honeypot: humans leave it empty
    };
    if (mode === "update") { payload.responseId = state.saved.id; payload.token = state.saved.token; }

    state.submitting = true; setBusy(true);
    WI.api.post(payload).then(function (data) {
      state.pendingKey = null;
      var rec = {
        id: data.responseId || (state.saved && state.saved.id),
        token: data.token || (state.saved && state.saved.token),
        name: v.name, attendance: v.attendance, guests: guests, message: v.message
      };
      if (rec.id && rec.token) { state.saved = rec; store("set", rec); }
      else { state.saved = null; }
      // Data server par save ho chuka hai -> MacroDroid notification bhejo.
      notifyOwner({ mode: mode, name: v.name, attendance: v.attendance, guests: guests, message: v.message });
      showSuccess(mode, v.name);
      renderNotice();
      WI.stats && WI.stats.refresh();
    }).catch(function (err) {
      var code = (err && err.code) || "UNKNOWN";
      if (code === "NAME_EXISTS") showFieldErrors({ name: "NAME_EXISTS" });
      if (code === "NOT_FOUND") { state.saved = null; state.pendingKey = null; store("clear"); renderNotice(); }
      if (code === "NAME_EXISTS" || code === "NOT_FOUND" || code === "FORBIDDEN" || code === "CLOSED") state.pendingKey = null;
      setStatus("error", WI.t("err." + code, { max: MAX_GUESTS }), "err." + code, { max: MAX_GUESTS });
    }).then(function () {
      state.submitting = false; setBusy(false);
    });
  }

  function initForm() {
    F.form = $("rsvpForm");
    if (!F.form) return;
    ["name", "guests", "message", "status", "notice", "noticeText", "newGuest", "success", "successText",
     "submit", "submitLabel", "spinner", "minus", "plus", "guestsHint", "guestsField", "guestsErr", "msgCount",
     "honey", "attAccept", "editAgain"].forEach(function (k) {
      var map = { name: "rsvpName", guests: "rsvpGuests", message: "rsvpMessage", status: "rsvpStatus",
        notice: "rsvpNotice", noticeText: "rsvpNoticeText", newGuest: "rsvpNewGuest", success: "rsvpSuccess",
        successText: "rsvpSuccessText", submit: "rsvpSubmit", submitLabel: "rsvpSubmitLabel", spinner: "rsvpSpinner",
        minus: "guestsMinus", plus: "guestsPlus", guestsHint: "guestsHint", guestsField: "guestsField",
        guestsErr: "guestsErr", msgCount: "msgCount", honey: "rsvpWebsite", attAccept: "attAccept", editAgain: "rsvpEditAgain" };
      F[k] = $(map[k]);
    });
    F.message.setAttribute("maxlength", String(MAX_MSG + 50)); // soft limit: validation explains the rest
    F.guests.setAttribute("max", String(MAX_GUESTS));

    state.saved = store("get");
    if (state.saved && !(state.saved.id && state.saved.token)) state.saved = null;
    if (state.saved) fillForm(state.saved); else resetForm();
    renderNotice();
    renderSubmitLabel(false);

    F.form.addEventListener("submit", onSubmit);
    F.form.addEventListener("change", function (e) {
      if (e.target.name === "attendance") { applyAttendance(); clearFieldError("attendance"); }
    });
    F.minus.addEventListener("click", function () { stepGuests(-1); });
    F.plus.addEventListener("click", function () { stepGuests(+1); });
    F.guests.addEventListener("input", function () {
      var n = parseInt(F.guests.value, 10); if (n > 0) state.lastGuests = n;
    });
    F.message.addEventListener("input", function () { updateCounter(); if ($("msgErr").dataset.code) clearFieldError("message"); });
    F.name.addEventListener("input", function () { if ($("nameErr").dataset.code) clearFieldError("name"); });
    F.newGuest.addEventListener("click", function () {
      state.saved = null; state.pendingKey = null; store("clear");
      resetForm(); renderNotice(); renderSubmitLabel(false); F.name.focus();
    });
    F.editAgain.addEventListener("click", function () {
      F.success.hidden = true; F.form.hidden = false; F.name.focus();
    });
    document.addEventListener("wi:langchange", function () {
      renderNotice(); renderSubmitLabel(state.submitting); updateCounter();
      F.guestsHint.textContent = WI.t(F.guests.disabled ? "rsvp.guestsDecline" : "rsvp.guestsHint");
      var errs = {};
      Object.keys(ERR_FIELD).forEach(function (k) { var c = $(ERR_FIELD[k]).dataset.code; if (c) errs[k] = c; });
      showFieldErrors(Object.keys(errs).length ? errs : null);
      if (!F.success.hidden && state.successKey) F.successText.textContent = WI.t(state.successKey, { name: state.successName });
      if (state.statusKey) F.status.textContent = WI.t(state.statusKey, state.statusVars || undefined);
      F.status.hidden = !F.status.textContent;
    });
  }

  function clearFieldError(k) {
    var el = $(ERR_FIELD[k]); el.textContent = ""; el.dataset.code = "";
    var input = F[ERR_INPUT[k]]; if (input) input.removeAttribute("aria-invalid");
  }

  /* ----------------------------- Guest counter ---------------------------- */
  var S = {}, statsTimer = null, statsBusy = false, lastStats = null;

  function setStatsView(view, msgKey) {
    S.section.setAttribute("data-state", view);
    S.msg.hidden = !msgKey;
    S.msg.textContent = msgKey ? WI.t(msgKey) : "";
    S.msg.setAttribute("data-key", msgKey || "");
  }

  function tween(el, to) {
    var from = Number(el.getAttribute("data-val"));
    el.setAttribute("data-val", String(to));
    if (reducedMotion() || !isFinite(from) || from === to) { el.textContent = WI.num(to); return; }
    var t0 = performance.now(), dur = 700;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur);
      var cur = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      el.textContent = WI.num(cur);
      if (p < 1) requestAnimationFrame(step); else el.textContent = WI.num(to);
    })(t0);
  }

  function renderStats(s) {
    lastStats = s;
    tween(S.confirmed, s.confirmedGuests);
    tween(S.responses, s.totalResponses);
    tween(S.declined, s.declined);
    var d = s.lastUpdated ? new Date(s.lastUpdated) : null;
    S.updated.textContent = d && !isNaN(d) ? WI.fmtDateTime(d) : "—";
    S.updated.setAttribute("datetime", d && !isNaN(d) ? d.toISOString() : "");
    setStatsView("ready", s.totalResponses === 0 ? "guests.none" : "");
  }

  function clearValues() {
    [S.confirmed, S.responses, S.declined].forEach(function (el) { el.textContent = "—"; el.removeAttribute("data-val"); });
    S.updated.textContent = "—"; S.updated.setAttribute("datetime", "");
  }

  function refreshStats() {
    if (statsBusy) return;
    if (!WI.api.configured()) { clearValues(); setStatsView("unconfigured", "guests.notConfigured"); return; }
    statsBusy = true;
    S.refresh.classList.add("is-spinning");
    if (!lastStats) setStatsView("loading", "guests.loading");
    WI.api.stats().then(renderStats).catch(function () {
      lastStats = null; clearValues(); setStatsView("unavailable", "guests.unavailable");
    }).then(function () { statsBusy = false; S.refresh.classList.remove("is-spinning"); });
  }

  function initStats() {
    S.section = $("guests");
    if (!S.section) return;
    S.confirmed = $("stConfirmed"); S.responses = $("stResponses"); S.declined = $("stDeclined");
    S.updated = $("stUpdated"); S.msg = $("stMsg"); S.refresh = $("stRefresh");
    clearValues();
    S.refresh.addEventListener("click", refreshStats);
    document.addEventListener("wi:langchange", function () {
      var key = S.msg.getAttribute("data-key");
      if (key) S.msg.textContent = WI.t(key);
      if (lastStats) renderStats(lastStats);
    });
    var secs = Number(RS.statsRefreshSeconds);
    var every = (isFinite(secs) && secs >= 15 ? secs : 60) * 1000;
    refreshStats();
    if (WI.api.configured()) {
      statsTimer = setInterval(function () { if (!document.hidden) refreshStats(); }, every);
      document.addEventListener("visibilitychange", function () { if (!document.hidden) refreshStats(); });
    }
  }

  WI.stats = { refresh: refreshStats };
  WI.rsvp = { init: function () { initForm(); initStats(); } };
})();
