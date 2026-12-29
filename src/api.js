import { SCRIPT_URL } from './config';

export const backendEnabled = Boolean(SCRIPT_URL);

// text/plain keeps this a "simple" request, so the browser sends no CORS preflight
// (Apps Script web apps cannot answer one).
async function post(body) {
  const res = await fetch(SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || 'request_failed');
  return json;
}

async function get(params) {
  const res = await fetch(SCRIPT_URL + '?' + new URLSearchParams(params));
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || 'request_failed');
  return json;
}

export const api = {
  rsvp: (data) => post({ action: 'rsvp', ...data }),
  wishes: () => get({ action: 'wishes' }).then((r) => r.wishes),
  photos: () => get({ action: 'photos' }).then((r) => r.photos),
  uploadPhoto: ({ name, mime, data, adminKey }) =>
    post({ action: 'upload', name, mime, data, adminKey }).then((r) => r.photo),
  deletePhoto: ({ id, adminKey }) => post({ action: 'deletePhoto', id, adminKey }),
};

const DRIVE_ID = /^[A-Za-z0-9_-]{10,}$/;

/** Public thumbnail URL for a photo stored in Drive. Returns '' for anything that is not a Drive id. */
export function photoUrl(fileId, width = 800) {
  return DRIVE_ID.test(fileId) ? `https://drive.google.com/thumbnail?id=${fileId}&sz=w${width}` : '';
}

/**
 * Open the site once as /?admin=YOUR_KEY to show the "Remove" buttons and upload outside the
 * photo window (handy for testing). The key is kept for this tab only and checked by the server.
 */
export function getAdminKey() {
  try {
    const q = new URLSearchParams(window.location.search).get('admin');
    if (q) {
      sessionStorage.setItem('wedAdmin', q);
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    }
    return sessionStorage.getItem('wedAdmin') || '';
  } catch {
    return '';
  }
}
