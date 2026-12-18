# Wedding Planning Playbook (carried over from a previous wedding, July 2026)

This file brings the working patterns, toolchain and lessons from planning a previous
reception into new wedding-planning projects. Treat it as a starting template:
swap in the new couple's names, dates, venue, colours and guest data.

Coordinator preferences live in CLAUDE.local.md (not committed).

---

## Deliverables we built last time (reuse as a checklist)

1. **Master seating spreadsheet** (Excel): one row per guest with table #, meal choice,
   dietary restrictions column. Totals for meals by type, guests per table.
2. **Hall meal counts by table** (Excel) for the venue/caterer.
3. **Guest seat-finder website** (Netlify): one self-contained HTML file with embedded guest
   JSON, interactive floor plan, name search, A–Z browse. QR code on print panels links to it.
4. **Print seating panels** (48"×84" PDF): LEFT (A–L), CENTER (full-bleed couple photo + title +
   date), RIGHT (M–Z); 4 columns with gold dotted leader lines and the site QR code.
5. **Floor plan**: follow the venue's mandated table rows; group by family/side geography.
6. **Reception timeline** (Excel + PDF kept in sync): cocktail hour → grand entrances →
   course-by-course dinner with speeches during dinner → performances → dance blocks → hall cutoff.
7. **Wedding-week calendar** (Word): day-by-day, events at the top of each day, real times,
   sub-bullets for multi-item tasks; check weekday names against the real calendar.
8. **Reception playlist + Baraat playlist** (Excel): colour-coded sections (cocktail, grand entry
   per family entrance, dinner, genre blocks, couple's faves); baraat ~11 songs for 15–20 min
   with dhol coordination notes.
9. **MC script** and **master to-do checklist** (Google Docs).
10. **Guest photo/video upload**: leading option was a branded landing page linking to a Google
    Photos shared album (Netlify can't receive uploads itself).

## Toolchain

- Excel: Python `openpyxl`
- PDF: `reportlab` (`SimpleDocTemplate`, `Table`, `TableStyle`, `ParagraphStyle`); verify with `pdfplumber`
- Word: `python-docx` or the `docx` npm library
- Website: static HTML on Netlify with guest data embedded as JSON
- Google Drive connector: can create and read files but **cannot edit/append to an existing Google
  Doc**. Workaround: `copy_file` a styled doc, then edit the copy by hand. A base64 `.docx`
  upload keeps formatting but lands as a Drive file — open it and use File → Save as Google Docs.

## Hard-won lessons

- **Keep one source script per deliverable** and regenerate Excel + PDF from it. Patch the
  script (string replacement), delete the old output, rebuild. Never hand-edit output files.
- **Verify every build** with `pdfplumber` / re-reading the xlsx: check expected strings are present
  and removed ones are gone.
- **openpyxl row insert/delete can scramble meal and dietary columns.** After any structural edit,
  diff against the last approved upload and repair.
- **Track deliberate differences between spreadsheet and website** (e.g. guests added only on the
  site, display-name changes). Keep a written list and re-apply it on every website regeneration.
- **Exclude the vendor table** from guest counts, the website and print panels.
- Head tables may need extra chairs — note chair counts per table for the venue.
- Leave a consistent convention for meal notes (decide up front how halal/kids/no-meal are recorded).
- Confirm the venue's hall cutoff time before building the timeline and playlist length.

## To fill in for the new wedding

- Couple's names, ceremony/reception dates and times, venue and hall layout
- Colour palette / aesthetic (last time: navy and gold, applied to every deliverable)
- Key people: MC, photo/video, florist, DJ, decor, day-of helpers
- Guest list source file (RSVP export) and meal options

---

## This repo: wedding concierge sites (built for Rohan & Gazal, Dec 2026)

Live at `https://amarlatchman-dev.github.io/wedding-concierge/<folder>/`, deployed by GitHub Pages from `main`.
See README.md for details.

- **Layout:** shared code at the root (`js/core.js` logic, `js/map.js` map viewer, `js/guest.js`, `js/admin.js`, `app.css`, `vendor/`).
  Each wedding has its own folder (`rohan-gazal/`, `sample-wedding/`) with `index.html`, `admin.html` and `data/wedding.json`.
  The root `index.html` and `admin.html` redirect to `rohan-gazal/` because old links point there.
- **No build step:** plain ES modules. Test locally with `python3 -m http.server 8080` from the repo root, using Playwright at phone size.
- **Data is encrypted in a public repo:** guest records are AES-GCM encrypted per guest link token, and the admin record with the admin password.
  To change guests from a script, decrypt with `openAdmin` and rebuild with `buildPublic` (see `js/core.js`). Never commit plaintext guest data or passwords.
- **The admin publishes straight to `main`** through the GitHub contents API. **Always `git pull --rebase` before committing**, or you will overwrite the organizer's edits.
- **New wedding:** `node tools/new-wedding.mjs <folder> "<Couple>" <first> <last> "<Venue>" <password>`.
  Rohan & Gazal's illustrated map is traced in `tools/areas.mjs` and applied with `tools/patch-map.mjs`. `tools/seed.mjs` regenerates their data and **wipes admin edits**.
- **Bump the cache name in `sw.js`** (`wc-vN`) on every guest-facing change, so phones pick up the update.
- **Pages sometimes skips a deploy.** Check `gh api repos/amarlatchman-dev/wedding-concierge/actions/runs`; if no run appears for a push, push an empty commit.
- **This sandbox can't reach github.io.** Verify a deploy through the Actions runs, not by fetching the site.

Lessons from Rohan & Gazal:
- Organizers assume "Publish" means live. Publishing must fail loudly, never silently download a file.
  GitHub's file-version check (409) needs a fresh version lookup with `cache: 'no-store'`.
- Many guests never open personal links. One shared link where guests pick their own cottage works better.
- Click-to-chat WhatsApp works for small sends. Automatic sending needs the Meta Business API and days of setup, so start early.
- Keep scratch secrets (admin passwords, link lists) somewhere durable. Cloud session containers get replaced and their scratch folders are lost.
