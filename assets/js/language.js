/* ============================================================================
   language.js — English / Urdu switching (no page reload, RTL aware)
   Provides: WI.t(key, vars), WI.L(obj), WI.num(n), WI.fmtDate(iso), WI.lang()
   ========================================================================== */
(function () {
  "use strict";
  var WI = (window.WI = window.WI || {});
  var CFG = window.WEDDING_CONFIG || {};

  var STR = {
    en: {
      "skip": "Skip to content",
      "nav.welcome": "Home", "nav.weddings": "Weddings", "nav.families": "Families", "nav.events": "Events",
      "nav.countdown": "Countdown", "nav.rsvp": "RSVP", "nav.menu": "Menu",
      "lang.label": "Language",
      "intro.title": "You Are Cordially Invited", "intro.open": "Open Invitation",
      "intro.skip": "Skip animation", "intro.sub": "Two weddings, one celebration", "intro.envelope": "A wedding invitation envelope",
      "hero.together": "Together with their families", "hero.scroll": "Scroll",
      "wed.title": "Two Weddings, One Celebration",
      "wed.sub": "Two beautiful unions, celebrated together by one loving family",
      "wed.first": "First Wedding", "wed.second": "Second Wedding",
      "fam.title": "With the Blessings of Our Parents",
      "fam.sub": "Hosted with love and gratitude by our families",
      "fam.hosts": "With the blessings of", "fam.parentsOf": "Parents of",
      "fam.groom": "The Groom", "fam.bride": "The Bride",
      "fam.sonOf": "Son of", "fam.daughterOf": "Daughter of",
      "ev.title": "Wedding Celebrations",
      "ev.sub": "Three days of joy, tradition and togetherness — in the order they unfold",
      "ev.pending": "Venue details and timings will be shared soon.", "ev.events": "Events",
      "ev.venue": "Venue", "ev.address": "Address", "ev.time": "Time", "ev.map": "View on map",
      "cd.title": "Counting Down", "cd.sub": "Until the celebrations begin",
      "cd.days": "Days", "cd.hours": "Hours", "cd.minutes": "Minutes", "cd.seconds": "Seconds",
      "cd.live": "The celebrations have begun!", "cd.past": "Thank you for celebrating with us.",
      "rsvp.title": "Kindly Respond",
      "rsvp.sub": "One reply covers both weddings. Please let us know if you can join us.",
      "rsvp.name": "Full Name", "rsvp.namePh": "Your full name",
      "rsvp.attend": "Will you be attending?",
      "rsvp.accept": "Joyfully Accept", "rsvp.decline": "Regretfully Decline",
      "rsvp.guests": "Number of Guests", "rsvp.guestsHint": "Including yourself",
      "rsvp.guestsDecline": "Not needed when declining",
      "rsvp.guestsMinus": "Decrease guests", "rsvp.guestsPlus": "Increase guests",
      "rsvp.message": "Personal Message (optional)", "rsvp.messagePh": "Share your wishes with the couple…",
      "rsvp.submit": "Send RSVP", "rsvp.update": "Update My RSVP", "rsvp.sending": "Sending…",
      "rsvp.required": "required",
      "rsvp.okNew": "Thank you, {name}! Your RSVP has been received. We look forward to celebrating with you.",
      "rsvp.okDecline": "Thank you, {name}. We are sorry you cannot join us, and are grateful you let us know.",
      "rsvp.okUpdate": "Your RSVP has been updated, {name}. Thank you!",
      "rsvp.existing": "You have already responded from this device. You can update your reply below.",
      "rsvp.newGuest": "Respond for another guest",
      "rsvp.notConfigured": "Online RSVP is not available yet. Please check back soon.",
      "err.NAME_REQUIRED": "Please enter your name.",
      "err.NAME_SHORT": "Your name should have at least 2 characters.",
      "err.NAME_LONG": "Your name can have at most 80 characters.",
      "err.ATTENDANCE_REQUIRED": "Please tell us whether you will attend.",
      "err.GUESTS_INVALID": "Number of guests must be a whole number from 1 to {max}.",
      "err.MESSAGE_LONG": "Your message can have at most {max} characters.",
      "err.FIX_FIELDS": "Please correct the highlighted fields.",
      "err.NOT_CONFIGURED": "Online RSVP is not available yet. Please check back soon.",
      "err.NETWORK": "We could not reach the server. Please check your internet connection and try again.",
      "err.TIMEOUT": "The server took too long to respond. Please try again.",
      "err.SERVER": "Something went wrong on our side. Please try again in a few minutes.",
      "err.NAME_EXISTS": "An RSVP under this name already exists. If you sent it from this device, update it instead; otherwise add your family name to tell it apart.",
      "err.FORBIDDEN": "You are not allowed to change this RSVP.",
      "err.NOT_FOUND": "We could not find your earlier RSVP. Please send a new one.",
      "err.RATE_LIMIT": "Too many requests right now. Please wait a minute and try again.",
      "err.CLOSED": "RSVPs are no longer being accepted.",
      "err.UNKNOWN": "Something went wrong. Please try again.",
      "guests.title": "Live Guest Count", "guests.sub": "Real totals from the RSVPs received so far",
      "guests.confirmed": "Confirmed Guests", "guests.responses": "Total Responses",
      "guests.declined": "Declined", "guests.updated": "Last updated",
      "guests.none": "No responses yet", "guests.loading": "Loading…",
      "guests.unavailable": "The guest count is temporarily unavailable.",
      "guests.notConfigured": "The guest count will appear once online RSVP is connected.",
      "guests.refresh": "Refresh guest count",
      "music.label": "Background music", "music.play": "Play music", "music.pause": "Pause music",
      "music.mute": "Mute", "music.unmute": "Unmute", "music.playing": "Now playing",
      "music.paused": "Music paused", "music.muted": "Muted", "music.unavailable": "Music unavailable",
      "close.title": "With Love & Gratitude", "close.lead": "Share this invitation with family and friends",
      "close.share": "Share on WhatsApp", "close.with": "With love",
      "wa.heading": "Wedding Invitation",
      "footer.note": "Made with love"
    },
    ur: {
      "skip": "مرکزی مواد پر جائیں",
      "nav.welcome": "ابتدا", "nav.weddings": "شادیاں", "nav.families": "خاندان", "nav.events": "تقریبات",
      "nav.countdown": "الٹی گنتی", "nav.rsvp": "جوابِ دعوت", "nav.menu": "مینو",
      "lang.label": "زبان",
      "intro.title": "آپ کو دلی دعوت دی جاتی ہے", "intro.open": "دعوت نامہ کھولیں",
      "intro.skip": "اینیمیشن چھوڑیں", "intro.sub": "دو شادیاں، ایک خوشی", "intro.envelope": "شادی کے دعوت نامے کا لفافہ",
      "hero.together": "اپنے اہلِ خانہ کے ہمراہ", "hero.scroll": "نیچے جائیں",
      "wed.title": "دو شادیاں، ایک خوشی",
      "wed.sub": "ایک محبت بھرے خاندان کی طرف سے دو خوبصورت رشتوں کا مشترکہ جشن",
      "wed.first": "پہلی شادی", "wed.second": "دوسری شادی",
      "fam.title": "والدین کی دعاؤں کے سائے میں",
      "fam.sub": "محبت اور شکرگزاری کے ساتھ ہمارے خاندانوں کی جانب سے",
      "fam.hosts": "جن کی دعاؤں کے ساتھ", "fam.parentsOf": "والدین",
      "fam.groom": "دولہا", "fam.bride": "دلہن",
      "fam.sonOf": "فرزندِ", "fam.daughterOf": "دخترِ",
      "ev.title": "شادی کی تقریبات",
      "ev.sub": "خوشیوں، روایات اور اپنوں کے ساتھ تین یادگار دن — ترتیب وار",
      "ev.pending": "مقام اور اوقات کی تفصیل جلد آپ تک پہنچا دی جائے گی۔", "ev.events": "تقریبات",
      "ev.venue": "مقام", "ev.address": "پتہ", "ev.time": "وقت", "ev.map": "نقشے پر دیکھیں",
      "cd.title": "معکوس شمار", "cd.sub": "تقریبات کے آغاز میں باقی وقت",
      "cd.days": "دن", "cd.hours": "گھنٹے", "cd.minutes": "منٹ", "cd.seconds": "سیکنڈ",
      "cd.live": "تقریبات کا آغاز ہو چکا ہے!", "cd.past": "ہماری خوشیوں میں شریک ہونے کا شکریہ۔",
      "rsvp.title": "براہِ کرم جواب دیں",
      "rsvp.sub": "ایک ہی جواب دونوں شادیوں کے لیے کافی ہے۔ براہِ کرم اپنی آمد کی اطلاع دیجیے۔",
      "rsvp.name": "پورا نام", "rsvp.namePh": "اپنا پورا نام لکھیں",
      "rsvp.attend": "کیا آپ تشریف لائیں گے؟",
      "rsvp.accept": "خوشی سے قبول ہے", "rsvp.decline": "معذرت، شرکت ممکن نہیں",
      "rsvp.guests": "مہمانوں کی تعداد", "rsvp.guestsHint": "اپنے آپ سمیت",
      "rsvp.guestsDecline": "معذرت کی صورت میں ضروری نہیں",
      "rsvp.guestsMinus": "تعداد کم کریں", "rsvp.guestsPlus": "تعداد بڑھائیں",
      "rsvp.message": "ذاتی پیغام (اختیاری)", "rsvp.messagePh": "جوڑے کے لیے اپنی نیک خواہشات لکھیں…",
      "rsvp.submit": "جواب بھیجیں", "rsvp.update": "میرا جواب اپ ڈیٹ کریں", "rsvp.sending": "بھیجا جا رہا ہے…",
      "rsvp.required": "لازمی",
      "rsvp.okNew": "شکریہ، {name}! آپ کا جواب موصول ہو گیا ہے۔ ہم آپ کے ساتھ خوشیاں منانے کے منتظر ہیں۔",
      "rsvp.okDecline": "شکریہ، {name}۔ آپ شریک نہیں ہو سکیں گے، اس کا ہمیں افسوس ہے؛ اطلاع دینے کا بے حد شکریہ۔",
      "rsvp.okUpdate": "{name}، آپ کا جواب اپ ڈیٹ ہو گیا ہے۔ شکریہ!",
      "rsvp.existing": "آپ اس ڈیوائس سے پہلے جواب دے چکے ہیں۔ آپ نیچے اپنا جواب تبدیل کر سکتے ہیں۔",
      "rsvp.newGuest": "کسی اور مہمان کی طرف سے جواب دیں",
      "rsvp.notConfigured": "آن لائن جواب کی سہولت ابھی دستیاب نہیں۔ براہِ کرم کچھ دیر بعد دوبارہ دیکھیں۔",
      "err.NAME_REQUIRED": "براہِ کرم اپنا نام لکھیں۔",
      "err.NAME_SHORT": "نام کم از کم دو حروف کا ہونا چاہیے۔",
      "err.NAME_LONG": "نام 80 حروف سے زیادہ نہیں ہونا چاہیے۔",
      "err.ATTENDANCE_REQUIRED": "براہِ کرم بتائیں کہ آپ شرکت کریں گے یا نہیں۔",
      "err.GUESTS_INVALID": "مہمانوں کی تعداد 1 سے {max} کے درمیان کوئی پورا عدد ہونی چاہیے۔",
      "err.MESSAGE_LONG": "پیغام {max} حروف سے زیادہ نہیں ہونا چاہیے۔",
      "err.FIX_FIELDS": "براہِ کرم نمایاں خانوں کو درست کریں۔",
      "err.NOT_CONFIGURED": "آن لائن جواب کی سہولت ابھی دستیاب نہیں۔ براہِ کرم کچھ دیر بعد دوبارہ دیکھیں۔",
      "err.NETWORK": "سرور سے رابطہ نہیں ہو سکا۔ براہِ کرم انٹرنیٹ چیک کریں اور دوبارہ کوشش کریں۔",
      "err.TIMEOUT": "سرور نے جواب دینے میں بہت دیر لگائی۔ براہِ کرم دوبارہ کوشش کریں۔",
      "err.SERVER": "ہماری طرف سے کوئی خرابی ہوئی۔ براہِ کرم کچھ دیر بعد دوبارہ کوشش کریں۔",
      "err.NAME_EXISTS": "اس نام سے جواب پہلے ہی موجود ہے۔ اگر آپ نے اسی ڈیوائس سے بھیجا تھا تو اسے اپ ڈیٹ کریں، ورنہ فرق ظاہر کرنے کے لیے خاندانی نام شامل کریں۔",
      "err.FORBIDDEN": "اس جواب میں تبدیلی کی اجازت نہیں۔",
      "err.NOT_FOUND": "آپ کا پہلا جواب نہیں ملا۔ براہِ کرم نیا جواب بھیجیں۔",
      "err.RATE_LIMIT": "اس وقت بہت زیادہ درخواستیں ہیں۔ براہِ کرم ایک منٹ بعد کوشش کریں۔",
      "err.CLOSED": "اب جوابات قبول نہیں کیے جا رہے۔",
      "err.UNKNOWN": "کچھ غلط ہو گیا۔ براہِ کرم دوبارہ کوشش کریں۔",
      "guests.title": "مہمانوں کی براہِ راست تعداد", "guests.sub": "اب تک موصول ہونے والے جوابات کے اصل اعداد",
      "guests.confirmed": "تصدیق شدہ مہمان", "guests.responses": "کل جوابات",
      "guests.declined": "معذرت کرنے والے", "guests.updated": "آخری اپ ڈیٹ",
      "guests.none": "ابھی کوئی جواب موصول نہیں ہوا", "guests.loading": "لوڈ ہو رہا ہے…",
      "guests.unavailable": "مہمانوں کی تعداد فی الحال دستیاب نہیں۔",
      "guests.notConfigured": "آن لائن جواب منسلک ہونے کے بعد تعداد یہاں نظر آئے گی۔",
      "guests.refresh": "تعداد تازہ کریں",
      "music.label": "پس منظر موسیقی", "music.play": "موسیقی چلائیں", "music.pause": "موسیقی روکیں",
      "music.mute": "آواز بند کریں", "music.unmute": "آواز چالو کریں", "music.playing": "موسیقی چل رہی ہے",
      "music.paused": "موسیقی رکی ہوئی ہے", "music.muted": "آواز بند ہے", "music.unavailable": "موسیقی دستیاب نہیں",
      "close.title": "محبت اور شکرگزاری کے ساتھ", "close.lead": "یہ دعوت نامہ اپنے عزیز و اقارب اور دوستوں کے ساتھ شیئر کریں",
      "close.share": "واٹس ایپ پر شیئر کریں", "close.with": "محبت کے ساتھ",
      "wa.heading": "شادی کا دعوت نامہ",
      "footer.note": "محبت کے ساتھ تیار کردہ"
    }
  };

  var MONTHS = {
    en: ["January","February","March","April","May","June","July","August","September","October","November","December"],
    ur: ["جنوری","فروری","مارچ","اپریل","مئی","جون","جولائی","اگست","ستمبر","اکتوبر","نومبر","دسمبر"]
  };
  var DAYS = {
    en: ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
    ur: ["اتوار","پیر","منگل","بدھ","جمعرات","جمعہ","ہفتہ"]
  };
  var URDU_DIGITS = ["۰","۱","۲","۳","۴","۵","۶","۷","۸","۹"];

  var lang = "en";
  var SUPPORTED = { en: true, ur: true };

  function safeSession(op, key, val) {
    try {
      if (op === "get") return window.sessionStorage.getItem(key);
      window.sessionStorage.setItem(key, val);
    } catch (e) { /* storage unavailable: fall back silently */ }
    return null;
  }

  WI.lang = function () { return lang; };
  WI.dir = function () { return lang === "ur" ? "rtl" : "ltr"; };

  WI.t = function (key, vars) {
    var s = (STR[lang] && STR[lang][key]) || STR.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split("{" + k + "}").join(vars[k]);
      });
    }
    return s;
  };

  // Pick the current-language text from {en, ur} (or return a plain string).
  WI.L = function (v) {
    if (v == null) return "";
    if (typeof v === "string") return v;
    return v[lang] || v.en || "";
  };

  WI.num = function (n) {
    var s = String(n);
    if (lang !== "ur") return s;
    return s.replace(/[0-9]/g, function (d) { return URDU_DIGITS[+d]; });
  };

  function parseISODate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return null;
    return { y: +m[1], m: +m[2] - 1, d: +m[3] };
  }

  WI.parseDate = parseISODate;
  WI.month = function (i) { return MONTHS[lang][i]; };

  // "Thursday, January 7, 2027"  |  "جمعرات، ۷ جنوری ۲۰۲۷"
  WI.fmtDate = function (iso, withWeekday) {
    var p = parseISODate(iso);
    if (!p) return "";
    var wd = new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay();
    var core = lang === "ur"
      ? WI.num(p.d) + " " + MONTHS.ur[p.m] + " " + WI.num(p.y)
      : MONTHS.en[p.m] + " " + p.d + ", " + p.y;
    return withWeekday ? DAYS[lang][wd] + (lang === "ur" ? "، " : ", ") + core : core;
  };

  WI.weekday = function (iso) {
    var p = parseISODate(iso);
    return p ? DAYS[lang][new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay()] : "";
  };

  // "January 7 – 9, 2027" for a list of ISO dates
  WI.fmtRange = function (isos) {
    var ps = isos.map(parseISODate).filter(Boolean);
    if (!ps.length) return "";
    ps.sort(function (a, b) { return Date.UTC(a.y, a.m, a.d) - Date.UTC(b.y, b.m, b.d); });
    var a = ps[0], b = ps[ps.length - 1];
    if (a.y === b.y && a.m === b.m) {
      if (a.d === b.d) return WI.fmtDate(isoOf(a));
      return lang === "ur"
        ? WI.num(a.d) + " تا " + WI.num(b.d) + " " + MONTHS.ur[a.m] + " " + WI.num(a.y)
        : MONTHS.en[a.m] + " " + a.d + " – " + b.d + ", " + a.y;
    }
    return WI.fmtDate(isoOf(a)) + (lang === "ur" ? " تا " : " – ") + WI.fmtDate(isoOf(b));
  };
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function isoOf(p) { return p.y + "-" + pad(p.m + 1) + "-" + pad(p.d); }

  WI.fmtDateTime = function (date) {
    try {
      return new Intl.DateTimeFormat(lang === "ur" ? "ur-PK" : "en-GB", {
        dateStyle: "medium", timeStyle: "short"
      }).format(date);
    } catch (e) {
      return date.toLocaleString();
    }
  };

  function applyStatic() {
    var i, nodes;
    nodes = document.querySelectorAll("[data-i18n]");
    for (i = 0; i < nodes.length; i++) nodes[i].textContent = WI.t(nodes[i].getAttribute("data-i18n"));
    // data-i18n-attr="placeholder:rsvp.namePh;aria-label:rsvp.name"
    nodes = document.querySelectorAll("[data-i18n-attr]");
    for (i = 0; i < nodes.length; i++) {
      nodes[i].getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var kv = pair.split(":");
        if (kv.length === 2) nodes[i].setAttribute(kv[0].trim(), WI.t(kv[1].trim()));
      });
    }
    var btns = document.querySelectorAll("[data-lang]");
    for (i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-lang") === lang ? "true" : "false");
    }
  }

  WI.setLang = function (next, opts) {
    if (!SUPPORTED[next]) next = "en";
    lang = next;
    var root = document.documentElement;
    root.setAttribute("lang", lang);
    root.setAttribute("dir", WI.dir());
    if (!opts || opts.persist !== false) safeSession("set", "wi_lang", lang);
    applyStatic();
    document.dispatchEvent(new CustomEvent("wi:langchange", { detail: { lang: lang } }));
  };

  WI.initLanguage = function () {
    var saved = safeSession("get", "wi_lang");
    var start = SUPPORTED[saved] ? saved : (SUPPORTED[CFG.defaultLanguage] ? CFG.defaultLanguage : "en");
    WI.setLang(start, { persist: false });
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-lang]");
      if (b) WI.setLang(b.getAttribute("data-lang"));
    });
  };
})();
