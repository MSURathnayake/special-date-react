# One Special Date: wedding invitation (React + Google Apps Script)

Mobile-first e-invitation: tap-to-open card, English / Sinhala toggle, three photo tiles that carry the date,
countdown, schedule, venue and directions, RSVP, guest wishes, and guest photo sharing for the wedding day
and the day after. React + Vite on the front. Google Sheets + Google Drive (through one Apps Script web app)
on the back, so there is no server to pay for.

```
src/            React app (components/, i18n.js = all text, config.js = date, map, photo window)
apps-script/    Code.gs + appsscript.json  -> paste into Google Apps Script
```

## 1. Run the front end

```bash
npm install
npm run dev          # http://localhost:5173
```

With no backend set up the site runs in **demo mode**: nothing is saved, sample wishes show, and photos you
pick stay in your browser so you can try the upload screen.

## 2. Set up the Google backend (about 10 minutes)

1. Create a new Google Sheet (name it "Wedding RSVP").
2. **Extensions > Apps Script**. Replace the default file with `apps-script/Code.gs`.
   Project Settings > tick "Show appsscript.json", then paste `apps-script/appsscript.json` into it.
3. Choose the function `setup` and press **Run**. Accept the permissions. This creates the `RSVP`, `Wishes`
   and `Photos` tabs and a Drive folder called "Wedding Photos".
4. Project Settings > **Script properties** > add `ADMIN_KEY` with a long random string. Keep it private.
5. **Deploy > New deployment > Web app**. Execute as: *Me*. Who has access: *Anyone*. Copy the `/exec` URL.
6. Copy `.env.example` to `.env` and set `VITE_SCRIPT_URL=` to that URL. Restart `npm run dev`.

After you change `Code.gs` later, use Deploy > Manage deployments > edit > **New version** (the URL stays the same).

## 3. Put your own details in

- Names, parents, venue, schedule, all texts (English and Sinhala): `src/i18n.js`
- Date, the three date tiles, countdown time, map search, calendar link, photo window: `src/config.js`
- The photo window is also at the top of `apps-script/Code.gs` (`CONFIG`). Change both: the server is what
  actually enforces it. Dates use Sri Lanka time (+05:30).
- Photos for the three date tiles: put the files in `public/` and set `tilePhotos: ['/t1.jpg', '/t2.jpg', '/t3.jpg']`
  in `src/config.js`. Guests can also tap a tile to try their own photo, which stays in their browser only.
- Colours: the tokens at the top of `src/styles.css` (`--ground`, `--card`, `--ink`, `--accent`, `--petal`, `--leaf`).
- Music: soft generated notes by default (`src/hooks.js`).

## 4. Publish

```bash
npm run build        # output in dist/
```

Upload `dist/` to Netlify, Vercel, Cloudflare Pages or GitHub Pages. Set `VITE_SCRIPT_URL` in the host's
environment variables. For GitHub Pages under `/repo-name/` build with `VITE_BASE=/repo-name/`.

## How it works

| What | Where it goes |
|---|---|
| RSVP | `RSVP` tab. If the guest wrote a wish, it is also added to `Wishes`. |
| Wishes | `Wishes` tab. Set **Approved** to `FALSE` to hide one. |
| Photos | Drive folder "Wedding Photos" (shared by link so the site can show them) + `Photos` tab. |

- Photos are shrunk in the browser (max 1800px) before upload. Each must be under 6 MB.
- Upload is allowed only inside the photo window. The server checks the time; the browser only hides the box.
- Wedding day / Day after is decided by the server clock.
- A guest who has sent an RSVP sees "Welcome back, name" when they reopen the invitation on the same phone.
- Moderating: set **Approved** to `FALSE` in the `Photos` tab, or open the site once as
  `https://your-site/?admin=YOUR_ADMIN_KEY` to get "Remove" buttons and to upload outside the window.
  The key stays in that browser tab only and is checked by the server.

## Things to know

- Anyone with the site link can submit RSVPs and (inside the window) photos. There is no login. The server limits
  file type and size but has no per-person rate limit.
- Drive files are "anyone with the link". They are not listed anywhere except your site.
- Apps Script has daily quotas. A normal wedding is far below them, but test a big upload before the day.
- Phone numbers that start with `+` or `=` are saved with a leading apostrophe so Sheets does not treat them as formulas.
