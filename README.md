# MILO ✦

A fast, zero-friction study planner built by a student, for students. Works on PC and mobile.

**Live app:** https://milo-study-planner-xc1gp6.freebuff.site/

## What it does
- **3-second capture:** type `Maths: eigenvalues intro` to log a topic, or `physics lab report due friday 9am` to add a due. You do not need to write the subject in front — MILO reads the subject, date, time and "due" words from your text, shows a live preview of what it understood, and lets you Undo.
- **Starter templates:** B.Tech Sem 1, Class 12 Science, B.Com / BBA Sem 1. Load one in a click, clear it in a click (with Undo).
- **Today card:** day streak, today's counts and spaced revision reminders (1, 3, 7, 14, 30 days)
- **Courses:** subject cards; tap one to open its to-dos and logged topics
- **To-do's:** week strip, times, overdue warnings, done list
- **Upcoming dues** sticky note
- **Study log:** filter topics by day, week, custom range or subject
- **Extras:** fill-in-the-blank quiz, insights, catch-up entry, backup file, cloud sync
- Installable as an app; works offline after the first visit

## Cloud sync (on, works on phone and PC)
MILO locks your notes in the browser with AES-GCM before upload (key from your passphrase via PBKDF2). The cloud only stores locked text. The sync code is just a row name, not a secret.

The hosted site serves a small sync endpoint (`/api/sync` in `server.js`) that saves the locked text in the site's own database (`SYNC_DB`, a Cloudflare D1 table `milo_sync`). No extra account or keys are needed. The table is created by the worker on first use. Requests from other sites are refused, and the endpoint only accepts small locked blobs (`m1:...`).

**How a student turns it on:**
1. Open **Manage → Cloud sync**.
2. Press **New code**, type a passphrase you will remember, then press **Upload this device**.
3. On the other device (phone or PC), open the same site, go to **Manage → Cloud sync**, type the same code and passphrase, press **Download from cloud**, then tick **Auto-sync this device**.
4. Tick **Auto-sync this device** on the first device too.

Notes:
- Tell students to use a passphrase of a few words. A weak passphrase can be guessed by anyone who gets the locked text.
- If a student forgets the passphrase, nobody can unlock the cloud copy. Tell them to keep a backup file too.
- Auto-sync uploads changes after a short pause. On open, it downloads when the cloud copy is newer and this device has no unsynced changes. If both changed, it does not overwrite; it asks the student to press **Download from cloud**.
- The GitHub Pages copy of MILO has no sync server. Sync works on the hosted site above.
- To use Supabase instead, fill in `url` and `key` in `sync-config.js` and run the SQL below in the Supabase SQL Editor:

```sql
create table if not exists public.milo_sync (
  code text primary key,
  blob text not null,
  updated_at bigint not null
);
alter table public.milo_sync enable row level security;
create policy "milo_sync_select" on public.milo_sync for select using (true);
create policy "milo_sync_insert" on public.milo_sync for insert with check (true);
create policy "milo_sync_update" on public.milo_sync for update using (true) with check (true);
```

## Deploying the hosted site
The site is published with Freebuff Sites. `deploy.json` lists `dist/` as the asset folder and `dist/server.js` as the worker.
After you edit app files, refresh the copy and deploy preview, then production:

```sh
mkdir -p dist && cp -r index.html app.js styles.css sync-config.js sw.js manifest.webmanifest README.md assets *.png server.js dist/
```

Site id, preview and production URLs are in `site.json`.

## Backup file
Everything stays on the device unless cloud sync is on. **Manage → Download backup / Restore backup** moves data as a JSON file.

Built by RootSpace Studio.
