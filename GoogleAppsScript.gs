/**
 * ============================================================================
 *  WEDDING INVITATION — RSVP BACKEND (Google Apps Script web app)
 * ============================================================================
 *  What this does
 *   • POST {action:"submit"}  → stores a new RSVP in the "RSVP Responses" sheet
 *   • POST {action:"update"}  → lets the SAME guest change their RSVP later
 *   • GET  ?action=stats      → returns ONLY four public totals (no names, no messages)
 *   • Validates + sanitises every input on the server
 *   • Prevents duplicates (idempotency keys + one RSVP per name)
 *   • Keeps a "Summary" sheet calculated on the server
 *
 *  Confirmed guests = the SUM of "Number of Guests" over all "Accept" rows
 *  (it is NOT the number of submissions). Declined rows count as responses but
 *  add 0 guests.
 *
 *  DEPLOYMENT (do this once — the script is NOT deployed for you)
 *   1. Go to https://sheets.google.com and create a new blank spreadsheet
 *      (name it e.g. "Wedding RSVP").
 *   2. In that sheet: Extensions → Apps Script.
 *   3. Delete the sample code, paste ALL of this file, and click Save.
 *      (Optional: Project Settings → Time zone → "Asia/Karachi" so the
 *       timestamps in the sheet use Pakistan time.)
 *   4. Select the function  setup  in the toolbar and click Run.
 *      Google asks you to authorise the script: Review permissions → choose your
 *      account → Advanced → "Go to … (unsafe)" → Allow. (It is your own script.)
 *      This creates the two sheets and the private signing secret.
 *   5. Deploy → New deployment → ⚙ Select type → Web app, then set
 *        Execute as:      Me
 *        Who has access:  Anyone
 *      Click Deploy and copy the "Web app" URL (ends with /exec).
 *   6. Paste that URL into  assets/js/config.js  →  appsScriptUrl: "…/exec"
 *   7. IMPORTANT: whenever you change this script later, use
 *      Deploy → Manage deployments → ✏ Edit → Version: New version → Deploy.
 *      (The URL stays the same.)
 *
 *  Why "Anyone"? The public website must be able to call it without a Google
 *  login. The web app only exposes the actions above, and the spreadsheet itself
 *  stays private to you — nobody can open or download it through this URL.
 * ============================================================================
 */

const SETTINGS = {
  RESPONSES_SHEET: 'RSVP Responses',
  SUMMARY_SHEET: 'Summary',
  MAX_GUESTS: 10,            // keep equal to rsvp.maxGuests in config.js
  MIN_NAME: 2,
  MAX_NAME: 80,
  MAX_MESSAGE: 500,          // keep equal to rsvp.maxMessageLength in config.js
  ACCEPTING_RESPONSES: true, // set to false to close RSVPs (the site shows a polite message)
  BLOCK_DUPLICATE_NAMES: true, // one RSVP per name; the guest can UPDATE it instead
  LOCK_WAIT_MS: 20000,
  SUBMISSION_KEY_TTL_S: 21600, // 6 h: a retried request with the same key is not stored twice
  STATS_CACHE_TTL_S: 15,
  MAX_WRITES_PER_MINUTE: 40    // simple flood protection for the whole site
};

const HEADERS = ['Response ID', 'Guest Name', 'Attendance', 'Number of Guests',
                 'Personal Message', 'Submission Date', 'Last Updated'];
const COL = { ID: 0, NAME: 1, ATTENDANCE: 2, GUESTS: 3, MESSAGE: 4, CREATED: 5, UPDATED: 6 };
const DATE_FORMAT = 'yyyy-mm-dd hh:mm:ss';

/* ============================================================================
 *  ENTRY POINTS
 * ========================================================================== */

/** Run this ONCE from the editor (see step 4 above). Safe to run again. */
function setup() {
  const sheet = getResponsesSheet_();
  getSecret_();
  refreshSummary_();
  Logger.log('Setup complete. Sheets ready: "%s" and "%s".', SETTINGS.RESPONSES_SHEET, SETTINGS.SUMMARY_SHEET);
  return sheet.getName();
}

/** Public, read-only. Only aggregate numbers are ever returned. */
function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'stats';
    if (action === 'stats') return json_({ ok: true, stats: getStats_() });
    return json_(fail_('BAD_REQUEST', 'Unknown action.'));
  } catch (err) {
    console.error('doGet failed: ' + (err && err.stack || err));
    return json_(fail_('SERVER', 'Temporary server error.'));
  }
}

/** Receives RSVPs from the website (sent as text/plain JSON to avoid CORS preflight). */
function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > 10000) return json_(fail_('BAD_REQUEST', 'Empty or oversized request.'));
    let data;
    try { data = JSON.parse(raw); } catch (parseErr) { return json_(fail_('BAD_REQUEST', 'Invalid JSON.')); }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return json_(fail_('BAD_REQUEST', 'Invalid request.'));

    // Honeypot: real visitors never fill this hidden field. Pretend success, store nothing.
    if (data.website) return json_({ ok: true });

    if (data.action === 'submit') return json_(handleSubmit_(data));
    if (data.action === 'update') return json_(handleUpdate_(data));
    return json_(fail_('BAD_REQUEST', 'Unknown action.'));
  } catch (err) {
    console.error('doPost failed: ' + (err && err.stack || err));
    return json_(fail_('SERVER', 'Temporary server error.'));
  }
}

/* ============================================================================
 *  HANDLERS
 * ========================================================================== */

function handleSubmit_(data) {
  if (!SETTINGS.ACCEPTING_RESPONSES) return fail_('CLOSED', 'RSVPs are closed.');
  const v = validate_(data);
  if (!v.ok) return v;
  const key = cleanKey_(data.submissionKey);

  return withLock_(function () {
    if (rateLimited_()) return fail_('RATE_LIMIT', 'Too many requests.');
    const cache = CacheService.getScriptCache();

    // Same submission key seen before => the first reply was lost; return it again.
    if (key) {
      const prev = cache.get('sub:' + key);
      if (prev) { const again = JSON.parse(prev); again.duplicate = true; return again; }
    }

    const sheet = getResponsesSheet_();
    if (SETTINGS.BLOCK_DUPLICATE_NAMES && findRowByName_(sheet, v.clean.name, 0)) {
      return fail_('NAME_EXISTS', 'An RSVP with this name already exists.');
    }

    const id = newId_();
    const now = new Date();
    const row = sheet.getLastRow() + 1;
    if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 200);
    const range = sheet.getRange(row, 1, 1, HEADERS.length);
    // Text format on text columns => anything starting with "=" is stored as plain text, never as a formula.
    range.setNumberFormats([['@', '@', '@', '0', '@', DATE_FORMAT, DATE_FORMAT]]);
    range.setValues([[id, v.clean.name, v.clean.attendance, v.clean.guests, v.clean.message, now, now]]);

    const stats = refreshSummary_();
    const result = { ok: true, responseId: id, token: makeToken_(id), updated: false, stats: stats };
    if (key) cache.put('sub:' + key, JSON.stringify(result), SETTINGS.SUBMISSION_KEY_TTL_S);
    return result;
  });
}

function handleUpdate_(data) {
  if (!SETTINGS.ACCEPTING_RESPONSES) return fail_('CLOSED', 'RSVPs are closed.');
  const v = validate_(data);
  if (!v.ok) return v;
  const id = cleanKey_(data.responseId);
  const token = String(data.token || '');
  const key = cleanKey_(data.submissionKey);
  if (!id || !token) return fail_('FORBIDDEN', 'Missing credentials.');

  return withLock_(function () {
    if (rateLimited_()) return fail_('RATE_LIMIT', 'Too many requests.');
    const cache = CacheService.getScriptCache();
    if (key) {
      const prev = cache.get('sub:' + key);
      if (prev) { const again = JSON.parse(prev); again.duplicate = true; return again; }
    }

    const sheet = getResponsesSheet_();
    const row = findRowById_(sheet, id);
    if (!row) return fail_('NOT_FOUND', 'RSVP not found.');
    if (!safeEquals_(token, makeToken_(id))) return fail_('FORBIDDEN', 'Invalid token.');
    if (SETTINGS.BLOCK_DUPLICATE_NAMES && findRowByName_(sheet, v.clean.name, row)) {
      return fail_('NAME_EXISTS', 'An RSVP with this name already exists.');
    }

    const range = sheet.getRange(row, COL.NAME + 1, 1, 4);   // Name, Attendance, Guests, Message
    range.setNumberFormats([['@', '@', '0', '@']]);
    range.setValues([[v.clean.name, v.clean.attendance, v.clean.guests, v.clean.message]]);
    const upd = sheet.getRange(row, COL.UPDATED + 1);
    upd.setNumberFormat(DATE_FORMAT);
    upd.setValue(new Date());

    const stats = refreshSummary_();
    const result = { ok: true, responseId: id, token: token, updated: true, stats: stats };
    if (key) cache.put('sub:' + key, JSON.stringify(result), SETTINGS.SUBMISSION_KEY_TTL_S);
    return result;
  });
}

/* ============================================================================
 *  VALIDATION + SANITISING
 * ========================================================================== */

function validate_(d) {
  const name = cleanText_(d.name, false);
  if (!name) return fail_('NAME_REQUIRED', 'Name is required.');
  const nameLen = Array.from(name).length;
  if (nameLen < SETTINGS.MIN_NAME) return fail_('NAME_SHORT', 'Name is too short.');
  if (nameLen > SETTINGS.MAX_NAME) return fail_('NAME_LONG', 'Name is too long.');

  const att = String(d.attendance == null ? '' : d.attendance).trim().toLowerCase();
  if (att !== 'accept' && att !== 'decline') return fail_('ATTENDANCE_REQUIRED', 'Attendance must be accept or decline.');

  let guests = 0;
  if (att === 'accept') {
    guests = typeof d.guests === 'number' ? d.guests : Number(String(d.guests == null ? '' : d.guests).trim());
    if (!isFinite(guests) || Math.floor(guests) !== guests || guests < 1 || guests > SETTINGS.MAX_GUESTS) {
      return fail_('GUESTS_INVALID', 'Guests must be a whole number from 1 to ' + SETTINGS.MAX_GUESTS + '.');
    }
  }

  const message = cleanText_(d.message, true);
  if (Array.from(message).length > SETTINGS.MAX_MESSAGE) return fail_('MESSAGE_LONG', 'Message is too long.');

  return { ok: true, clean: { name: name, attendance: att === 'accept' ? 'Accept' : 'Decline', guests: guests, message: message } };
}

/** Removes control/bidi-override characters and normalises whitespace. Keeps Urdu joiners (ZWNJ/ZWJ). */
function cleanText_(value, multiline) {
  let s = String(value == null ? '' : value);
  try { s = s.normalize('NFC'); } catch (e) { /* ignore */ }
  s = s.replace(/\r\n?/g, '\n')
       .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F‪-‮⁦-⁩﻿]/g, '');
  if (multiline) {
    s = s.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n');
  } else {
    s = s.replace(/\s+/g, ' ');
  }
  return s.trim();
}

function cleanKey_(v) {
  const s = String(v == null ? '' : v);
  return /^[A-Za-z0-9_-]{8,64}$/.test(s) ? s : '';
}

function nameKey_(name) {
  let s = String(name || '');
  try { s = s.normalize('NFKC'); } catch (e) { /* ignore */ }
  return s.toLowerCase().replace(/[​-‍﻿]/g, '').replace(/\s+/g, ' ').trim();
}

/* ============================================================================
 *  SHEET ACCESS
 * ========================================================================== */

function getSpreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  throw new Error('No spreadsheet found. Create the script from the sheet: Extensions → Apps Script.');
}

function getResponsesSheet_() {
  const ss = getSpreadsheet_();
  let sheet = ss.getSheetByName(SETTINGS.RESPONSES_SHEET);
  if (!sheet) sheet = ss.insertSheet(SETTINGS.RESPONSES_SHEET, 0);
  if (sheet.getLastRow() === 0) {
    const head = sheet.getRange(1, 1, 1, HEADERS.length);
    head.setValues([HEADERS]);
    head.setFontWeight('bold');
    head.setBackground('#F3E3B5');
    sheet.setFrozenRows(1);
    sheet.setColumnWidths(1, 1, 130);
    sheet.setColumnWidths(2, 1, 220);
    sheet.setColumnWidths(3, 2, 120);
    sheet.setColumnWidths(5, 1, 380);
    sheet.setColumnWidths(6, 2, 160);
  }
  return sheet;
}

function getSummarySheet_() {
  const ss = getSpreadsheet_();
  let sheet = ss.getSheetByName(SETTINGS.SUMMARY_SHEET);
  if (!sheet) sheet = ss.insertSheet(SETTINGS.SUMMARY_SHEET);
  return sheet;
}

function readRows_(sheet) {
  const last = sheet.getLastRow();
  if (last < 2) return [];
  return sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
}

function findRowById_(sheet, id) {
  const last = sheet.getLastRow();
  if (last < 2) return 0;
  const ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) return i + 2;
  return 0;
}

/** Returns the sheet row of a guest with this name (ignoring `exceptRow`), or 0. */
function findRowByName_(sheet, name, exceptRow) {
  const last = sheet.getLastRow();
  if (last < 2) return 0;
  const target = nameKey_(name);
  const names = sheet.getRange(2, COL.NAME + 1, last - 1, 1).getValues();
  for (let i = 0; i < names.length; i++) {
    if (i + 2 !== exceptRow && nameKey_(names[i][0]) === target) return i + 2;
  }
  return 0;
}

/* ============================================================================
 *  SUMMARY (all numbers are calculated here, on the server)
 * ========================================================================== */

function computeStats_() {
  const rows = readRows_(getResponsesSheet_());
  let total = 0, confirmed = 0, declined = 0, last = null;
  rows.forEach(function (r) {
    if (!r[COL.ID]) return;
    total++;
    const att = String(r[COL.ATTENDANCE]).trim().toLowerCase();
    if (att === 'accept') {
      const g = Math.floor(Number(r[COL.GUESTS]));
      if (isFinite(g) && g > 0) confirmed += g;          // SUM of guests, not a count of rows
    } else if (att === 'decline') {
      declined++;
    }
    const when = r[COL.UPDATED] instanceof Date ? r[COL.UPDATED] : (r[COL.CREATED] instanceof Date ? r[COL.CREATED] : null);
    if (when && (!last || when > last)) last = when;
  });
  return { totalResponses: total, confirmedGuests: confirmed, declined: declined, lastUpdated: last ? last.toISOString() : null };
}

/** Recalculates, writes the "Summary" sheet and clears the public cache. */
function refreshSummary_() {
  CacheService.getScriptCache().remove('stats');
  const s = computeStats_();
  const sheet = getSummarySheet_();
  const range = sheet.getRange(1, 1, 5, 2);
  range.setValues([
    ['Metric', 'Value'],
    ['Total RSVP Responses', s.totalResponses],
    ['Total Confirmed Guests', s.confirmedGuests],
    ['Total Declined Responses', s.declined],
    ['Last Updated', s.lastUpdated ? new Date(s.lastUpdated) : '']
  ]);
  sheet.getRange(1, 1, 1, 2).setFontWeight('bold').setBackground('#F3E3B5');
  sheet.getRange(5, 2).setNumberFormat(DATE_FORMAT);
  sheet.setColumnWidths(1, 1, 220);
  sheet.setColumnWidths(2, 1, 180);
  return s;
}

function getStats_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('stats');
  if (hit) return JSON.parse(hit);
  const s = computeStats_();
  cache.put('stats', JSON.stringify(s), SETTINGS.STATS_CACHE_TTL_S);
  return s;
}

/* ============================================================================
 *  SECURITY HELPERS
 * ========================================================================== */

/** The edit token proves "this browser created this RSVP". It is an HMAC, never stored in the sheet. */
function getSecret_() {
  const props = PropertiesService.getScriptProperties();
  let secret = props.getProperty('TOKEN_SECRET');
  if (!secret) {
    secret = Utilities.getUuid() + Utilities.getUuid();
    props.setProperty('TOKEN_SECRET', secret);
  }
  return secret;
}

function makeToken_(id) {
  const sig = Utilities.computeHmacSha256Signature(id, getSecret_());
  return Utilities.base64EncodeWebSafe(sig).replace(/=+$/, '').slice(0, 32);
}

function safeEquals_(a, b) {
  a = String(a || ''); b = String(b || '');
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function newId_() {
  return 'RSVP-' + Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase();
}

function rateLimited_() {
  const cache = CacheService.getScriptCache();
  const k = 'rl:' + Math.floor(Date.now() / 60000);
  const n = Number(cache.get(k) || 0) + 1;
  cache.put(k, String(n), 120);
  return n > SETTINGS.MAX_WRITES_PER_MINUTE;
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  try { lock.waitLock(SETTINGS.LOCK_WAIT_MS); }
  catch (e) { return fail_('SERVER', 'The server is busy. Please try again.'); }
  try { return fn(); }
  finally { lock.releaseLock(); }
}

function fail_(code, message) { return { ok: false, code: code, message: message || code }; }

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
