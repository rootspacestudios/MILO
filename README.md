# MILO ✦

A fast, zero-friction study planner built by a student, for students. Works on PC and mobile.

**Live app:** https://rootspacestudios.github.io/MILO/

## What it does
- **3-second capture:** type `Maths: eigenvalues intro` to log a topic, or `physics lab report due friday 9am` to add a due. You do not need to write the subject in front — MILO reads the subject, date, time and "due" words from your text, shows a live preview of what it understood, and lets you Undo.
- **Starter templates:** B.Tech Sem 1, Pre-Med, Class 12 Science, B.Com / BBA Sem 1. Load one in a click, clear it in a click (with Undo).
- **Today card:** day streak, today's counts and spaced revision reminders (1, 3, 7, 14, 30 days)
- **Courses:** subject cards; tap one to open its to-dos and logged topics
- **To-do's:** week strip, times, overdue warnings, done list
- **Upcoming dues** sticky note
- **Study log:** filter topics by day, week, custom range or subject
- **Extras:** fill-in-the-blank quiz, insights, catch-up entry, backup file, optional cloud sync, and optional in-browser AI (hidden in Manage, needs WebGPU)
- Installable as an app; works offline after the first visit

## Cloud sync (optional, one-time setup by the site owner)
MILO locks your notes in the browser with AES-GCM before upload (key from your passphrase via PBKDF2). The cloud only stores locked text. The sync code is just a row name, not a secret.

1. Make a free project at https://supabase.com (free tier is enough).
2. In **SQL Editor**, run this script:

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

3. In **Project Settings → API**, copy the **Project URL** and the **anon public** key.
4. Paste them into `sync-config.js`:

```js
window.MILO_SYNC = window.MILO_SYNC || { url: 'https://YOUR-PROJECT.supabase.co', key: 'YOUR-ANON-PUBLIC-KEY' };
```

5. Deploy. Students then open **Manage → Cloud sync**, press **New code**, type a passphrase, press **Upload this device**. On the second device they type the same code and passphrase, press **Download from cloud**, and tick **Auto-sync**.

Notes:
- The anon key is public by design. Keep the RLS policies above, and tell students to use a passphrase of a few words. A weak passphrase can be guessed by anyone who reads the table.
- If a student forgets the passphrase, nobody can unlock the cloud copy. Tell them to keep a backup file too.
- Auto-sync uploads changes after a short pause. On open, it downloads when the cloud copy is newer and this device has no unsynced changes. If both changed, it does not overwrite; it asks the student to press **Download from cloud**.

## Backup file
Everything stays on the device unless cloud sync is on. **Manage → Download backup / Restore backup** moves data as a JSON file.

Built by RootSpace Studio.
