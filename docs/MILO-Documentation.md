# MILO Study Planner — Documentation

**Version:** 30 December 2026  
**Live app:** <https://milo-study-planner-xc1gp6.freebuff.site/>  
**Built by:** RootSpace Studio

This document has two parts.

- **Part 1 — Student guide:** how to use MILO, step by step.
- **Part 2 — Technical reference:** how MILO is built, how sync works, and how to maintain and deploy it.

The PDF copy of this document is at [`docs/MILO-Documentation.pdf`](MILO-Documentation.pdf).

---

## Contents

**Part 1 — Student guide**

1. What MILO is
2. Open, install and go offline
3. First start and the sample planner
4. Screen tour
5. Quick add — 3-second capture
6. Today card
7. Courses
8. To-do's
9. Upcoming dues
10. Study log
11. Quiz
12. Insights
13. Tools: sync, backup, recently deleted and erase
14. Avatar and signed-in state
15. Cloud sync — student guide
16. Data and privacy

**Part 2 — Technical reference**

17. How MILO is built
18. Repository layout
19. Data formats on the device
20. Code map (`app.js`)
21. Sync API reference
22. Client sync logic in detail
23. Sync storage (D1)
24. Development, build and deploy
25. Known limits and maintenance notes
26. Troubleshooting
27. Glossary
28. Document history

---

# Part 1 — Student guide

## 1. What MILO is

MILO is a study planner for students. It runs in a web browser on a PC or a phone. It can also be installed as an app. MILO is small and fast. It has no sign-up step: you can start typing at once.

MILO helps you do four things:

- **Capture work fast.** Type a topic or a to-do in one line. MILO finds the subject, date and time for you.
- **See what matters today.** A Today card shows your streak, today's counts and topics to revise.
- **Track courses and to-dos.** Courses hold their own topics and to-dos. A week strip shows to-dos by day.
- **Revise and check yourself.** MILO brings topics back after 1, 3, 7, 14 and 30 days. A quiz hides words in your notes.

By default, all data stays in the browser on your device. **Cloud sync** is an optional extra. It lets you use the same planner on more than one device.

## 2. Open, install and go offline

### Open MILO

Open this address in a current browser:

<https://milo-study-planner-xc1gp6.freebuff.site/>

MILO works on PC and on mobile. It does not need an app store.

### Install MILO as an app

1. Press **📲 Install app** in the top bar.
2. On Chrome or Edge for PC, the browser shows its own install prompt. Follow it.
3. On iPhone or iPad, open the site in Safari. Tap **Share**, then **Add to Home Screen**.
4. If the browser does not show an install prompt, press **📲 Install app** again. MILO shows a hint for your browser.

The Install app button hides after you install MILO. It also hides when MILO is already open as an installed app.

### Use MILO offline

After your first visit, MILO can open without an internet connection. The app files and cover images are stored in the browser cache for that purpose.

- Reading and editing your planner works offline.
- Cloud sync needs the internet. It waits until the device is online again, or until you press **Sync now**.
- To add MILO to a phone home screen, you need an internet connection for the first visit.

## 3. First start and the sample planner

When you open MILO for the first time, it loads a sample planner. The sample has a few topics and to-dos for subjects such as Maths, Physics, English and Computer Science. Use it to try the buttons.

- The sample planner is not saved to any account.
- **Tools → Erase all** clears the sample planner and starts with a clean planner.
- Your edits are saved in this browser straight away. You do not need a Save button.
- Data belongs to one browser on one device. A different browser, a different device or a private window starts with its own planner. Use cloud sync or a backup file to move data.

> **Tip:** Press **Tools → Backup** and then **Download backup** before you erase data or change devices.

## 4. Screen tour

The page is one long dashboard. From top to bottom:

| Area | What it is for |
| --- | --- |
| Top bar | The MILO logo, the account avatar when you are signed in, and the **Install app** button. |
| Quick add | The text bar for topics and to-dos. It also shows a live preview and the last reply with an Undo link. Type `Module > Topic` to put a topic in a module. |
| Today card | Greeting, date, day streak, today's counts and **Revise today**. |
| Upcoming dues | A sticky note with the next few open to-dos. |
| Courses | Your course cards. Press **＋** to add a course. Press a card to open it. |
| To-do's | A week strip, week arrows, day filter and the list of to-dos. |
| Study log | Your logged topics, with period and subject filters. |
| Quiz | Fill-in-the-blank questions made from your topic notes. |
| Insights | Six summary numbers about your study. |
| Tools | A card for each tool: **Quiz**, **Insights**, **Cloud sync**, **Backup**, **Recently deleted**, **Add a missed topic** and **Erase all**. Press a card to open it. |
| Footer | A short note about data, backup and install. |

On a narrow screen, the page becomes one column. A round teal **＋** button sits at the bottom right. It scrolls up to Quick add and puts the cursor in the text bar. This round button is hidden on wide screens.

All **Tools** cards are closed at first. Press a card to open it. An open card takes the full width of the grid. Press the card again to close it.

## 5. Quick add — 3-second capture

This is the main way to add work.

1. Go to the Quick add bar at the top. On a keyboard, press `/` to jump to it from anywhere on the page.
2. Type one line, or press one of the **Try** examples to fill the bar.
3. Look at the line under the bar. It starts with **MILO reads:** and shows the type, subject, date and time MILO understood. If you typed more than one line, it shows `+N more line(s)`.
4. Press **Add** or press `Enter`.
5. Read the reply under the bar. It says how many topics and to-dos were added, and how many duplicates were skipped.
6. If you made a mistake, press **Undo** in the reply. The Undo link stays for 12 seconds.

Examples:

| You type | MILO reads it as |
| --- | --- |
| `Maths: eigenvalues intro` | A **topic** for Maths, today. The saved topic text is `eigenvalues intro`. |
| `Maths: Algebra > eigenvalues intro` | A **topic** for Maths in the **Algebra** module, today. The saved topic text is `eigenvalues intro`. |
| `physics lab report due friday 9am` | A **to-do** for Physics, next Friday at 09:00. The saved text is the whole line. |
| `mitosis quiz monday 10am` | A **to-do** for Biology, Monday at 10:00. |
| `history essay due in 5 days` | A **to-do** for History, 5 days from today, with no time. |

### 5.1 How MILO decides: topic or to-do?

A line becomes a **to-do** if either of these is true:

- It has a due word. Examples: `due`, `deadline`, `submit`, `submission`, `turn in`, `hand in`, `upload`, `assignment`, `homework`, `hw`, `exam`, `test`, `quiz`, `viva`, `problem set`, `practical`, `lab record`, `practical record`.
- It has a date that is not today.

Otherwise, MILO logs it as a **topic** for today.

A to-do with no date gets the date **No date set**. MILO shows it in To-do's when **All dues** is selected, and at the end of the open to-dos.

### 5.2 How MILO finds the subject

MILO tries these steps in order:

1. **A subject in front.** Write `Subject: text`. The part before the colon must be short: 1 to 32 characters and up to 4 words. It must start with a letter, and it must not be an action word such as `read`, `write`, `finish` or `due`. The subject part is removed from the saved text.
2. **A course you already have.** MILO looks for an existing course name in the line. The longest match wins.
3. **A built-in keyword.** MILO knows common words for school subjects. For example, `mitosis` points to Biology, `eigen` points to Maths and `macbeth` points to English. If a subject from the list fits, MILO uses your course with a similar name when one exists.
4. **General.** If nothing matches, the subject is General.

If you add a course called `Maths`, a line like `maths: integration` joins that same course, even if you typed `maths` or `MATHS`. Subject names are matched without regard to case.

### 5.3 Modules in topics

A module is an optional group inside a course. For example, the course `Maths` can have a module `Algebra` with topics under it.

- **In Quick add:** write the module in front of the topic, with `>` between them. For example: `Maths: Algebra > eigenvalues intro`. The subject is `Maths`, the module is `Algebra`, and the saved topic text is `eigenvalues intro`. The preview under the bar shows `MILO reads: Topic · Maths · Algebra · today`.
- **In a course:** the **Add** box has a **Module** field next to the text box. It is optional. You can also type `Algebra > eigenvalues intro` in the text box.
- **In Tools → Add a missed topic:** type the module in the **Module** field. It is optional.
- A to-do never has a module. A line with a due word or a future date is a to-do, so MILO does not read a module from it.
- If you do not write a module, the topic has no module. MILO does not guess one.
- The module is only a label on the topic. You make a module by typing its name. There is no separate module list.
- MILO groups topics by the exact module text. `Algebra` and `algebra` make two groups.

### 5.4 Dates MILO understands

Dates are read without regard to case. Commas are ignored.

- `today`, `tonight`, `tomorrow`, `tmrw`, `day after tomorrow`
- `in 5 days`, `in two weeks`, `in 1 month` (a month counts as 30 days)
- `next week` (+7 days), `next month` (+30 days), `weekend` (the coming Saturday, or today if today is Saturday or Sunday)
- Weekday names: `monday` to `sunday`, with short forms like `mon` or `fri`. You can put `next`, `this`, `coming`, `on` or `by` in front. A plain weekday name gives the next such day. If today is that weekday, it gives the day 7 days later.
- `5 Jan`, `5th January`, `Jan 5`, `January 5th`. With no year, MILO uses this year. If that date has already passed, it uses next year.
- `12/01` or `12/01/2027` (month/day/year, with an optional year)
- `2027-01-12` (year-month-day)

### 5.5 Times MILO understands

- `9am`, `9:30pm`, `12am`, `12pm`
- `at 14:00`, `@ 9`, `at 21:30`

MILO saves times in 24-hour form, such as `09:00` or `21:30`. A time is shown on to-dos only when the to-do has a date.

### 5.6 Several lines at once

You can paste or type more than one line.

- Each non-empty line becomes its own item.
- A subject written in front applies to following lines too, until a new subject appears. For example, `Maths:` on line 1 and two lines under it make two Maths items.
- A leading bullet such as `-`, `*` or `•` is removed from the saved text.
- The preview under the bar shows only the first line, plus the count of extra lines.

### 5.7 Duplicates and Undo

MILO skips a duplicate instead of adding it twice.

- A topic is a duplicate when the subject, topic text and date are the same as an existing topic.
- A to-do is a duplicate when the subject, task text and date are the same as an **open** to-do. A completed to-do does not block a new one.

The reply counts skipped duplicates. If you add a to-do by mistake, delete it with the 🗑️ button in its row. **Undo** in the reply restores the planner to the state before the last Quick add or Add course action.

## 6. Today card

The Today card sits on the left under Quick add. It shows:

- **Greeting and date.** Good morning, Good afternoon or Good evening, and today's date.
- **Day streak.** The number of days in a row with at least one logged topic. MILO counts back from today. If you have not logged a topic today yet, it counts back from yesterday.
- **Topics today.** How many topics you logged today.
- **Due count.** The number of open to-dos that are due today, plus open to-dos that are overdue. The small label says `due today` when none are late. If some are late, the label says how many are overdue.
- **Revise today.** Up to 6 topics that you logged exactly 1, 3, 7, 14 or 30 days ago. The newest come first. This list is a reminder only. Mark the revision as done by logging the topic again or by reviewing your notes.

Spaced revision runs on its own. You do not need to turn it on.

## 7. Courses

The Course section shows one card for each course. A course exists if you added it with **＋**, or if any topic or to-do uses that subject name. Courses are sorted from A to Z. The count above the cards shows how many courses there are.

### 7.1 Add a course

1. Press the **＋** button next to the Courses heading.
2. Type a course name, up to 60 characters. For example: `Maths`.
3. Press **Add**, or press `Enter`. Press **Cancel** to close the form.
4. MILO shows a reply: `Course "Maths" added. Open it to add topics and to-dos.` You can press **Undo** in that reply for 12 seconds.

You cannot add a name that already exists as a course or subject, even with different capital letters. MILO then says: `Course "Maths" already exists.` An empty name is not added.

### 7.2 Read a course card

Each card has a cover picture, the course name, and two tags:

- **Topics tag:** how many topics are logged for this course.
- **Due tag:** the state of its next dated to-do. It shows `Overdue` (red), `Due today` or `Due tomorrow` (amber), or `Due <date>`. If the course has only undated open to-dos, the tag shows `N to-do(s)`.

The cover picture comes from the course name. Names with words like maths, physics, English, computing, biology or history get a matching photo. Other names get a coloured tile with an emoji.

### 7.3 Open a course

Press a course card. A sheet opens with:

- The course name and its counts: topics and pending to-dos.
- **Remove course**.
- An **Add** box for this course. Type a topic or a due in the same way as Quick add. MILO reads dates, times and due words in the same way. The subject is always this course, even if you do not type it. If you type this course name and a colon in front, MILO removes that prefix from the saved text.
- A **Module** field next to the Add text box. It is optional. Type a module name to put the new topic in that module. You can also type `Module > Topic` in the text box. A to-do never gets a module. See section 5.3.
- A **To-dos** list. Press the square to mark a to-do done or not done. Press 🗑️ to delete it.
- A **Topics logged** list, grouped by module. Topics without a module come first. Then each module shows its name, its topic count and its topics. Press 🗑️ to delete a topic.

Close the sheet with **✕**, by pressing the dark area outside it, or by pressing `Esc`.

**Remove course** deletes the course and all of its topics and to-dos, including completed to-dos. If the course has any items, MILO asks you to confirm first. The removed items go to the **Recently deleted** card in **Tools**, so you can restore them for 30 days. See section 13.4.

## 8. To-do's

The To-do's section lists your to-dos. It has two parts: the week strip and the list.

### 8.1 Week strip

- The strip shows Monday to Sunday of one week. The current day is marked **today**.
- Each day shows a small number: how many **open** to-dos have that date.
- Press `‹` and `›` to move one week back or forward. Press **Today** to return to this week.
- The label above the strip shows the month and year of that week.
- Press a day to show only the to-dos for that day. Press it again, or press **All dues** or **Show all**, to return to the full list.
- When a day is selected, the list shows open and done to-dos for that day. Overdue and undated to-dos are not part of a day view.

### 8.2 All dues

With **All dues** selected, the list shows:

1. **Open to-dos**, sorted by date. Undated to-dos come last.
2. **Completed** to-dos, newest first. Up to 12 are shown.

Each row has:

- A square button to mark the to-do done or not done. A ✓ means done.
- The task text.
- A subject tag. Press the tag to open that course.
- The due label and date, with the time when one is set. For example: `Due today`, `Due tomorrow`, `Due in 3 days`, `In 12 days`, `Overdue by 2 days` or `No date set`.
- A 🗑️ button to delete the to-do.

Completed to-dos move to the Completed list. To see a completed to-do in a day view, select its day.

## 9. Upcoming dues

The Upcoming dues sticky note is under the Today card. It shows the first 4 open to-dos, in the same date order as To-do's: earliest first, undated last.

- Press ✅ to mark a to-do done. It leaves the sticky note.
- Press 🗑️ to delete it.
- If there are more than 4 open to-dos, the note says `+N more in To-do's →`. Scroll to the To-do's section for the full list.

## 10. Study log

The Study log lists your logged topics. Use it to look back at what you studied.

1. Choose a period:
   - **Today**
   - **This week (Mon – Sun)**: Monday to Sunday of the current week
   - **Custom range**: pick a From date and a To date. If From is later than To, MILO swaps them.
2. Choose a subject. **All subjects** shows every subject. The list is sorted by date, newest first.
3. Read the count next to the heading.
4. Each row shows the subject tag, the module tag when the topic has a module, the topic text, the date and a 🗑️ delete button. Press the subject tag to open that course.

To log a topic for an earlier date, use **Tools → Add a missed topic**. The Study log itself does not have an add button.

## 11. Quiz

Open **Tools → Quiz** to make a quiz from your own topic notes.

1. Press **Make fill-in-the-blank quiz**.
2. MILO picks up to 5 random topics. A topic can be used if it has at least 3 words and at least one word with 6 or more letters.
3. In each question, MILO hides the longest such word and shows a blank line.
4. Type the missing word in each answer box. Capital letters do not matter.
5. Press **Check answers**. A correct answer gets ✓. A wrong answer shows the correct word.

The score, such as `Quiz score: 3/5`, appears in the reply line under the Quick add bar. If you have no topic that is long enough, MILO tells you to log some longer notes first. Each press of **Make fill-in-the-blank quiz** makes a new set of questions.

## 12. Insights

Open **Tools → Insights** to see six numbers:

| Number | Meaning |
| --- | --- |
| Topics logged | All topics in the planner. |
| Subjects | All courses, including subjects that come from topics and to-dos. |
| Pending dues | Open to-dos. If some are overdue, the label adds the overdue count. |
| Dues completed | To-dos marked done. |
| Topics this week | Topics with a date in this Monday-to-Sunday week. |
| Day streak | The same streak as the Today card. |

## 13. Tools: sync, backup, recently deleted and erase

The **Tools** section at the bottom of the page has one clean card for each tool. From left to right and top to bottom:

| Card | What it holds |
| --- | --- |
| **🧪 Quiz** | The fill-in-the-blank quiz. See section 11. |
| **📊 Insights** | The six study numbers. See section 12. |
| **☁️ Cloud sync** | Account sign in, Create account, Auto-sync, Sync now and Sign out. See section 15. |
| **💾 Backup** | Download backup and Restore backup. Sections 13.1 and 13.2. |
| **🗑️ Recently deleted** | Deleted topics, to-dos and courses that you can restore. The card shows a count tag when the list is not empty. Section 13.4. |
| **➕ Add a missed topic** | The catch-up form. Section 13.3. |
| **🧹 Erase all** | The erase button and its warning. Section 13.5. |

The cards sit in two columns on a wide screen and in one column on a phone. Press a card to open it. The open card spans the full width. Press it again to close it.

### 13.1 Download backup

Press **⬇️ Download backup**. The browser downloads a file named `milo_backup_YYYY-MM-DD.json`. The file holds your topics, to-dos, courses and Recently deleted list.

- The backup file is plain JSON. It is not locked or encrypted. Keep it in a safe place.
- It does not hold your password, account name or sync session.
- Keep a backup even when cloud sync is on.

### 13.2 Restore backup

Press **⬆️ Restore backup**, then pick a backup file.

- MILO checks that the file has a list of topics and a list of to-dos. If not, it says: `That file is not a MILO backup.`
- A good file **replaces** the planner on this device. It does not merge with the current planner.
- If auto-sync is on, MILO uploads the restored planner to your account after a short pause. This replaces the cloud copy too.

### 13.3 Add a missed topic

Use this form to log a topic for an earlier day.

- **Date:** today at first. Pick another date if you need to.
- **Subject:** the course to file the topic under. If you leave it empty, MILO uses `General`.
- **Module:** an optional group name for the topic. If you leave it empty, the topic has no module.
- **Topic:** the text of the topic. A topic is required.
- Press **Save**. A duplicate topic for the same subject and date is not saved again.

This form adds a **topic**, not a to-do. For a missed to-do, use Quick add with a due word and the date you want.

### 13.4 Recently deleted

When you delete a topic, a to-do or a course, MILO moves it to the **Recently deleted** card in **Tools**. It does not erase it at once.

- MILO keeps up to 30 deleted items for 30 days. Older items are removed on the next page load.
- A deleted course is one entry. It keeps the course name, its topics and its to-dos. **Restore** brings all of them back.
- Each row shows the type, the subject and text, the module or date, and the delete time.
- Press **↩ Restore** to bring the item back. A restored item gets a new id and keeps its original date and fields.
- Press **Empty list** to remove all deleted items for good. MILO asks you to confirm first.
- **Erase all** also empties Recently deleted.
- A backup file and cloud sync include the Recently deleted list.

### 13.5 Erase all

Press **Erase all** to clear the planner on this device. MILO asks you to confirm first. Erase all removes all topics, to-dos and courses, and empties Recently deleted. It cannot be undone unless you have a backup.

> **Warning:** If auto-sync is on, the empty planner is uploaded after a short pause and replaces your cloud copy too. Download a backup first.

## 14. Avatar and signed-in state

When you are signed in to cloud sync, MILO shows an account avatar in the top bar, next to **Install app**.

- The avatar is a dark rounded square with the first letter of your account name in white.
- Hover over it or read its label to see `Signed in as <name>`.
- Press the avatar. MILO opens the **Cloud sync** card in **Tools** and scrolls to it.
- When you sign out, the avatar hides. It is not shown when you are signed out.

## 15. Cloud sync — student guide

Cloud sync keeps one planner in your account. You can use it on a PC and a phone, or on two browsers.

> Cloud sync works on the hosted site at <https://milo-study-planner-xc1gp6.freebuff.site/>. A copy of MILO that has no sync server, such as GitHub Pages or a plain static server, cannot sync. The app tells you: `Cloud sync is not switched on for this copy of MILO. Open the hosted MILO site to use sync.`

### 15.1 What you need

- The hosted MILO address, opened over HTTPS.
- An account name: 3 to 20 characters. Use lower-case letters, numbers and `_` only. No spaces. Example: `aarav_2026`. MILO changes capital letters to lower case.
- A password: 8 or more characters. Use a few words that you will remember. Example: `calm-otter-green-lamp`.
- No email address is needed.

### 15.2 Create an account

Do this on the device that already has your planner, or on a new device.

1. Open **Tools → Cloud sync**.
2. Type your name in `Name (e.g. aarav_2026)`.
3. Type your password in `Password (8+ characters)`.
4. Press **Create account**.
5. If this device shows the sample planner, MILO asks: `This device still shows the sample planner. Upload it as your own planner?` Press OK to upload it, or Cancel to stop.
6. When it works, the status line says `Account made ✓ Uploaded this device's planner · <date and time>` or `Account made ✓ Planner loaded from your account · <date and time>`.
7. **Auto-sync** is now on, and the avatar shows in the top bar.

If the name is already used, MILO says so. Sign in with that name instead, or pick another name. The name belongs to one password.

### 15.3 Sign in on your other device

1. Open the same hosted MILO address on the other device.
2. Open **Tools → Cloud sync**.
3. Type the **same name** and the **same password**. Use the same case for the password. The name can be typed in any case.
4. Press **Sign in**.
5. If the account has a saved planner, and this device also has real planner data, MILO asks: `Signing in as <name> replaces the planner on this device with the planner saved in your account. Continue?` Press OK to load the cloud planner. Press Cancel to stop; nothing changes.
6. When it works, the status line says `Signed in ✓ Planner loaded from your account · <date and time>`. The planner on this device is now the account planner. **Auto-sync** is on.

If the account has no saved planner yet, signing in uploads this device's planner. If this device shows the sample planner, MILO asks first. If two devices have different local planners, only one can be uploaded. Sign out or cancel first if you want to keep the other device's planner.

### 15.4 Auto-sync and Sync now

- **Auto-sync this device** is a checkbox in the Cloud sync area. It is on after you sign in.
- With auto-sync on, a change uploads after a short pause of about 2 seconds. The status line shows `Synced ✓ · <date and time>`.
- When you open MILO on a signed-in device, it checks the cloud after about 0.7 seconds. If the cloud copy is newer and this device has no unsaved changes, MILO loads it and shows `Updated from cloud ✓ · <date and time>`.
- MILO also checks the cloud when the device comes back online, or when you turn auto-sync on.
- Press **Sync now** at any time to check and sync at once. This works even when auto-sync is off.
- It does not merge two planners. The device that saves last wins, and conflict checks below protect you from silent loss.

### 15.5 When two devices changed the planner

Sometimes two devices change the planner while one is offline.

- If the cloud copy is newer than this device's last sync, and this device has no new changes, MILO loads the cloud copy on its next check.
- If this device has new changes and the cloud copy is also newer than this device's planner, auto-sync does not overwrite either copy. It shows: `The cloud copy is newer than this device. Press Sync now to upload this device's planner instead.`
- Press **Sync now**. MILO asks: `The cloud has newer changes. Replace them with this device's planner?` Press OK to upload this device's planner and replace the cloud copy. Press Cancel to keep the cloud copy.
- To load the cloud copy on this device instead, press **Sign out**, then **Sign in** again with the same name and password. Signing in loads the cloud copy after your confirmation.

### 15.6 Sign out and use another account

Press **Sign out**. MILO asks: `Sign out on this device? Your planner stays here. Your cloud copy stays in your account.`

- The planner stays in this browser. The avatar hides. Auto-sync stops on this device.
- The cloud copy stays in your account. You can sign in again later.
- Your name stays in the name box so you can sign in again more easily. Your password is not saved.
- To use another account, sign out, then sign in with the other name and password. Signing in replaces this device's planner with that account's planner after your confirmation. Download a backup first if you want to keep this device's planner.

### 15.7 Important notes

- **Names are not secret.** Anyone can find out that a name is taken. The planner text is locked, and a wrong password cannot open it.
- **Keep your password safe.** MILO has no password reset. If you forget the password, nobody can unlock the cloud copy. Make a new account with a new name, or use a backup file on this device.
- **Use a strong password.** A short or common password can be guessed by anyone who gets the locked cloud text. A few unrelated words are good.
- **Keep a backup file too.** A backup file restores your planner on this device even without the cloud.
- **Signing in on a new device downloads the cloud copy.** It replaces what is on that device. MILO asks first if that device has a planner with items.
- **An empty cloud copy can be overwritten.** If an account has no saved planner yet, signing in uploads this device's planner. This is how you start an account from an existing planner.
- **One planner per account.** MILO does not merge two planners. See section 15.5 for the conflict choices.
- **Size limit.** The locked planner on the server can be at most 400,000 characters. A very large planner is refused with `This planner is too large to sync.` Delete old items or keep fewer to-dos.
- **No account deletion or password reset in the app.** To stop using an account, sign out and stop using it. Create a new name if you need a fresh start.

## 16. Data and privacy

### 16.1 Where your data lives

| Data | Where it is kept |
| --- | --- |
| Topics, to-dos, courses, Recently deleted | In this browser's local storage on this device. If cloud sync is on, also in your account as locked text. |
| Account name | In this browser, and on the sync server. |
| Password | Never sent to the server. It is used only in your browser to make two keys and is not stored by MILO. |
| Unlock key | In this browser only, while you are signed in. It never goes to the server. |
| Password proof (verifier) | In this browser while signed in. Sent to the server at sign-up and sign-in. The server stores only a hash of it. |
| Session token | In this browser while signed in. The server stores only a hash of it. A sign-out removes both. |
| Backup file | In your Downloads folder (or wherever you save it). It is plain JSON and is not encrypted. |

### 16.2 How the lock works, in plain words

1. Your password and name make two separate keys in your browser. One key is the **unlock key** for your notes. The other is the **verifier**, which proves to the server that you know the password.
2. Before upload, MILO locks the planner text with the unlock key. Only locked text leaves the device. The server stores the locked text.
3. When you sign in on another device, the same name and password make the same unlock key there. That device can open the locked text.
4. The server checks the verifier to decide if a sign-in is allowed. It never receives the password or the unlock key.
5. Anyone who reads the locked text without the password sees only scrambled data. A weak password can still be guessed. Use a few words.

The exact algorithms, formats and limits are in Part 2.

---

# Part 2 — Technical reference

## 17. How MILO is built

MILO is a static single-page app plus one small worker.

- **Front end:** `index.html`, `styles.css` and `app.js`. It uses plain HTML, CSS and JavaScript. There is no framework, no bundler, no build step and no npm dependency.
- **Browser storage:** `localStorage` for the planner and the sync account. A service worker and the Cache API store the app files for offline use.
- **Browser crypto:** the Web Crypto API makes the keys and locks the planner.
- **Server:** `server.js` is a Cloudflare Worker in ES module form. It serves the static files through `env.ASSETS` and answers the `/api/account*` routes. It uses a D1 database binding called `SYNC_DB`.
- **Hosting:** the site is published with Freebuff Sites from the `dist/` folder. `deploy.json` names `dist/server.js` as the worker and `dist` as the asset folder. `site.json` holds the site id and the preview and production URLs.
- **Offline behaviour:** `sw.js` serves cached files when the network fails. Requests under `/api/` always go to the network and are never cached.

```text
Browser (app.js)                         Worker (server.js)              D1 (SYNC_DB)
---------------                          ------------------              -------------
localStorage: milo_v3       planner
localStorage: milo_sync_v1  account  ──HTTPS JSON──▶  /api/account*  ──SQL──▶ milo_accounts
seal/unseal planner with AES-GCM key              verifier hash + blob       milo_sessions
(key never leaves the browser)
```

There is no email service, analytics, ads, third-party script or CDN. The app does not load anything from another origin.

## 18. Repository layout

| Path | Purpose |
| --- | --- |
| `index.html` | The page shell: top bar, cards, Tools cards, course sheet, fallback text fields. |
| `styles.css` | All styles, including the mobile layout and the round `＋` button. |
| `app.js` | All app logic: parsing, rendering, events, quiz, backup, sync, install. |
| `sw.js` | Service worker. Cache name `milo-v4-11`; shell file list; offline fallback. |
| `manifest.webmanifest` | App name, colours and icons for install. `display: standalone`. |
| `server.js` | Worker: static asset fallback plus account sync API. |
| `assets/` | Seven cover photos: `cover.jpg`, `cover-math.jpg`, `cover-physics.jpg`, `cover-lit.jpg`, `cover-cs.jpg`, `cover-bio.jpg`, `cover-history.jpg`. |
| `milo-logo.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | Logo and app icons. |
| `deploy.json` | Freebuff Sites deploy manifest: entrypoint `server.js`, ESM module `dist/server.js`, assets folder `dist`. |
| `site.json` | Site id, preview URL and production URL. |
| `README.md` | Short project summary and quick links. |
| `docs/MILO-Documentation.md` | This document. |
| `docs/MILO-Documentation.pdf` | PDF copy of this document. |
| `dist/` | Build output: a copy of the app files. Not in git. Rebuilt before each deploy. |

## 19. Data formats on the device

### 19.1 Planner: `localStorage["milo_v3"]`

```json
{
  "topics": [
    { "id": 9, "s": "Maths", "t": "Eigenvalues intro", "d": "2026-12-28", "m": "Algebra" }
  ],
  "dues": [
    { "id": 10, "s": "Physics", "t": "Lab report due friday 9am", "d": "2027-01-01", "tm": "09:00", "done": false }
  ],
  "courses": ["Maths", "Physics"],
  "trash": [
    { "id": 12, "at": 1798438000000, "k": "topic", "s": "Maths", "t": "Old note", "d": "2026-12-27", "item": { "id": 8, "s": "Maths", "t": "Old note", "d": "2026-12-27" } }
  ],
  "nid": 13,
  "at": 1798438000000
}
```

| Field | Type | Notes |
| --- | --- | --- |
| `topics[].id` | number | Unique across topics and dues. |
| `topics[].s` | string | Subject (course) name. |
| `topics[].t` | string | Topic text. |
| `topics[].m` | string, optional | Module name inside the course. Only when the topic has a module. |
| `topics[].d` | string | Date as `YYYY-MM-DD`. Topics have no time. |
| `dues[].id` | number | Unique across topics and dues. |
| `dues[].s` | string | Subject (course) name. |
| `dues[].t` | string | Task text. |
| `dues[].d` | string | Date as `YYYY-MM-DD`, or `"TBD"` for no date. |
| `dues[].tm` | string, optional | Time as 24-hour `HH:MM`. Only when a time was typed. |
| `dues[].done` | boolean | `true` when completed. |
| `courses` | string[] | Names added with **＋**. Subjects that only come from topics or dues are not stored here. |
| `trash` | object[] | Recently deleted items, newest first. Each entry has `id`, `at` (delete time in ms), `k` (`"topic"`, `"due"` or `"course"`), `s`, `t` and `item`. A course entry also has `inCourses`, and its `item` is `{ topics, dues }`. |
| `nid` | number | Next id to give to a new topic or to-do. |
| `at` | number, optional | Time of the last local change in milliseconds since 1970. Used by sync to detect unsaved changes. |
| `sample` | boolean, optional | `true` on the built-in example planner. Removed when the planner is uploaded or a backup is restored, or when data is erased. |

On load, `fixNid()` makes the shape safe: missing `topics`, `dues`, `courses` and `trash` become empty lists, non-string or empty course names are dropped, empty or non-text `topics[].m` values are removed, `trash` entries older than 30 days or past the first 30 are removed, and `nid` is raised above the largest existing id (including `trash` ids). If stored data has no `topics` array or no `dues` array, the sample planner is loaded. A second load in the same browser keeps the stored planner. The browser date is local time, and `YYYY-MM-DD` strings are built from local date parts.

### 19.2 Sync account: `localStorage["milo_sync_v1"]`

```json
{
  "user": "aarav_2026",
  "token": "<session token>",
  "key": "<base64url 32-byte AES-GCM key>",
  "verifier": "<base64url 32-byte password proof>",
  "auto": true,
  "last": 1798438000000
}
```

| Field | Notes |
| --- | --- |
| `user` | Lower-case account name. |
| `token` | Bearer token for `/api/account`. |
| `key` | Unlock key. It is made from the password in the browser and never sent to the server. |
| `verifier` | Password proof. It is sent at sign-up and sign-in, and used for silent sign-in when a session ends. |
| `auto` | `true` when Auto-sync is on. |
| `last` | Time of the last successful sync in milliseconds. `0` right after sign-in, before the first sync. |

The object is read at start-up only if `user`, `token`, `key` and `verifier` are all present. **Sign out** replaces it with an empty object and saves it, which removes the key and token from this browser. The planner in `milo_v3` stays.

### 19.3 Backup file

A backup is a copy of the `milo_v3` object as JSON. The file name is `milo_backup_YYYY-MM-DD.json`. A restore accepts any JSON object with a `topics` array and a `dues` array. It replaces `db`, removes `sample`, runs `fixNid()`, saves and renders.

## 20. Code map (`app.js`)

`app.js` is about 930 lines, in one file. The main parts are:

| Part | What it does |
| --- | --- |
| Top-level helpers | `$`, `esc`, `normMod`, date helpers (`iso`, `today`, `addDays`, `diff`, `fmtD`, `longD`, `fmtStamp`), and the constants `KEY = 'milo_v3'` and `SYNC_KEY = 'milo_sync_v1'`. |
| Load and save | Reads `milo_v3`, falls back to `sampleData()`, runs `fixNid()`, and defines `save()`. `save()` sets `db.at`, writes to local storage, and calls `schedulePush()`. |
| Parsing | `parseDate`, `parseTime`, `SUBJECT_WORDS`, `looksLikeSubject`, `inferSubject`, `readLines`. |
| Add items | `handle(text, forcedSubj, forcedMod)`, `addTopic(subj, topic, date, mod)`, `addDue`, `canonSubj`. These apply duplicate checks and return the reply text. |
| Covers | `COVER_RULES` maps subject words to photo files. `coverHTML()` falls back to one of 8 coloured emoji tiles. |
| Render | `renderToday`, `renderSticky`, `renderCourses`, `renderTodos`, `renderSlate`, `renderStats`, `render`, plus `renderCourse` for the sheet and `openCourse` / `closeCourse`. |
| Events | One `submit` listener, one `click` listener that reads `data-a` actions, a `keydown` listener for `Esc` and `/`, and handlers for the add-course form, the quick-add preview, the round `＋` button and the filters. |
| Quiz | `#mq` click handler and the inline `#cq` check handler. |
| Tools | The Tools cards use one `details`/`summary` pattern. Handlers for catch-up, backup, restore, Recently deleted (`renderTrash`, `trashPush`), erase, and the avatar (opens the Cloud sync card). |
| Cloud sync | Keys (`deriveBits`, `makeKeys`), seal/open (`seal`, `openSeal`), network (`acct`, `acctAuthed`, `acctErr`, `errText`), UI (`syncUI`), sync (`pushCloud`, `pullCloud`, `syncNow`, `schedulePush`, `accountEnter`), and button handlers for sign in, create account, sync now, auto-sync, sign out and the avatar. |
| Install and start | Install prompt handling, service worker registration, the `online` listener, and start-up calls: `syncUI()`, `render()`, then `setTimeout(autoSyncStart, 700)`. |

The HTML uses `data-a` action names for clicks: `done`, `undone`, `deld`, `delt`, `course`, `closemodal`, `day`, `dayall`, `wprev`, `wnext`, `wtoday`, `delcourse` and `undo`. When you add a new button that changes data, add its action to the click handler and call `save()` and `render()`.

Per-course covers:

| Subject name matches | Photo |
| --- | --- |
| maths, algebra, calculus, statistics, geometry, trigonometry, numerical, account | `assets/cover-math.jpg` |
| physics, mechanics, optics, astronomy, electric, thermo, graphics, drawing | `assets/cover-physics.jpg` |
| English, literature, reading, writing, poetry, essay, language, philosophy, communication | `assets/cover-lit.jpg` |
| computer, CS, program, code, coding, software, algorithm, data, AI, web, Python, Java | `assets/cover-cs.jpg` |
| bio, chemistry, science, lab, medical, nursing, anatomy, environment | `assets/cover-bio.jpg` |
| history, geography, politics, civics, social, law, economics, business, management | `assets/cover-history.jpg` |

If no pattern matches, `coverHTML()` picks a coloured tile and emoji from a hash of the name. `assets/cover.jpg` is the page cover at the top of the app.

## 21. Sync API reference

All routes live under `/api/account`. The worker checks the path prefix and sends matching requests to `handleAccount()`. Every other request goes to `env.ASSETS.fetch(request)`.

General rules:

- Request and response bodies are JSON, except an empty body is allowed on sign-out.
- Responses have `Content-Type: application/json; charset=utf-8` and `Cache-Control: no-store`.
- If the request has an `Origin` header and it does not match the URL's own origin, the answer is `403 {"error":"cross-origin request refused"}`. A request with no `Origin` header is allowed. This check is not a login; the token is.
- If the `SYNC_DB` binding is missing, every route returns `503 {"error":"sync storage is not ready"}`.
- An unknown sub-path, or the wrong method for a known path, returns `404 {"error":"not found"}`.
- An unexpected database error returns `500 {"error":"storage error"}`.
- Errors are returned as `{"error":"<short code>"}`. The app turns them into friendly messages (see `errText` in section 26).
- `user` is trimmed and converted to lower case before checks. Name rule: `^[a-z0-9_]{3,20}$`.

### 21.1 Endpoint summary

| Method and path | Auth | Body | Success | Main errors |
| --- | --- | --- | --- | --- |
| `POST /api/account/signup` | None | `{ "user", "verifier" }` | `200 { "ok": true, "user", "token" }` | `400` bad name or bad verifier; `409` name taken |
| `POST /api/account/signin` | None | `{ "user", "verifier" }` | `200 { "ok": true, "user", "token" }` | `401` wrong |
| `POST /api/account/signout` | Bearer token | None | `200 { "ok": true }` | Always success if the database is present |
| `GET /api/account` | Bearer token | None | `200 { "user", "blob", "updated_at" }` | `401` sign in |
| `PUT /api/account` | Bearer token | `{ "blob", "updated_at" }` | `200 { "ok": true, "updated_at" }` | `400` bad json, bad blob or bad time; `401`; `413` planner too large |

### 21.2 POST `/api/account/signup`

```json
{ "user": "aarav_2026", "verifier": "base64url-of-32-byte-verifier" }
```

Checks:

- Name must match `^[a-z0-9_]{3,20}$`; otherwise `400 {"error":"bad name"}`.
- Verifier must match `^[A-Za-z0-9_-]{16,128}$`; otherwise `400 {"error":"bad verifier"}`.
- The verifier is sent by the client as a base64url string of 32 bytes, which is 43 characters.
- The server hashes the verifier with SHA-256 and stores the hash, not the verifier.
- If the name exists, `409 {"error":"name taken"}`. The insert also catches a unique-key race and returns `409`.
- On success, a session is made and returned. The new row has `blob = NULL` and `updated_at = 0`.

```json
{ "ok": true, "user": "aarav_2026", "token": "base64url-session-token" }
```

### 21.3 POST `/api/account/signin`

- Body is `{ "user": "aarav_2026", "verifier": "..." }`.
- A bad name or verifier format returns `401 {"error":"wrong"}`. It does not say which part is wrong.
- The server hashes the verifier and compares it to the stored hash in constant time (`safeEqual`).
- An unknown name and a wrong verifier both return `401 {"error":"wrong"}`.
- On success, a new session is made; the account's existing sessions are not removed.

### 21.4 POST `/api/account/signout`

- The `Authorization: Bearer <token>` header is optional here.
- If a token is present, its hash is used to delete the matching session row.
- The answer is `200 {"ok": true}`, even when the token is missing, invalid or already gone.

### 21.5 GET `/api/account`

- Needs `Authorization: Bearer <token>`.
- An unknown, expired or missing session returns `401 {"error":"sign in"}`. An expired row is deleted when it is presented.
- On success:

```json
{
  "user": "aarav_2026",
  "blob": "m1:base64url-iv-and-ciphertext",
  "updated_at": 1798438000000
}
```

An account with no uploaded planner returns `"blob": ""` and `"updated_at": 0`. Note that `updated_at` is set by the client in the PUT body, not by the server clock.

### 21.6 PUT `/api/account`

```json
{ "blob": "m1:base64url-iv-and-ciphertext", "updated_at": 1798438000000 }
```

Checks, in order:

1. If the request has `Content-Length` greater than `400200`, answer `413 {"error":"planner too large"}`.
2. Bad JSON: `400 {"error":"bad json"}`.
3. `blob` must match `^m1:[A-Za-z0-9_-]{16,}$` and be at most 400,000 characters. Otherwise `400 {"error":"bad blob"}`.
4. `updated_at` must be a whole number from `1600000000000` to `9999999999999` (milliseconds since 1970). Otherwise `400 {"error":"bad time"}`.
5. The row for the signed-in user is updated. If no row exists for the session user, the update changes nothing, but the response is still `200`; this cannot happen through the normal flow because sessions are made only for existing accounts.

Answer: `200 {"ok": true, "updated_at": 1798438000000}`. The server stores the client's timestamp unchanged.

### 21.7 Token and header details

- A session token is 32 random bytes from `crypto.getRandomValues`, written as base64url without padding (43 characters).
- The client sends it as `Authorization: Bearer <token>`. The server accepts tokens matching `^[A-Za-z0-9_-]{20,100}$`.
- The server stores only `SHA-256(token)` in `milo_sessions.token`.
- There is no cookie. The app keeps the token in `milo_sync_v1` on this device.

## 22. Client sync logic in detail

### 22.1 Keys and locked blob

```text
unlock key (key) = PBKDF2-HMAC-SHA-256(password, salt "milo-enc:" + name, 150000 rounds, 32 bytes)
verifier         = PBKDF2-HMAC-SHA-256(password, salt "milo-auth:" + name, 150000 rounds, 32 bytes)
```

Both values are encoded as base64url strings without padding. The salt is the UTF-8 text shown, not a random salt. The name is the lower-case account name. One password makes the same two values on every device, so no key transfer is needed.

- The unlock key is imported as an AES-GCM 256-bit key. It is never sent to the server.
- The verifier is sent to the server at sign-up and sign-in. The server stores only its SHA-256 hash.
- The browser needs `crypto.subtle`, which is present on HTTPS pages and on `localhost`. On a non-secure page, MILO shows: `Cloud sync needs a secure page (https). Open MILO on its https address.`

To seal the planner:

1. Build this object: `{ "v": 1, "data": { "topics": [...], "dues": [...], "courses": [...], "trash": [...], "nid": <number> } }`.
2. Make a new random 12-byte IV for every upload.
3. Encrypt the JSON text with AES-GCM and the unlock key.
4. Join the 12-byte IV and the ciphertext (which includes the GCM tag).
5. Write `m1:` followed by the base64url text of the joined bytes. This string is the `blob`.

To open a blob: check the `m1:` prefix, decode base64url, split the first 12 bytes as the IV, decrypt the rest, and parse JSON. MILO then checks that `data.topics` and `data.dues` are arrays. The `v` field is currently always 1 and is not used by the reader.

Blob errors map to these messages:

- Wrong unlock key: `The cloud copy cannot be unlocked with this password.`
- Bad prefix or bad JSON: `The cloud copy is damaged.`
- Missing data: `No planner in the cloud for this account yet.`

### 22.2 Create account or sign in

`accountEnter(create)` runs for **Create account** (`create = true`) and **Sign in** (`create = false`).

1. Check the fields: name 3 to 20 characters from lowercase letters, digits and `_`; password 8 or more characters. Show a hint and stop if a field is wrong.
2. Make the two keys with PBKDF2 in the browser.
3. Send `POST /api/account/signup` or `POST /api/account/signin` with `{ user, verifier }`.
4. Save the new config: `user`, `token`, `key`, `verifier`, `auto: true`, `last: 0`.
5. Clear the password box.
6. Send `GET /api/account`.
7. If the account has a blob:
   - If this device has real data (`!db.sample` and at least one topic, to-do or course), ask for confirmation before replacing it.
   - On OK: pull the cloud planner, turn auto-sync on, and show `Planner loaded from your account`.
   - On Cancel: clear the new config, keep the local planner, and show `Sign-in cancelled. Nothing changed.` The server session stays until it expires; the client forgets its token.
8. If the account has no blob:
   - If this device shows the sample planner, ask: `This device still shows the sample planner. Upload it as your own planner?` On Cancel, clear the new config and keep the sample planner.
   - Push this device's planner. This removes `sample`, sets `db.at`, seals the planner and sends PUT.
9. If any step fails, restore the previous config and show the error message.

What gets replaced: signing in with an account that has a saved planner replaces `db` on this device with the cloud planner (after confirmation when this device has real data). Courses come from the cloud payload too.

### 22.3 Push, pull and conflict check

**`pushCloud()`**
1. Delete `db.sample`. Set `db.at = Date.now()` and save the planner locally without scheduling another push.
2. Render the page.
3. Seal `{ topics, dues, courses, trash, nid }` as described above.
4. `PUT /api/account` with `{ blob, updated_at: db.at }`.
5. On success, set `syncCfg.last = db.at` and save the config. Return the time.

**`pullCloud()`**
1. `GET /api/account`. An empty blob is `no data`.
2. Open the blob. Check the shape.
3. Replace `db` with the cloud lists and set `db.at` to the cloud `updated_at`.
4. Save locally without marking the planner as changed and without scheduling a push.
5. Set `syncCfg.last` to the cloud `updated_at`, reset the week filter and day filter, render and refresh the sync UI.

**`syncNow(manual)`** does this when you are signed in and no sync is already running:

1. Show `Checking the cloud...` and `GET /api/account`.
2. Let `last = syncCfg.last`, `remote = updated_at` from the server, `has = blob is not empty`, and `dirty = !db.sample && db.at > last`.
3. Apply the first matching rule:

| Condition | Result with auto-sync (`manual = false`) | Result with **Sync now** (`manual = true`) |
| --- | --- | --- |
| `has` and `remote > last` and not `dirty` | Load the cloud copy. Show `Updated from cloud ✓`. | Same. |
| `has` and `dirty` and `remote > db.at` | Do not upload. Show: `The cloud copy is newer than this device. Press Sync now to upload this device's planner instead.` | Ask: `The cloud has newer changes. Replace them with this device's planner?` OK uploads this device's planner. Cancel keeps the cloud copy and shows `Kept the cloud copy.` |
| No blob, or `dirty` without a clash | Upload this device's planner. Show `Synced ✓`. | Same. |
| Otherwise | Show `Up to date ✓`. | Same. |

`updated_at` comes from the client clock of the device that uploaded. A device with a clock set far in the future can make its copy look newer. If clocks are wrong, use **Sync now** to force the copy you want.

### 22.4 Automatic sync

| Trigger | What happens |
| --- | --- |
| Local `save()` | Runs after Quick add, course add, course remove, catch-up, restore, erase, done/undone and delete. It sets `db.at` and calls `schedulePush()`. |
| `schedulePush()` | Does nothing unless auto-sync is on, the device is signed in, the save is not from a cloud pull, and the planner is not the sample. Otherwise it waits 1.8 seconds, then pushes. If a sync is running at that moment, it tries again after 2.5 seconds. |
| App start | After 0.7 seconds, if auto-sync is on, it runs `syncNow(false)`. |
| Browser `online` event | If auto-sync is on, runs `syncNow(false)`. |
| Auto-sync box turned on | Runs `syncNow(false)`. |
| **Sync now** | Runs `syncNow(true)`. |
| Auto-sync off | No timed uploads and no automatic checks. **Sync now** still works while signed in. |

There is no polling and no server push. A second device sees changes when it is opened, when it comes back online, or when you press **Sync now**.

A push sets `db.at` before the network call. If the PUT fails, the local planner is marked as changed but the cloud copy is not updated. The status line shows `Sync failed: ...`. The next local change tries again, or press **Sync now**.

### 22.5 Session recovery

On `GET` and `PUT`, if the server answers `401`, `acctAuthed()` sends `POST /api/account/signin` with the saved `user` and `verifier`. If that succeeds, it saves the new token and retries the request once. This is how a device stays signed in after the 180-day session ends, as long as `milo_sync_v1` still holds the verifier. If the account row is gone or the verifier no longer matches, the app shows `You are signed out. Sign in again.`

A session is valid for 180 days from the time it is made. The server does not extend the expiry on each request. A new session is made at each sign-in, at each successful silent sign-in, and at sign-up.

### 22.6 Sign out

`#syncoff` asks for confirmation, then:

1. Clears `syncTimer`.
2. Sets `syncCfg = {}` and saves `milo_sync_v1`.
3. Clears the status line and refreshes the sync UI. The avatar hides.
4. Puts the account name back in the name box.
5. Sends `POST /api/account/signout` with the old token. Network errors are ignored.

The local planner stays in `milo_v3`. Auto-sync stops on this device.

### 22.7 Sync status line

`#syncmsg` shows one line at a time. `syncNote(text)` sets it. `syncUI()` sets `Signed in as <name>` in `#syncwho` and checks the auto-sync box. When the status line is empty, it shows `Last synced: <date and time>` if a last sync time exists.

## 23. Sync storage (D1)

`ensureSchema(env)` creates the two tables on first use in each worker isolate. It uses a module-level `schemaReady` flag so the batch runs once per isolate.

```sql
CREATE TABLE IF NOT EXISTS milo_accounts (
  user TEXT PRIMARY KEY,
  verifier TEXT NOT NULL,
  blob TEXT,
  updated_at INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS milo_sessions (
  token TEXT PRIMARY KEY,
  user TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
```

| Table | Column | Meaning |
| --- | --- | --- |
| `milo_accounts` | `user` | Lower-case account name. |
| | `verifier` | Base64 text of `SHA-256(verifier)`. SHA-256 output here is standard base64. |
| | `blob` | Locked planner text starting with `m1:`, or `NULL` before the first upload. |
| | `updated_at` | Client time in milliseconds of the last PUT, or `0`. |
| | `created_at` | Server time in milliseconds when the account was made. |
| `milo_sessions` | `token` | Base64 text of `SHA-256(session token)`. |
| | `user` | Account name. |
| | `expires_at` | Expiry time in milliseconds: creation time + 180 days. |

Clean-up:

- `makeSession()` deletes all sessions with `expires_at < now` before it inserts the new one.
- `authUser()` deletes the presented session row when it has expired.
- A sign-out deletes the one matching session row.
- Accounts are never deleted by any route.

Binding: the worker expects a D1 binding named `SYNC_DB`. Without it, `/api/account*` returns 503. The static assets come from the `ASSETS` binding, which Freebuff Sites provides for the deployed asset folder.

## 24. Development, build and deploy

### 24.1 Requirements

- A text editor and a modern browser.
- Node.js is optional. The project uses it only for syntax checks with `node --check`.
- No `npm install` is needed: there is no `package.json` and no dependency. Do not add a framework for small changes.

### 24.2 Run the app locally

The app files can be served by any static file server. For example, after building `dist/`:

```sh
cd dist && python3 -m http.server 8080
```

Open `http://localhost:8080/`. The page works, and offline caching works on `localhost`. The static server has no worker, so cloud sync is expected to answer `404` there and show the "not switched on for this copy" message. To test sync, use the preview deployment.

Opening `index.html` directly from the disk works for most of the UI, but service workers and Web Crypto need `http://localhost` or HTTPS. Use a local server instead of `file://` for full testing.

### 24.3 Refresh `dist/` and check syntax

`dist/` is not in git. Rebuild it from the source files before a deploy. The list must include every file the browser needs, plus `server.js` for the worker.

```sh
rm -rf dist && mkdir -p dist && \
cp -r index.html app.js styles.css sw.js manifest.webmanifest README.md docs assets *.png server.js dist/

node --check app.js && node --check server.js && node --check sw.js
```

Notes:

- `deploy.json` uses `dist/server.js` and `assetsDirectory: "dist"`. If a file is missing from `dist/`, it is missing from the deployed site.
- README build recipes should stay in line with this section.
- Docs are copied for reference on the deployed site. They are not loaded by the app.

### 24.4 Deploy with Freebuff Sites

The site is published with Freebuff Sites. Use the site id and URLs in `site.json`.

1. Refresh `dist/` (section 24.3).
2. Load the sites tools and deploy with manifest `deploy.json` to the **preview** environment first. Use a new request id for each deploy.
3. Check the preview:
   - `curl -s <preview>/sw.js | head -1` shows cache name `milo-v4-11` (or the new name after a cache bump).
   - `curl -s <preview>/ | grep -c 'sync-config'` shows `0`.
   - `curl -s -o /dev/null -w '%{http_code}' <preview>/api/account` shows `401` (the API is live and wants a token).
   - Load the page and sign in with a test account. Add and remove an item and check that the status line shows `Synced ✓`.
4. Deploy the same `dist/` to **production** and repeat the checks.
5. Freebuff Sites can take a short time to show new files after a deploy. Check `sw.js` or `/` on the site, not `/index.html`, because `/index.html` answers with a redirect.

The worker needs the `SYNC_DB` D1 binding on the site. The first API call makes the tables itself. Never put a token, password or deploy key in a file in this repository.

### 24.5 Service worker and cache updates

`sw.js` uses cache name `milo-v4-11` and a shell list in `SHELL`.

- `install` caches all shell files and calls `skipWaiting()`.
- `activate` deletes every cache whose name is not the current one and calls `clients.claim()`.
- `fetch` uses network first for same-origin GET requests. Successful responses are copied to the current cache. When the network fails, it serves the cached response, or `./index.html` as a last resort. `/api/` requests are not handled by the worker, so sync always uses the network.
- **When you add or rename a shell file, add it to `SHELL`. When you change any cached file, raise the cache name (for example to `milo-v4-12`).** If you do not raise the name, installed clients still get fresh files when online because of network-first, but the offline cache can hold an old mix of files until the browser refreshes it.
- `app.js` registers the worker on window `load`. Registration failures are ignored, so the app still works without a worker.

### 24.6 Manual test checklist

There is no automated test suite. After a change, check the parts that the change can affect.

| Area | Check |
| --- | --- |
| Quick add | Add `Maths: eigenvalues intro` (topic) and `physics lab report due friday 9am` (due with date and time). Check the preview and the reply. Press Undo. |
| Modules | Type `Maths: Algebra > eigenvalues intro`. Check that the preview shows the module, and that the course sheet lists the topic under `Algebra`. Add a topic with the Module box, and one with no module. |
| Recently deleted | Delete a topic, a to-do and a course. Open **Tools → Recently deleted** and press **Restore** on each. Check that the items return. Press **Empty list** and check that the list is empty. |
| Tools cards | On a wide screen and at phone width, check that every Tools card opens, that an open card spans the row, and that the avatar opens the Cloud sync card. |
| Courses | Press **＋**, add a course, open its card, add a topic and a due from the sheet, then remove the course and confirm. |
| To-do's | Mark a due done, undo it, delete one, step weeks, select a day, and return with All dues. |
| Study log and quiz | Switch periods and subjects. Make a quiz from long-enough notes, answer it and press Check answers. |
| Backup | Download a backup, erase all, restore the file, and check that the planner is back. |
| Sync | Use two separate browser contexts with two test accounts or one account. Create on A, sign in on B, add on A, press Sync now on B, and check both sides. Also check sign-out and the avatar. |
| Offline | Load once, turn the network off, reload, and use the app. Turn the network on and check that sync resumes. |
| Mobile | At about 360 px wide, check that nothing scrolls sideways, the round **＋** works, and the course sheet fits. |
| Console | Check for page errors and failed responses (status 400 or more) other than the expected 401 when signed out. |

Use throw-away test names. There is no delete-account route, and test accounts stay in the D1 database.

## 25. Known limits and maintenance notes

- **No merge.** Sync is whole-planner copy. When both sides changed, the conflict prompt in section 22.3 decides which whole planner wins. Do not promise automatic merging in UI text.
- **Last writer wins when auto-sync is not in a clash.** A push replaces the whole cloud blob. Cloud `updated_at` is the client's clock, so wrong device clocks can change which copy looks newer. **Sync now** lets a user force a choice.
- **Sessions.** Sessions last 180 days and are not extended in place. The client makes a new one silently with the saved verifier when it gets a 401. If `milo_sync_v1` is cleared, the password is needed again; the verifier cannot be rebuilt without it.
- **No password reset, account deletion, email or rate limiting.** The API has no route to change a password or delete an account, and sign-in attempts are not throttled. Treat the verifier as a secret on the device. To retire an account, stop using it.
- **Names can be enumerated.** A sign-up tells the caller if a name is taken (`409`). Names are public labels, not secrets.
- **Key storage.** The unlock key and token are in `localStorage` while signed in. Any script running on the page could read them. Keep third-party scripts out. Sign out on a shared computer.
- **Backup files are not encrypted.** They contain the planner in clear JSON.
- **Size cap.** The locked blob is limited to 400,000 characters (about 300 KB of planner data or less, after encryption and encoding overhead). The PUT check also refuses a `Content-Length` over 400,200. If a user hits the cap, old items must be removed.
- **Data is per origin and per browser profile.** A local copy of MILO on another host has a separate `localStorage`, a separate service worker cache and no sync server. The GitHub Pages copy has no API and cannot sync. Use the hosted address for sync.
- **Do not rename `milo_v3` or `milo_sync_v1` without a migration.** Existing browsers keep their data under these names. A new key means a new, empty planner.
- **Recently deleted is carried with the planner.** The list is stored as `trash` in `milo_v3` and in the locked cloud blob. It is cut to 30 entries and 30 days on load. Older copies of the app ignore the field. A restore gives new ids, so it cannot clash with ids in the trash list.
- **Modules are topic labels.** A module is stored as `m` on each topic. There is no module record. To rename or delete a module, edit or delete its topics. A to-do has no module. Topics with the same module text are grouped; `Algebra` and `algebra` are two groups.
- **Legacy leftovers.** Older builds used a `milo_sync` table in D1 and a `/api/sync` route with a `sync-config.js` file. The current code has no such route, script or cache entry. Old rows in `milo_sync`, if any remain in the database, are not read or written by this version. They can be removed by hand when convenient.
- **Service worker cache name.** If you add a file to `SHELL` and forget to raise the cache name, online users still update, but offline users may see a mix of old and new files. Raise the name on every shell change.
- **`README.md` and docs in `dist/`.** They are static text only. Do not put secrets in them.
- **Two `#in`-like shortcuts.** `/` focuses Quick add unless you are typing in an input, a text area, a select or editable content. `Esc` closes the course sheet first, or leaves Quick add if it has focus.

## 26. Troubleshooting

### 26.1 Cloud sync messages

These strings come from `errText()` and `accountEnter()` in `app.js`.

| Message | Cause | What to do |
| --- | --- | --- |
| `Wrong name or password. Check both and try again.` | Sign-in failed with 401. The name is unknown, or the password does not match. | Check the name and the password. Passwords are case-sensitive; names are not. |
| `That name is already used. Sign in with it instead, or pick another name.` | Sign-up got 409. | Sign in with that name, or use a new name. |
| `You are signed out. Sign in again.` | A GET or PUT stayed 401 after the silent sign-in attempt. | Sign in again with the name and password. |
| `No planner in the cloud for this account yet.` | An open or check found an empty blob when a planner was expected. | Usually this is followed by an upload. If it is shown as an error, press **Sync now**. |
| `The cloud copy cannot be unlocked with this password.` | The blob could not be decrypted with this device's unlock key. | Sign in with the correct password. If the data is damaged, use a backup. |
| `The cloud copy is damaged.` | The blob does not start with `m1:`, is not valid base64url or JSON, or has the wrong shape. | Restore a backup, or press **Sync now** to upload this device's planner if it is good. |
| `Check the name and password, then try again.` | A request got 400 (bad name, bad verifier, bad blob or bad request). | Check the name rules (3–20 of `a-z`, `0-9`, `_`) and that the password has 8 or more characters. If it repeats, the stored data is bad. |
| `The sync server refused this request. Reload the page and try again.` | A request got 403, usually because the page origin does not match the sync server. | Reload the hosted page and try again. |
| `Cloud sync is not switched on for this copy of MILO. Open the hosted MILO site to use sync.` | A request got 404. The page is not served by the worker, for example a static copy or GitHub Pages. | Open <https://milo-study-planner-xc1gp6.freebuff.site/>. |
| `This planner is too large to sync.` | 413 from the PUT, or the blob is over 400,000 characters. | Delete old topics, to-dos or courses. Press **Sync now**. Keep a backup. |
| `Cloud sync is not ready on this site yet. Try again soon.` | The worker has no `SYNC_DB` binding, or the database is not ready. | Wait and retry. For the owner: bind `SYNC_DB` to the site. |
| `The sync server had a problem (cloud error NNN). Try again in a moment.` | Any other failed status, or a 500. | Retry. If it stays, check the worker logs. |
| `Could not reach the sync server. Check your internet connection.` | The fetch failed, or the browser reported a network error. | Check the connection. MILO checks again when the device is online. |
| `Cloud sync needs a secure page (https). Open MILO on its https address.` | `crypto.subtle` is missing on an insecure page. | Use the HTTPS address. |
| `Name: use 3 to 20 letters, numbers or _ (no spaces).` | The name box failed the check. | Type 3–20 characters from letters, numbers and `_`. |
| `Password: use 8 or more characters.` | The password is too short. | Type 8 or more characters. |
| `The cloud copy is newer than this device. Press Sync now to upload this device's planner instead.` | Auto-sync found a conflict: both sides changed. | Press **Sync now** and choose OK to upload this device, or sign out and in again to load the cloud copy. |
| `Kept the cloud copy.` | You pressed Cancel in the **Sync now** conflict prompt. | Nothing changed on the server. Sign out and in again to load the cloud copy here. |
| `Sign-in cancelled. Nothing changed.` | You cancelled the replace prompt during sign-in. | This device keeps its planner. |
| `The cloud has newer changes. Replace them with this device's planner?` | The manual **Sync now** conflict prompt. | OK replaces the cloud copy with this device's planner. Cancel keeps the cloud copy. |
| `Signing in as <name> replaces the planner on this device with the planner saved in your account. Continue?` | Sign-in found a cloud planner and real local data. | OK loads the cloud copy on this device. Cancel stops sign-in. |

Common "Synced" lines: `Synced ✓ · <date and time>`, `Updated from cloud ✓ · <date and time>`, `Up to date ✓`, `Checking the cloud...`, `Signing in...`, `Making your account...`, `Account made ✓ ...`, `Signed in ✓ ...`, `Sync failed: ...`.

### 26.2 Other problems

| Problem | Check |
| --- | --- |
| The Install app button does nothing | Use Chrome or Edge on a PC, or Safari on iPhone and iPad. Do not use a private window. MILO shows a hint if the browser has no install prompt. |
| Data is missing after clearing browser data | Clearing site data removes `milo_v3` and `milo_sync_v1`. Sign in again and load the planner from the account, or restore a backup file. |
| The two devices show different planners | Check that both use the same name and are signed in. Check that **Auto-sync** is on, or press **Sync now** on each. A conflict message means both devices have changes; choose one copy (section 15.5). |
| The avatar is missing | You are signed out. Sign in under **Tools → Cloud sync**. |
| A new to-do does not show on the other device | The change uploads after about 2 seconds. Open the other device or press **Sync now**. With auto-sync off, only **Sync now** sends or loads changes. |
| A course is shown that you did not add with ＋ | A course is also made by any subject used in a topic or to-do. Open the course and remove it, or change the items. |
| A day looks empty in To-do's | The week strip may be on another week. Press **Today**. Overdue and undated to-dos appear under **All dues**, not in a day view. |
| The quiz button says to log longer notes | A topic needs at least 3 words and a word of 6 or more letters to make a question. |
| The quiz score is hard to find | The score appears in the reply line under Quick add. Scroll to the top to see it. |

### 26.3 For maintainers

| Problem | Where to look |
| --- | --- |
| Page loads but sync gives 404 | The page is not served by `server.js`. Check `deploy.json` and the deployed worker route. |
| Sync gives 503 | The D1 binding `SYNC_DB` is missing on the site. |
| Sync gives 500 | Check the worker logs. A database error is caught and returned as `storage error`. |
| New files do not show offline | Raise the cache name in `sw.js`, add new shell files to `SHELL`, and redeploy. |
| An old script or leftover file is requested | The current build has no `sync-config.js` and no `/api/sync` route. Remove stale references from custom pages or caches, then raise the cache name. |
| Sign-in fails for a new account only | Check the name against `^[a-z0-9_]{3,20}$` and the verifier against `^[A-Za-z0-9_-]{16,128}$`. |

## 27. Glossary

| Term | Meaning in this project |
| --- | --- |
| **PWA** | A web app that a browser can install on a device. MILO uses a manifest and a service worker for this. |
| **Service worker** | A background script (`sw.js`) that stores app files and answers requests when the network is down. |
| **localStorage** | A small key-value store in the browser. It keeps `milo_v3` and `milo_sync_v1` on this device. |
| **Worker** | The server function in `server.js`. Freebuff Sites runs it at the site's address. |
| **D1** | The SQL database used by the worker through the `SYNC_DB` binding. |
| **PBKDF2** | A slow key-stretching function. MILO uses it with SHA-256 and 150,000 rounds to turn a password into a key. |
| **AES-GCM** | An authenticated encryption method. MILO uses it with a 256-bit key and a fresh 12-byte IV to lock the planner. |
| **Unlock key** | The value named `key` in `milo_sync_v1`. It is made from the password and used to lock and open the planner. It never leaves the device. |
| **Verifier** | A second value made from the same password. It is sent to the server at sign-up and sign-in to prove who the user is. The server stores only its SHA-256 hash. |
| **Blob** | The locked planner string that starts with `m1:`. The server stores and returns it but cannot read it. |
| **Session token** | A random value given at sign-in. The client sends it as a Bearer token. The server stores only its hash. |
| **TBD** | The date value for a to-do with no date. The UI shows **No date set**. |
| **Module** | An optional group name on a topic inside a course. Stored as `topics[].m`. Type it as `Module > Topic`, or in the Module field. |
| **Recently deleted** | The list in the Recently deleted card in Tools of deleted topics, to-dos and courses that can be restored. Stored as `trash` in `milo_v3`. Kept for 30 days, up to 30 items. |

## 28. Document history

| Date | Change |
| --- | --- |
| 28 December 2026 | First full documentation, written against commit `b85f97d`. It covers the student guide, account sync, the API, the data formats, deployment and troubleshooting. |
| 30 December 2026 | Add optional modules to topics. Type `Module > Topic` in Quick add, or use the Module field in a course sheet or in Manage. The course sheet lists logged topics by module, and the Study log shows a module tag. New optional data field `topics[].m`. Also add **Recently deleted**: deleted topics, to-dos and courses go to Manage and can be restored for 30 days. New `trash` list in `milo_v3` and in the cloud blob. Service worker cache raised to `milo-v4-9`, then `milo-v4-10`. Then replace the Quiz, Insights and Manage panels with one **Tools** section that has a clean card for each tool: Quiz, Insights, Cloud sync, Backup, Recently deleted, Add a missed topic and Erase all. Cache raised to `milo-v4-11`. |
