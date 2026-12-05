=====================================================================
 PREMIUM DIGITAL WEDDING INVITATION — Ahmad Saleem & Maryam Anwar
 January 7, 8 & 9, 2027  |  Gujranwala · Lahore
=====================================================================

A static website (HTML + CSS + vanilla JavaScript, all artwork is inline SVG,
no image files) with English/Urdu, animated envelope, countdown, RSVP stored in
Google Sheets, live guest counter, background music and WhatsApp sharing.

NOT DONE FOR YOU (needs your Google account / hosting account):
  - The Google Sheet + Apps Script are NOT deployed. Until you do Part 1 below,
    the RSVP form and the guest counter show a clear "not available yet" state.
    No fake numbers are ever displayed.
  - The website is NOT hosted anywhere yet (Part 2).
  - No music file is included (see assets/audio/README.txt).

---------------------------------------------------------------------
 FOLDER STRUCTURE
---------------------------------------------------------------------
 index.html              page structure + SVG artwork
 netlify.toml            Netlify settings (headers, caching)
 GoogleAppsScript.gs     backend code (paste into Google Apps Script)
 assets/css/style.css    design
 assets/js/config.js     <<< THE FILE YOU EDIT (names, events, URL, music...)
 assets/js/app.js        rendering, envelope intro, navigation, sharing
 assets/js/language.js   English/Urdu texts and switching
 assets/js/countdown.js  live countdown
 assets/js/rsvp.js       RSVP form + live guest counter
 assets/js/music.js      music player
 assets/audio/           put your music here

---------------------------------------------------------------------
 PART 1 — GOOGLE SHEETS + APPS SCRIPT (RSVP & GUEST COUNTER)
---------------------------------------------------------------------
 1. Create the sheet
    Open https://sheets.google.com -> Blank spreadsheet. Name it "Wedding RSVP".

 2. Open Apps Script
    In the sheet: Extensions -> Apps Script.

 3. Paste the code
    Delete the sample code. Open GoogleAppsScript.gs from this project, copy
    EVERYTHING, paste it into the Apps Script editor, click the Save icon.
    (Optional) Project Settings (gear icon) -> Time zone -> Asia/Karachi, so the
    timestamps in your sheet show Pakistan time.

 4. Run setup once
    In the toolbar choose the function "setup" and press Run. Google asks for
    permission: Review permissions -> choose your account -> Advanced ->
    "Go to Wedding RSVP (unsafe)" -> Allow. (It is your own script; the warning
    appears for every new script.) This creates the sheets
    "RSVP Responses" and "Summary".

 5. Deploy as a Web App
    Deploy -> New deployment -> (gear icon) Select type: Web app
      Description:      Wedding RSVP
      Execute as:       Me (your account)
      Who has access:   Anyone
    Click Deploy, then COPY the "Web app" URL. It ends with /exec.

    Why "Anyone"? Guests are not logged in to Google. The web app only offers
    "submit RSVP", "update my RSVP" and "public totals". The spreadsheet itself
    stays private to you and the URL cannot be used to read guest names/messages.

 6. Connect the website
    Open assets/js/config.js and paste the URL:
        appsScriptUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
    Save, then re-deploy the website (Part 2).

 7. Test it
    Open the website, send an RSVP, and check that a new row appears in the
    "RSVP Responses" sheet and the numbers in the "Summary" sheet change.
    Then delete your test rows (select the rows -> right-click -> Delete rows).
    The counter updates automatically after the next refresh.

 8. Changing the script later
    Deploy -> Manage deployments -> pencil icon -> Version: "New version" ->
    Deploy. The URL stays the same. (Just saving the code is NOT enough.)

 How the numbers work
    Total Confirmed Guests = SUM of "Number of Guests" over all "Accept" rows.
    Example: Accept(3) + Accept(2) + Decline = 5 confirmed guests,
    3 total responses, 1 declined.  Declined rows always store 0 guests.
    All numbers are calculated by the script (server side), never by the browser.

 Settings you can change at the top of GoogleAppsScript.gs
    MAX_GUESTS (keep equal to rsvp.maxGuests in config.js), MAX_MESSAGE,
    ACCEPTING_RESPONSES (set to false to close RSVPs),
    BLOCK_DUPLICATE_NAMES (one RSVP per name).

 How duplicates and updates work
    - Double-clicks are blocked in the browser; every submission also carries a
      one-time key so a retry after a network failure is not stored twice.
    - Only one RSVP per name is accepted. A guest who has already replied sees
      "You have already responded" and the button changes to "Update My RSVP" -
      this works on the same phone/browser (it remembers a private edit key).
    - A guest who lost that browser, or who needs to change something from
      another device, can ask you; you can edit the row directly in the sheet
      (change "Attendance" to Accept/Decline and "Number of Guests" - the
      counter follows). If two different guests share one name, ask one of them
      to add a family name (e.g. "Ali Khan (Lahore)").

---------------------------------------------------------------------
 PART 2 — PUT THE WEBSITE ONLINE (NETLIFY, FREE)
---------------------------------------------------------------------
 Option A - drag & drop (easiest)
   1. Go to https://app.netlify.com/drop (sign up for free).
   2. Unzip wedding-invitation.zip on your computer.
   3. Drag the "wedding-invitation" FOLDER (the one containing index.html) onto
      the page. You get a link like https://something.netlify.app.
   4. Site settings -> Change site name to get a nicer address.
   To update later: Deploys tab -> drag the updated folder onto the deploy box.

 Option B - from GitHub
   Push the folder to a repository, then Netlify -> Add new site -> Import from
   Git. Leave the build command empty; publish directory ".".

 Open the link on your phone and test: envelope, language switch, RSVP, music.
 Then share the link with guests (the WhatsApp button on the page does this).

 Note on link previews: because this project may not use image files, WhatsApp
 shows the page title and description but no preview picture.

 Search engines: the page contains <meta name="robots" content="noindex,
 nofollow"> so the invitation is not listed on Google. If you want it indexed,
 change it to "index, follow" in index.html.

---------------------------------------------------------------------
 PART 3 — EDITING THE WEDDING DETAILS  (assets/js/config.js)
---------------------------------------------------------------------
 Open assets/js/config.js in any text editor (Notepad is fine). Everything is
 written twice: en = English, ur = Urdu. Keep the quotation marks and commas.

 Names / parents:   couple.groom.name, couple.groom.parents,
                    couple.bride.name, couple.bride.parents
 Messages:          messages.welcome (top of page), messages.closing
 Language start:    defaultLanguage: "en" or "ur"
 Countdown:         countdown.target  e.g. "2027-01-07T19:00:00+05:00"
                    (+05:00 = Pakistan time). countdown.endsAt = when the
                    "thank you" message replaces the countdown.
 Apps Script URL:   appsScriptUrl

 ADDING VENUE, ADDRESS AND TIMINGS LATER
 Each event has these fields, currently empty (so only the city shows):
      venue:   { en: "", ur: "" },
      address: { en: "", ur: "" },
      time:    { en: "", ur: "" },
      mapUrl:  ""
 Fill in whichever you know; it appears on that card automatically. Example:

      venue:   { en: "Royal Palm Marquee", ur: "رائل پام میرج ہال" },
      address: { en: "GT Road, Gujranwala", ur: "جی ٹی روڈ، گوجرانوالہ" },
      time:    { en: "7:00 PM onwards", ur: "شام ۷ بجے سے" },
      mapUrl:  "https://maps.google.com/?q=Royal+Palm+Marquee+Gujranwala"

 (That example is only to show the format - it is NOT real wedding data.)
 The note "Venue details and timings will be shared soon." disappears once
 every event has a venue and a time. To hide it earlier, set
 showPendingNote: false.

 Event names, dates or cities: edit name / date ("YYYY-MM-DD") / city in the
 events list. You can add or remove events; keep icon as "mehndi", "baraat"
 or "walima".

 After any edit: save, then re-deploy (drag the folder to Netlify again).
 If you do not see the change, refresh the page (Ctrl+F5 / pull to refresh).

---------------------------------------------------------------------
 PART 4 — BACKGROUND MUSIC
---------------------------------------------------------------------
 See assets/audio/README.txt. In short: copy an MP3 into assets/audio/, then set
     music: { src: "assets/audio/wedding-music.mp3", ... }
 in config.js. With src: "" (the default) no player is shown at all.
 Music starts only after the guest taps "Open Invitation" or presses Play.

---------------------------------------------------------------------
 TROUBLESHOOTING
---------------------------------------------------------------------
 "RSVP is not available yet"      -> appsScriptUrl is empty in config.js.
 "We could not reach the server"  -> wrong URL, or the web app is not deployed
                                     with access "Anyone", or you saved the script
                                     but did not create a New version (Part 1, step 8).
 Guest counter shows "unavailable"-> same causes as above. Open the /exec URL
                                     with ?action=stats added; you should see
                                     {"ok":true,"stats":{...}}.
 Urdu looks plain                 -> the Nastaliq font loads from Google Fonts; with
                                     no internet the phone's default Urdu font is used.

 Browser support: current Chrome, Edge, Firefox, Safari (iOS 15+), Samsung Internet.
 Accessibility: keyboard navigation, screen-reader labels, visible focus,
 reduced-motion support ("Skip animation" is always available).
