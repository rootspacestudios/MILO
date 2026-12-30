# MILO ✦

A fast, zero-friction study planner built by a student, for students. Works on PC and mobile.

**Live app:** https://milo-study-planner-xc1gp6.freebuff.site/  
**Documentation:** [Full guide](docs/MILO-Documentation.md) · [PDF copy](docs/MILO-Documentation.pdf)

## What it does
- **3-second capture:** type `Maths: eigenvalues intro` to log a topic, or `physics lab report due friday 9am` to add a due. You do not need to write the subject in front — MILO reads the subject, date, time and "due" words from your text, shows a live preview of what it understood, and lets you Undo.
- **Today card:** day streak, today's counts and spaced revision reminders (1, 3, 7, 14, 30 days)
- **Courses:** press **＋** to add a course by name, then tap a card to open its to-dos and logged topics (or remove the course from inside it)
- **Modules (optional):** file a topic under a module inside its course. Type `Maths: Algebra > eigenvalues intro`, or use the **Module** field in a course or in Tools → Add a missed topic. The course sheet groups logged topics by module. A topic with no module stays ungrouped.
- **To-do's:** week strip, times, overdue warnings, done list
- **Upcoming dues** sticky note
- **Study log:** filter topics by day, week, custom range or subject
- **Recently deleted:** deleted topics, to-dos and courses go to **Tools → Recently deleted**. Press **Restore** within 30 days to bring one back.
- **Tools:** one clean card for each tool at the bottom: Quiz, Insights, Cloud sync, Backup, Recently deleted, Add a missed topic and Erase all
- Installable as an app; works offline after the first visit

## Cloud sync (account, works on phone and PC)
Each student makes one account: a name (3–20 letters, numbers or `_`) and a password (8+ characters). They sign in with the same name and password on every device to get the same planner.

MILO locks the notes in the browser with AES-GCM before upload, using a key made from the password (PBKDF2). A second key made from the same password proves who the student is to the server. The password and the unlock key never leave the device. The cloud stores only the locked text (`m1:...`).

The hosted site serves the sync endpoints (`/api/account*` in `server.js`). It saves the locked text and a hashed password proof in the site's own database (`SYNC_DB`, Cloudflare D1 tables `milo_accounts` and `milo_sessions`). The tables are created by the worker on first use. Requests from other sites are refused. Sessions last 180 days. When a session ends, the app signs in again on its own with the saved password proof on that device.

**How a student turns it on:**
1. Open **Tools → Cloud sync**.
2. Type a name and a password you will remember, then press **Create account**.
3. On the other device (phone or PC), open the same site, go to **Tools → Cloud sync**, type the same name and password, then press **Sign in**. The planner loads from the account.
4. **Auto-sync** is on after sign-in. Changes upload after a short pause, and other devices get them on open.

Notes:
- Names are not private: anyone can see that a name is taken. The planner itself is locked, and a wrong password cannot open it.
- Tell students to use a password of a few words. A weak password can be guessed by anyone who gets the locked text.
- If a student forgets the password, nobody can unlock the cloud copy. Tell them to keep a backup file too.
- If both devices changed while offline, auto-sync does not overwrite. It asks the student to press **Sync now** to upload this device's planner, or sign out and in again to load the cloud copy.
- The GitHub Pages copy of MILO has no sync server. Sync works on the hosted site above.

## Deploying the hosted site
The site is published with Freebuff Sites. `deploy.json` lists `dist/` as the asset folder and `dist/server.js` as the worker.
After you edit app files, refresh the copy and deploy preview, then production:

```sh
rm -rf dist && mkdir -p dist && cp -r index.html app.js styles.css sw.js manifest.webmanifest README.md docs assets *.png server.js dist/
```

Site id, preview and production URLs are in `site.json`.

## Backup file
Everything stays on the device unless cloud sync is on. **Tools → Backup** moves data as a JSON file (Download backup / Restore backup).

Built by RootSpace Studio.
