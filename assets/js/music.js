/* ============================================================================
   music.js — optional background music (starts only after a user gesture)
   If CONFIG.music.src is empty or the file fails to load, the player hides
   itself and the rest of the website is unaffected.
   ========================================================================== */
(function () {
  "use strict";
  var WI = (window.WI = window.WI || {});
  var CFG = (window.WEDDING_CONFIG || {}).music || {};
  var audio = null, ui = null, state = "idle"; // idle | playing | paused | unavailable
  var enabled = false;

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = "none";
    audio.loop = true;
    var v = Number(CFG.volume);
    audio.volume = isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.6;
    audio.addEventListener("error", function () { setState("unavailable"); });
    audio.addEventListener("playing", function () { setState("playing"); });
    audio.addEventListener("pause", function () { if (state !== "unavailable") setState("paused"); });
    audio.src = CFG.src; // assigned lazily: nothing is downloaded before the first tap
    return audio;
  }

  function setState(s) {
    state = s;
    render();
  }

  function render() {
    if (!ui) return;
    var muted = !!(audio && audio.muted);
    ui.root.setAttribute("data-state", state);
    ui.root.classList.toggle("is-playing", state === "playing" && !muted);
    ui.playBtn.disabled = state === "unavailable";
    ui.muteBtn.disabled = state === "unavailable";
    var playing = state === "playing";
    ui.playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    ui.playBtn.setAttribute("aria-label", WI.t(playing ? "music.pause" : "music.play"));
    ui.playIcon.setAttribute("href", playing ? "#i-pause" : "#i-play");
    ui.muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    ui.muteBtn.setAttribute("aria-label", WI.t(muted ? "music.unmute" : "music.mute"));
    ui.muteIcon.setAttribute("href", muted ? "#i-mute" : "#i-volume");
    var key = state === "unavailable" ? "music.unavailable"
            : state === "playing" ? (muted ? "music.muted" : "music.playing")
            : "music.paused";
    ui.status.textContent = WI.t(key);
  }

  function play() {
    var a = ensureAudio();
    var p;
    try { p = a.play(); } catch (e) { setState("unavailable"); return; }
    if (p && p.catch) {
      p.catch(function (err) {
        // NotAllowedError => browser wants another gesture; anything else => file problem.
        if (err && err.name === "NotAllowedError") setState("paused");
        else if (!err || err.name !== "AbortError") setState("unavailable");
      });
    }
  }
  function pause() { if (audio) audio.pause(); }

  WI.music = {
    init: function () {
      var root = document.getElementById("musicPlayer");
      if (!root) return;
      if (!CFG.src || typeof CFG.src !== "string") { root.hidden = true; return; } // no music supplied
      enabled = true;
      ui = {
        root: root,
        playBtn: document.getElementById("musicToggle"),
        muteBtn: document.getElementById("musicMute"),
        playIcon: document.querySelector("#musicToggle use"),
        muteIcon: document.querySelector("#musicMute use"),
        status: document.getElementById("musicStatus")
      };
      root.hidden = false;
      state = "paused";
      ui.playBtn.addEventListener("click", function () { state === "playing" ? pause() : play(); });
      ui.muteBtn.addEventListener("click", function () {
        var a = ensureAudio();
        a.muted = !a.muted;
        render();
      });
      document.addEventListener("wi:langchange", render);
      render();
    },
    // Called from a click handler (a real user gesture) when the invitation is opened.
    startFromGesture: function () {
      if (enabled && CFG.startOnOpen !== false && state !== "unavailable") play();
    }
  };
})();
