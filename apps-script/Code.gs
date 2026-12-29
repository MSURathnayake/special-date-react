/**
 * Wedding invitation backend (Google Apps Script web app).
 *
 * Stores RSVPs and guest wishes in the Google Sheet this script is attached to,
 * and guest photos in a Google Drive folder. Photos can only be uploaded during
 * the photo window below (wedding day + the day after), enforced here on the server.
 *
 * Setup: see ../README.md. Run setup() once to authorise and create the sheets/folder.
 */

const CONFIG = {
  TIME_ZONE: 'Asia/Colombo',
  // Photo upload window: wedding day and the day after (keep in sync with src/config.js)
  PHOTO_OPENS_AT: '2027-04-17T00:00:00+05:30',
  PHOTO_DAY2_AT: '2027-04-18T00:00:00+05:30',
  PHOTO_CLOSES_AT: '2027-04-19T00:00:00+05:30',
  PHOTO_FOLDER_NAME: 'Wedding Photos',
  MAX_UPLOAD_BYTES: 6 * 1024 * 1024,
  MAX_LIST_ITEMS: 500,
  ALLOWED_MIME: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
};

const SHEETS = {
  rsvp: { name: 'RSVP', headers: ['Timestamp', 'Name', 'Phone', 'Attending', 'Adults', 'Children', 'Wish', 'Language'] },
  wishes: { name: 'Wishes', headers: ['Timestamp', 'Name', 'Wish', 'Approved', 'Language'] },
  photos: { name: 'Photos', headers: ['Timestamp', 'Id', 'Name', 'Day', 'FileId', 'Approved'] },
};

// ---------------------------------------------------------------- entry points

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || '';
    if (action === 'wishes') return json_({ ok: true, wishes: listWishes_() });
    if (action === 'photos') return json_({ ok: true, photos: listPhotos_(), state: photoState_() });
    if (action === 'ping') return json_({ ok: true });
    return json_({ ok: false, error: 'unknown_action' });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server_error' });
  }
}

function doPost(e) {
  let lock = null;
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    lock = LockService.getScriptLock();
    lock.waitLock(20000);
    switch (body.action) {
      case 'rsvp': return json_(handleRsvp_(body));
      case 'upload': return json_(handleUpload_(body));
      case 'deletePhoto': return json_(handleDeletePhoto_(body));
      default: return json_({ ok: false, error: 'unknown_action' });
    }
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server_error' });
  } finally {
    if (lock) lock.releaseLock();
  }
}

/** Run once from the editor: creates the sheets and the Drive folder and asks for permissions. */
function setup() {
  Object.keys(SHEETS).forEach(function (k) { getSheet_(SHEETS[k]); });
  const folder = getPhotoFolder_();
  console.log('Ready. Photos folder: ' + folder.getUrl());
  if (!PropertiesService.getScriptProperties().getProperty('ADMIN_KEY')) {
    console.log('Next: Project Settings > Script properties > add ADMIN_KEY (a long random string).');
  }
}

// ---------------------------------------------------------------- handlers

function handleRsvp_(b) {
  const name = clean_(b.name, 80);
  const phone = clean_(b.phone, 30);
  const wish = clean_(b.wish, 240);
  const lang = b.lang === 'si' ? 'si' : 'en';
  if (!name) return { ok: false, error: 'name_required' };
  if (phone.replace(/\D/g, '').length < 9) return { ok: false, error: 'phone_invalid' };
  const attending = b.att === 'yes' ? 'yes' : 'no';
  const adults = attending === 'yes' ? clampInt_(b.adults, 1, 10) : 0;
  const children = attending === 'yes' ? clampInt_(b.children, 0, 10) : 0;
  const ts = now_();
  getSheet_(SHEETS.rsvp).appendRow([ts, safeCell_(name), safeCell_(phone), attending, adults, children, safeCell_(wish), lang]);
  if (wish) getSheet_(SHEETS.wishes).appendRow([ts, safeCell_(name), safeCell_(wish), true, lang]);
  return { ok: true };
}

function handleUpload_(b) {
  const admin = isAdmin_(b.adminKey);
  const state = photoState_();
  if (state !== 'open' && !admin) return { ok: false, error: state === 'before' ? 'not_open' : 'closed' };

  const mime = String(b.mime || '');
  if (CONFIG.ALLOWED_MIME.indexOf(mime) < 0) return { ok: false, error: 'unsupported_type' };
  if (typeof b.data !== 'string' || !b.data) return { ok: false, error: 'no_data' };
  if (b.data.length > CONFIG.MAX_UPLOAD_BYTES * 1.4) return { ok: false, error: 'too_large' };

  let bytes;
  try { bytes = Utilities.base64Decode(b.data); } catch (e) { return { ok: false, error: 'bad_data' }; }
  if (!bytes.length || bytes.length > CONFIG.MAX_UPLOAD_BYTES) return { ok: false, error: 'too_large' };

  const name = clean_(b.name, 60) || 'Guest';
  const day = dayLabel_();
  const id = Utilities.getUuid();
  const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[mime];
  const blob = Utilities.newBlob(bytes, mime, day + '-' + id + '.' + ext);
  const file = getPhotoFolder_().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const ts = now_();
  getSheet_(SHEETS.photos).appendRow([ts, id, safeCell_(name), day, file.getId(), true]);
  return { ok: true, photo: { id: id, fileId: file.getId(), name: name, day: day, ts: ts.getTime() } };
}

function handleDeletePhoto_(b) {
  if (!isAdmin_(b.adminKey)) return { ok: false, error: 'forbidden' };
  const id = String(b.id || '');
  if (!id) return { ok: false, error: 'bad_request' };
  const sh = getSheet_(SHEETS.photos);
  const last = sh.getLastRow();
  if (last < 2) return { ok: true, deleted: false };
  const rows = sh.getRange(2, 1, last - 1, 6).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][1]) === id) {
      try { DriveApp.getFileById(String(rows[i][4])).setTrashed(true); } catch (e) { console.error(e); }
      sh.deleteRow(i + 2);
      return { ok: true, deleted: true };
    }
  }
  return { ok: true, deleted: false };
}

// ---------------------------------------------------------------- reads

function listWishes_() {
  const sh = getSheet_(SHEETS.wishes);
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, 5).getValues()
    .filter(function (r) { return r[2] && isApproved_(r[3]); })
    .map(function (r) { return { name: String(r[1]), wish: String(r[2]), ts: toMillis_(r[0]) }; })
    .sort(function (a, b) { return b.ts - a.ts; })
    .slice(0, 200);
}

function listPhotos_() {
  const sh = getSheet_(SHEETS.photos);
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, 6).getValues()
    .filter(function (r) { return r[4] && isApproved_(r[5]); })
    .map(function (r) { return { id: String(r[1]), name: String(r[2]), day: r[3] === 'after' ? 'after' : 'wedding', fileId: String(r[4]), ts: toMillis_(r[0]) }; })
    .sort(function (a, b) { return b.ts - a.ts; })
    .slice(0, CONFIG.MAX_LIST_ITEMS);
}

// ---------------------------------------------------------------- helpers

/** Overridable in tests. */
function now_() { return new Date(); }

function photoState_() {
  const n = now_().getTime();
  if (n < Date.parse(CONFIG.PHOTO_OPENS_AT)) return 'before';
  if (n < Date.parse(CONFIG.PHOTO_CLOSES_AT)) return 'open';
  return 'closed';
}

function dayLabel_() {
  return now_().getTime() < Date.parse(CONFIG.PHOTO_DAY2_AT) ? 'wedding' : 'after';
}

function isApproved_(v) {
  return !(v === false || String(v).toUpperCase() === 'FALSE');
}

function isAdmin_(provided) {
  const key = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
  if (!key || !provided) return false;
  const a = String(key), b = String(provided);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function getSheet_(def) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(def.name);
  if (!sh) {
    sh = ss.insertSheet(def.name);
    sh.appendRow(def.headers);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, def.headers.length).setFontWeight('bold');
  }
  return sh;
}

function getPhotoFolder_() {
  const props = PropertiesService.getScriptProperties();
  const saved = props.getProperty('PHOTO_FOLDER_ID');
  if (saved) {
    try { return DriveApp.getFolderById(saved); } catch (e) { /* recreate below */ }
  }
  const it = DriveApp.getFoldersByName(CONFIG.PHOTO_FOLDER_NAME);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(CONFIG.PHOTO_FOLDER_NAME);
  props.setProperty('PHOTO_FOLDER_ID', folder.getId());
  return folder;
}

function clean_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, max);
}

function clampInt_(v, min, max) {
  const n = parseInt(v, 10);
  if (isNaN(n)) return min;
  return Math.min(max, Math.max(min, n));
}

/** Stops spreadsheet formula injection: a cell that starts with = + - @ is stored as text. */
function safeCell_(v) {
  const s = String(v == null ? '' : v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function toMillis_(d) {
  if (Object.prototype.toString.call(d) === '[object Date]') return d.getTime();
  return Number(d) || 0;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
