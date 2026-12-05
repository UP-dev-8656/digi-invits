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

  /* ---- 3. THE COUPLE -------------------------------------------------------- */

  couple: {
    groom: {
      name:    { en: "Ahmad Saleem",            ur: "احمد سلیم" },
      parents: { en: "Mr. & Mrs. Saleem Akhtar", ur: "جناب و محترمہ سلیم اختر" }
    },
    bride: {
      name:    { en: "Maryam Anwar",            ur: "مریم انور" },
      parents: { en: "Mr. & Mrs. Anwar Jutt",    ur: "جناب و محترمہ انور جٹ" }
    }
  },

  /* ---- 4. EVENTS ------------------------------------------------------------ */
  // date:    "YYYY-MM-DD"
  // icon:    "mehndi" | "baraat" | "walima"
  // venue / address / time: leave "" until known. As soon as you fill one in,
  //          it appears automatically on that event's card.
  // mapUrl:  optional Google Maps link, e.g. "https://maps.google.com/?q=..."
  events: [
    {
      id: "mehndi",
      icon: "mehndi",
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
      id: "baraat",
      icon: "baraat",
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
      id: "walima",
      icon: "walima",
      name:    { en: "Walima", ur: "ولیمہ" },
      date:    "2027-01-09",
      city:    { en: "Gujranwala", ur: "گوجرانوالہ" },
      country: { en: "Pakistan",   ur: "پاکستان" },
      venue:   { en: "", ur: "" },
      address: { en: "", ur: "" },
      time:    { en: "", ur: "" },
      mapUrl:  ""
    }
  ],

  // Shows a small "details will be shared soon" note under the event cards
  // while any event still has no venue or time. Set to false to hide it.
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
      en: "With hearts full of joy and the blessings of Almighty Allah, we warmly invite you to celebrate the wedding of our beloved children.",
      ur: "اللہ تعالیٰ کے فضل و کرم سے، نہایت مسرت کے ساتھ ہم آپ کو اپنے بچوں کی شادی کی تقریبات میں شرکت کی دعوت دیتے ہیں۔"
    },
    closing: {
      en: "Your presence and prayers will make our joy complete. We look forward to celebrating this beautiful beginning with you.",
      ur: "آپ کی تشریف آوری اور دعائیں ہماری خوشیوں کو مکمل کر دیں گی۔ ہم اس خوبصورت آغاز کو آپ کے ساتھ منانے کے منتظر ہیں۔"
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
    src: "",
    volume: 0.6,              // 0.0 – 1.0
    startOnOpen: true         // start when the guest taps "Open Invitation"
  },

  /* ---- 9. WHATSAPP SHARING --------------------------------------------------- */
  share: {
    // Link included in the WhatsApp message. "" = the page the guest is on.
    url: ""
  }
};
