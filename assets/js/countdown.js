/* ============================================================================
   countdown.js — live countdown to CONFIG.countdown.target
   Phases: "before" (counting) -> "live" (celebrations running) -> "after"
   ========================================================================== */
(function () {
  "use strict";
  var WI = (window.WI = window.WI || {});
  var CFG = window.WEDDING_CONFIG || {};
  var timer = null, els = null, target = NaN, endsAt = NaN, lastPhase = "";

  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  function compute(now) {
    var diff = target - now;
    if (diff <= 0) diff = 0;
    var s = Math.floor(diff / 1000);
    return {
      d: Math.floor(s / 86400),
      h: Math.floor((s % 86400) / 3600),
      m: Math.floor((s % 3600) / 60),
      s: s % 60
    };
  }
  WI.countdownCompute = function (nowMs) { return compute(nowMs); }; // exposed for tests

  function phase(now) {
    if (now < target) return "before";
    if (!isNaN(endsAt) && now >= endsAt) return "after";
    return "live";
  }

  function render() {
    if (!els) return;
    var now = Date.now();
    var ph = phase(now);
    if (ph === "before") {
      var c = compute(now);
      els.d.textContent = WI.num(c.d);
      els.h.textContent = WI.num(pad2(c.h));
      els.m.textContent = WI.num(pad2(c.m));
      els.s.textContent = WI.num(pad2(c.s));
    }
    if (ph !== lastPhase) {
      lastPhase = ph;
      els.grid.hidden = ph !== "before";
      els.sub.hidden = ph !== "before";
      els.msg.hidden = ph === "before";
      els.msg.textContent = ph === "live" ? WI.t("cd.live") : ph === "after" ? WI.t("cd.past") : "";
      els.section.setAttribute("data-phase", ph);
    }
    if (ph === "after") stop(); // nothing left to tick
  }

  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() {
    stop();
    render();
    if (lastPhase !== "after") timer = setInterval(render, 1000);
  }

  WI.countdown = {
    init: function () {
      var section = document.getElementById("countdown");
      if (!section) return;
      target = Date.parse((CFG.countdown || {}).target);
      endsAt = Date.parse((CFG.countdown || {}).endsAt);
      if (isNaN(target)) { section.hidden = true; return; } // invalid config: hide quietly
      els = {
        section: section,
        grid: document.getElementById("cdGrid"),
        sub: document.getElementById("cdSub"),
        msg: document.getElementById("cdMsg"),
        d: document.getElementById("cdDays"), h: document.getElementById("cdHours"),
        m: document.getElementById("cdMinutes"), s: document.getElementById("cdSeconds")
      };
      start();
      // Timers are throttled in background tabs: resync as soon as the tab is visible again.
      document.addEventListener("visibilitychange", function () {
        if (!document.hidden && lastPhase !== "after") start();
      });
      document.addEventListener("wi:langchange", function () { lastPhase = ""; render(); });
    }
  };
})();
