/* ============================================================================
   WEDDING INVITATION — CONFIGURATION
   ----------------------------------------------------------------------------
   This is the ONLY file you need to edit to change wedding details.
   Every text field that guests can read has an English ("en") and an Urdu
   ("ur") version. Leave a field as "" to hide it on the website.

   After editing: save the file and re-deploy (or drag the folder to Netlify
   again). Nothing else needs to change.
   ============================================================================ */
window.WEDDING_CONFIG = {

  /* ---- 1. GENERAL ---------------------------------------------------------- */

  // Language shown first: "en" or "ur". (A guest's own choice is remembered
  // for the rest of their browser session.)
  defaultLanguage: "en",

  /* ---- 2. GOOGLE APPS SCRIPT (RSVP + GUEST COUNTER) ------------------------- */

  // Paste the "Web app" URL you get after deploying GoogleAppsScript.gs.
  // It looks like: https://script.google.com/macros/s/AKfycb.../exec
  // Leave "" until deployed: RSVP and the guest counter then show a clear
  // "not available yet" state (no fake numbers are ever displayed).
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbytJVMTktjt0TTPKnFMIKtRHAeq6P6PBJPcZteMLMX0gTQGhg7Ty6xVV58EEFoQYQbY/exec",

  /* ---- 3. FAMILIES (parents) ------------------------------------------------ */
  // Parents are written once here and referenced by key below.
  families: {
    saleem: { parents: { en: "Mr. & Mrs. Saleem Akhtar", ur: "جناب و محترمہ سلیم اختر" } },
    anwar:  { parents: { en: "Mr. & Mrs. Anwar Jutt",    ur: "جناب و محترمہ انور جٹ" } },
    ashraf: { parents: { en: "Mr. & Mrs. Ashraf", ur: "جناب و محترمہ اشرف" } }
  },

  /* ---- 4. THE TWO WEDDINGS ---------------------------------------------------- */
  // Order matters: the first wedding is shown first and largest.
  // parents: key of a family above ("saleem", "anwar") or "" to show no parents line.
  // placeholder: true while names are temporary. Placeholder names are still shown
  //   on the page, but the browser title and the WhatsApp message use "label" instead.
  //   Set it to false once you have typed the real names.
  weddings: [
    {
      id: "ahmad",
      label: { en: "Ahmad & Maryam", ur: "احمد اور مریم" },
      placeholder: false,
      groom: { name: { en: "Ahmad Saleem", ur: "احمد سلیم" }, parents: "saleem" },
      bride: { name: { en: "Maryam Anwar", ur: "مریم انور" }, parents: "anwar" }
    },
    {
      id: "sister",
      label: { en: "Alishba's Wedding", ur: "علیشبہ کی شادی" },
      placeholder: true,
      // >>> EDIT THESE TWO NAMES (English and Urdu) <<<
      groom: { name: { en: "Faisal Ashraf", ur: "فیصل اشرف" }, parents: "ashraf" },   // add parents later, e.g. a new family key
      bride: { name: { en: "Alishba Saleem", ur: "علیشبہ سلیم" },  parents: "saleem" }
    }
  ],

  /* ---- 4b. EVENTS ------------------------------------------------------------- */
  // wedding:      "ahmad" or "sister" (matches the ids above)
  // date:         "YYYY-MM-DD"
  // icon:         "mehndi" | "baraat" | "walima"
  // showLocation: true  => city / venue / address / map link are shown.
  //               false => NONE of them is ever shown for this event, even if filled in.
  //               The sister's events are false on purpose. Change to true only when
  //               the family wants her location displayed.
  // time:         leave "" until known (shown regardless of showLocation).
  // Events are displayed in date order automatically.
  events: [
    {
      id: "ahmad-mehndi", wedding: "ahmad", icon: "mehndi", showLocation: true,
      name:    { en: "Mehndi", ur: "مہندی" },
      date:    "2027-01-07",
      city:    { en: "Gujranwala", ur: "گوجرانوالہ" },
      country: { en: "Pakistan",   ur: "پاکستان" },
      venue:   { en: "", ur: "" },
      address: { en: "", ur: "" },
      time:    { en: "", ur: "" },   // e.g. { en: "7:00 PM onwards", ur: "شام ۷ بجے سے" }
      mapUrl:  ""
    },
    {
      id: "sister-mehndi", wedding: "sister", icon: "mehndi", showLocation: false,
      name:    { en: "Mehndi", ur: "مہندی" },
      date:    "2027-01-07",
      city:    { en: "", ur: "" },
      country: { en: "", ur: "" },
      venue:   { en: "", ur: "" },
      address: { en: "", ur: "" },
      time:    { en: "", ur: "" },
      mapUrl:  ""
    },
    {
      id: "ahmad-baraat", wedding: "ahmad", icon: "baraat", showLocation: true,
      name:    { en: "Baraat", ur: "بارات" },
      date:    "2027-01-08",
      city:    { en: "Lahore", ur: "لاہور" },
      country: { en: "Pakistan", ur: "پاکستان" },
      venue:   { en: "", ur: "" },
      address: { en: "", ur: "" },
      time:    { en: "", ur: "" },
      mapUrl:  ""
    },
    {
      id: "ahmad-walima", wedding: "ahmad", icon: "walima", showLocation: true,
      name:    { en: "Walima", ur: "ولیمہ" },
      date:    "2027-01-09",
      city:    { en: "Gujranwala", ur: "گوجرانوالہ" },
      country: { en: "Pakistan",   ur: "پاکستان" },
      venue:   { en: "", ur: "" },
      address: { en: "", ur: "" },
      time:    { en: "", ur: "" },
      mapUrl:  ""
    },
    {
      id: "alishba-baraat", wedding: "sister", icon: "baraat", showLocation: false,
      name:    { en: "Baraat", ur: "بارات" },
      date:    "2027-01-09",
      city:    { en: "", ur: "" },
      country: { en: "", ur: "" },
      venue:   { en: "", ur: "" },
      address: { en: "", ur: "" },
      time:    { en: "", ur: "" },
      mapUrl:  ""
    }
  ],

  // Shows a small "details will be shared soon" note under the timeline while
  // any event still has no time (or, for events with showLocation, no venue).
  showPendingNote: true,

  /* ---- 5. COUNTDOWN --------------------------------------------------------- */
  // Times use the Pakistan offset (+05:00). Change the target once you know the
  // exact start time, e.g. "2027-01-07T19:00:00+05:00".
  countdown: {
    target: "2027-01-07T00:00:00+05:00",   // main target: start of the Mehndi day
    endsAt: "2027-01-10T00:00:00+05:00"    // after this, a "thank you" message is shown
  },

  /* ---- 6. MESSAGES ---------------------------------------------------------- */
  messages: {
    welcome: {
      en: "With hearts full of joy and the blessings of Almighty Allah, we warmly invite you to celebrate two weddings in our family — the marriages of our beloved children.",
      ur: "اللہ تعالیٰ کے فضل و کرم سے، نہایت مسرت کے ساتھ ہم آپ کو اپنے خاندان میں ہونے والی دو شادیوں کی تقریبات میں شرکت کی دعوت دیتے ہیں۔"
    },
    closing: {
      en: "Your presence and prayers will make our joy complete. We look forward to celebrating these two beautiful beginnings with you.",
      ur: "آپ کی تشریف آوری اور دعائیں ہماری خوشیوں کو مکمل کر دیں گی۔ ہم ان دونوں خوبصورت آغاز کو آپ کے ساتھ منانے کے منتظر ہیں۔"
    },
    // Last line of the WhatsApp share message
    shareClosing: {
      en: "We would be honoured by your presence.",
      ur: "آپ کی شرکت ہمارے لیے باعثِ مسرت ہوگی۔"
    }
  },

  /* ---- 7. RSVP -------------------------------------------------------------- */
  rsvp: {
    maxGuests: 10,            // keep equal to MAX_GUESTS in GoogleAppsScript.gs
    maxMessageLength: 500,    // keep equal to MAX_MESSAGE in GoogleAppsScript.gs
    statsRefreshSeconds: 60   // how often the live guest counter refreshes
  },

  /* ---- 8. BACKGROUND MUSIC -------------------------------------------------- */
  music: {
    // Path to your audio file (see assets/audio/README.txt), e.g.
    // "assets/audio/wedding-music.mp3". Leave "" for no music: the player is
    // then hidden and the website works normally.
    src: "assets/audio/wedding-music.mp3",
    volume: 0.6,              // 0.0 – 1.0
    startOnOpen: true         // start when the guest taps "Open Invitation"
  },

  /* ---- 9. WHATSAPP SHARING --------------------------------------------------- */
  share: {
    // Link included in the WhatsApp message. "" = the page the guest is on.
    url: ""
  }
};
