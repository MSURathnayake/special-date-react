// Wedding details that are not text. Names, venue, parents and schedule live in i18n.js.

export const wedding = {
  eventISO: '2027-04-17T10:24:00+05:30',
  // The three photo tiles on the first card show day / month / year
  dateTiles: ['17', '04', '27'],
  // Month shown in the calendar card (month is 0-based: 3 = April)
  calendar: { year: 2027, month: 3, day: 17, days: 30 },
  mapsQuery: 'Galle Road Colombo 03',
  calendarLocation: 'The Garden Pavilion, Galle Road, Colombo 03',
  // Google Calendar "add" link, in UTC
  calendarLink: { start: '20270417T045400Z', end: '20270417T083000Z' },
  // Guests can upload photos from the wedding day until the end of the day after.
  // Keep in sync with CONFIG in apps-script/Code.gs (the server enforces it too).
  photoWindow: {
    opensAt: '2027-04-17T00:00:00+05:30',
    day2At: '2027-04-18T00:00:00+05:30',
    closesAt: '2027-04-19T00:00:00+05:30',
  },
  // Optional default photos for the three tiles: put files in /public and use e.g. '/tile1.jpg'
  tilePhotos: ['', '', ''],
};

// Apps Script web app URL (set in .env as VITE_SCRIPT_URL). Empty = demo mode.
export const SCRIPT_URL = import.meta.env.VITE_SCRIPT_URL || '';
