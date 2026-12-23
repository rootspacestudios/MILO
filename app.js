'use strict';
/* MILO — study planner. All data stays in this browser (localStorage). */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => iso(new Date());
const D = s => new Date(s + 'T00:00:00');
const addDays = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const diff = (a, b) => Math.round((D(a) - D(b)) / 864e5);
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const WD3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const M3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtD = s => { const d = D(s); return WD3[d.getDay()] + ' ' + d.getDate() + ' ' + M3[d.getMonth()]; };
const longD = s => { const d = D(s); return WD3[d.getDay()] + ', ' + d.getDate() + ' ' + M3[d.getMonth()] + ' ' + d.getFullYear(); };

/* ---------------- data (same shape as before, so old data keeps working) ---------------- */
const KEY = 'milo_v3';
let db;
try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
const hadData = !!(db && Array.isArray(db.topics) && Array.isArray(db.dues));
if (!hadData) db = sampleData();
db.topics = db.topics || [];
db.dues = db.dues || [];
db.nid = Math.max(1, +(db.nid || 1),
  ...db.topics.map(t => (+t.id || 0) + 1),
  ...db.dues.map(t => (+t.id || 0) + 1));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { } };
if (!hadData) save();

function sampleData() {
  const t0 = today();
  const d = { topics: [], dues: [], nid: 1, sample: true };
  const T = (s, t, ago) => d.topics.push({ id: d.nid++, s, t, d: addDays(t0, -ago) });
  T('Maths', 'Eigenvalues and eigenvectors intro', 0);
  T('Physics', 'Lab report: pendulum experiment', 0);
  T('Computer Science', 'Recursion and base cases', 1);
  T('English', 'Macbeth: ambition and guilt', 1);
  T('Maths', 'Matrix multiplication practice', 2);
  T('Psychology', 'Memory: encoding and retrieval', 3);
  T('Computer Science', 'Big-O notation and growth rates', 7);
  T('English', 'Poetry: meter and rhythm', 14);
  const U = (s, t, days, done) => d.dues.push({ id: d.nid++, s, t, d: days == null ? 'TBD' : addDays(t0, days), done: !!done });
  U('Psychology', 'Reading: memory chapter', -1);
  U('Computer Science', 'Coding quiz: recursion', 0);
  U('Maths', 'Problem set 4: matrices', 1);
  U('Physics', 'Lab report: pendulum experiment', 3);
  U('English', 'Essay draft: Macbeth', 6);
  U('Maths', 'Watch: eigenvectors recap video', -2, true);
  return d;
}

/* ---------------- small state ---------------- */
let weekOff = 0;      // weeks from the current week shown in the to-do strip
let daySel = null;    // ISO date selected in the strip, or null for "all dues"
let modalSubj = null; // subject shown in the course sheet

/* ---------------- date parsing (natural language) ---------------- */
function mk(d, mo) {
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const y = new Date().getFullYear();
  let r = y + '-' + pad(mo) + '-' + pad(d);
  if (r < today()) r = (y + 1) + '-' + pad(mo) + '-' + pad(d);
  return r;
}
function parseDate(t) {
  const s = t.toLowerCase(), t0 = today(); let m;
  if (m = s.match(/\b\d{4}-\d{2}-\d{2}\b/)) return m[0];
  if (/\btoday\b/.test(s)) return t0;
  if (/\b(tomorrow|tmrw)\b/.test(s)) return addDays(t0, 1);
  if (m = s.match(/\bin (\d+) days?\b/)) return addDays(t0, +m[1]);
  if (m = s.match(/\b(\d{1,2})(?:st|nd|rd|th)?[ -]?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/)) return mk(+m[1], MON.indexOf(m[2]) + 1);
  if (m = s.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (\d{1,2})(?:st|nd|rd|th)?\b/)) return mk(+m[2], MON.indexOf(m[1]) + 1);
  if (m = s.match(/\b(\d{1,2})\/(\d{1,2})\b/)) return mk(+m[1], +m[2]);
  if (m = s.match(/\b(next |this )?(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/)) {
    const want = DAYS.indexOf(m[2]), cur = new Date().getDay(); let n = (want - cur + 7) % 7 || 7;
    if (m[1] === 'next ' && want > cur) n += 7;
    return addDays(t0, n);
  }
  return null;
}

/* ---------------- add / parse chat text ---------------- */
function addTopic(subj, topic, date) {
  subj = (subj || 'General').trim(); topic = (topic || '').trim(); date = date || today();
  if (!topic || db.topics.some(t => t.s.toLowerCase() == subj.toLowerCase() && t.t.toLowerCase() == topic.toLowerCase() && t.d == date)) return false;
  if (!db.topics.length && !db.dues.length) delete db.sample;
  db.topics.push({ id: db.nid++, s: subj, t: topic, d: date });
  return true;
}
function addDue(subj, task, date) {
  subj = (subj || 'General').trim(); task = (task || '').trim(); date = date || 'TBD';
  if (!task || db.dues.some(x => x.s.toLowerCase() == subj.toLowerCase() && x.t.toLowerCase() == task.toLowerCase() && x.d == date && !x.done)) return false;
  if (!db.topics.length && !db.dues.length) delete db.sample;
  db.dues.push({ id: db.nid++, s: subj, t: task, d: date, done: false });
  return true;
}
function handle(text, forcedSubj) {
  let nt = 0, nd = 0, skip = 0, last = forcedSubj || 'General';
  const lines = String(text).split(/\n+/).map(x => x.trim()).filter(Boolean);
  for (const line of lines) {
    let subj = last, body = line, m;
    if (!forcedSubj && (m = body.match(/^([^:]{1,30}):\s*(.+)$/))) { subj = m[1].trim(); body = m[2].trim(); last = subj; }
    const date = parseDate(body);
    const word = /\b(due|submit|submission|deadline|assignment|homework|exam|test|quiz|viva|lab report)\b/i.test(body);
    if (word && (date || /\b(due|deadline|submit)\b/i.test(body))) { addDue(subj, body, date) ? nd++ : skip++; }
    else addTopic(subj, body) ? nt++ : skip++;
  }
  save(); render();
  const b = [];
  if (nt) b.push(nt + ' topic' + (nt > 1 ? 's' : '') + ' logged');
  if (nd) b.push(nd + ' due' + (nd > 1 ? 's' : '') + ' added');
  if (skip) b.push(skip + ' duplicate' + (skip > 1 ? 's' : '') + ' skipped');
  return b.join(' · ') || 'Nothing to add.';
}

/* ---------------- covers ---------------- */
const COVER_RULES = [
  [/math|algebra|calculus|statistic|geometry|trigono|numerical|account/i, 'cover-math'],
  [/physic|mechanic|optic|astronom|electric|thermo/i, 'cover-physics'],
  [/english|literature|\blit\b|reading|writing|poetry|essay|language|french|spanish|german|hindi|philosoph/i, 'cover-lit'],
  [/comput|\bcs\b|program|code|coding|software|algorithm|data|machine learning|\bai\b|web|python|java/i, 'cover-cs'],
  [/bio|chem|science|lab|medical|medicine|nursing|anatom|botan|zoolog|environ/i, 'cover-bio'],
  [/histor|geograph|\bgeo\b|politic|civic|social|law|econom/i, 'cover-history']
];
const FALLBACKS = [
  ['📘', '#3b82c4', '#1e4f86'], ['📗', '#3f9d7a', '#1f6149'], ['📙', '#d08a3e', '#8a5119'],
  ['📕', '#c95b5b', '#7d2f2f'], ['📐', '#6b7fd7', '#3d4b96'], ['🧠', '#a26bc9', '#5c357a'],
  ['🎨', '#d76f9a', '#8c3560'], ['🌍', '#2f9fa8', '#16606a']
];
function coverHTML(subj, cls) {
  cls = cls || '';
  const name = String(subj || '');
  for (const [re, img] of COVER_RULES) {
    if (re.test(name)) return `<img class="${cls}" src="assets/${img}.jpg" alt="" loading="lazy">`;
  }
  let h = 0;
  for (const c of name.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const [emo, c1, c2] = FALLBACKS[h % FALLBACKS.length];
  return `<div class="${cls} cover-emo" style="background:linear-gradient(140deg,${c1},${c2})" aria-hidden="true"><span>${emo}</span></div>`;
}

/* ---------------- helpers ---------------- */
function when(d) {
  if (d === 'TBD') return ['No date set', 0];
  const n = diff(d, today());
  if (n < 0) return ['Overdue by ' + (-n) + ' day' + (n === -1 ? '' : 's'), 1];
  if (n === 0) return ['Due today', 1];
  if (n === 1) return ['Due tomorrow', 1];
  if (n <= 3) return ['Due in ' + n + ' days', 2];
  return ['In ' + n + ' days', 0];
}
const lvlClass = lv => lv === 1 ? 'hot' : lv === 2 ? 'soon' : 'ok';
function streak() {
  const t0 = today(), ds = new Set(db.topics.map(t => t.d));
  let day = ds.has(t0) ? t0 : addDays(t0, -1), st = 0;
  while (ds.has(day)) { st++; day = addDays(day, -1); }
  return st;
}
function subjectsList() {
  const map = new Map();
  const get = s => { if (!map.has(s)) map.set(s, { s, topics: 0, dues: 0 }); return map.get(s); };
  for (const t of db.topics) get(t.s).topics++;
  for (const x of db.dues) { const c = get(x.s); if (!x.done) c.dues++; }
  return [...map.values()].sort((a, b) => a.s.localeCompare(b.s));
}
const pendDues = () => db.dues.filter(x => !x.done);
const byDue = (a, b) => (a.d === 'TBD') - (b.d === 'TBD') || a.d.localeCompare(b.d) || a.id - b.id;

/* ---------------- render: today ---------------- */
function renderToday() {
  const t0 = today(), h = new Date().getHours();
  $('#tgreet').textContent = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  $('#tdate').textContent = fmtD(t0);
  $('#tstreak').textContent = streak();
  const pend = pendDues();
  const todayTopics = db.topics.filter(t => t.d === t0).length;
  const dueToday = pend.filter(x => x.d === t0).length;
  const od = pend.filter(x => x.d !== 'TBD' && x.d < t0).length;
  $('#tstats').innerHTML =
    `<div><b>${todayTopics}</b><span>topic${todayTopics === 1 ? '' : 's'} today</span></div>` +
    `<div><b>${dueToday + od}</b><span>${od ? od + ' overdue' : 'due today'}</span></div>`;
  const gaps = [1, 3, 7, 14, 30];
  const rv = db.topics.filter(t => gaps.includes(diff(t0, t.d))).sort((a, b) => b.d.localeCompare(a.d));
  $('#rev').innerHTML = rv.length
    ? rv.slice(0, 6).map(t => {
      const n = diff(t0, t.d);
      return `<div class="rev-it"><b>${esc(t.s)}</b> ${esc(t.t)} <small>· logged ${n === 1 ? '1 day' : n + ' days'} ago</small></div>`;
    }).join('')
    : '<div class="rev-empty">Nothing due for revision today. Revisions come back 1, 3, 7, 14 and 30 days after you log a topic.</div>';
}

/* ---------------- render: sticky note ---------------- */
function renderSticky() {
  const pend = pendDues().sort(byDue);
  let html = pend.length
    ? pend.slice(0, 4).map(x => {
      const [w, lv] = when(x.d);
      return `<div class="it"><div><b>${esc(x.s)}</b> ${esc(x.t)}<br><span class="it-w ${lvlClass(lv)}">${x.d === 'TBD' ? 'No date' : fmtD(x.d)} · ${w}</span></div>` +
        `<div class="it-a"><button class="mini" data-a="done" data-i="${x.id}" title="Mark done" aria-label="Mark done">✅</button><button class="mini" data-a="deld" data-i="${x.id}" title="Delete" aria-label="Delete">🗑️</button></div></div>`;
    }).join('')
    : '<div class="sticky-empty">Nothing pending. Enjoy the calm.</div>';
  if (pend.length > 4) html += `<div class="sticky-more">+${pend.length - 4} more in To-do's →</div>`;
  $('#dues').innerHTML = html;
}

/* ---------------- render: courses ---------------- */
function renderCourses() {
  const subs = subjectsList();
  $('#courseCount').textContent = subs.length ? subs.length + (subs.length === 1 ? ' course' : ' courses') : '';
  if (!subs.length) {
    $('#courses').innerHTML = '<div class="empty" style="grid-column:1/-1">No courses yet. Type <b>Maths: eigenvalues intro</b> in the quick-add bar above.</div>';
    return;
  }
  $('#courses').innerHTML = subs.map(c => {
    const next = pendDues().filter(x => x.s === c.s && x.d !== 'TBD').sort((a, b) => a.d.localeCompare(b.d))[0];
    let dueChip = '';
    if (next) {
      const n = diff(next.d, today());
      const lv = n < 0 ? 'red' : n <= 1 ? 'amber' : '';
      dueChip = `<span class="tag ${lv}">${n < 0 ? 'Overdue' : n === 0 ? 'Due today' : n === 1 ? 'Due tomorrow' : 'Due ' + fmtD(next.d)}</span>`;
    } else if (c.dues) {
      dueChip = `<span class="tag">${c.dues} to-do${c.dues > 1 ? 's' : ''}</span>`;
    }
    return `<button class="course" data-a="course" data-sub="${esc(c.s)}" title="Open ${esc(c.s)}">
      ${coverHTML(c.s, 'c-cover')}
      <div class="c-body">
        <div class="c-name">${esc(c.s)}</div>
        <div class="c-tags"><span class="tag teal">${c.topics} topic${c.topics === 1 ? '' : 's'}</span>${dueChip}</div>
      </div></button>`;
  }).join('');
}

/* ---------------- render: to-dos ---------------- */
function todoRow(x) {
  const [w, lv] = when(x.d);
  return `<div class="todo${x.done ? ' done' : ''}">
    <button class="check" data-a="${x.done ? 'undone' : 'done'}" data-i="${x.id}" title="${x.done ? 'Mark as not done' : 'Mark as done'}" aria-label="${x.done ? 'Mark as not done' : 'Mark as done'}">${x.done ? '✓' : ''}</button>
    <div class="todo-main">
      <div class="todo-t">${esc(x.t)}</div>
      <div class="todo-meta"><button class="tag sub" data-a="course" data-sub="${esc(x.s)}">${esc(x.s)}</button><span class="when ${lvlClass(lv)}">${x.d === 'TBD' ? 'No date set' : fmtD(x.d) + ' · ' + w}</span></div>
    </div>
    <button class="icon" data-a="deld" data-i="${x.id}" title="Delete" aria-label="Delete to-do">🗑️</button>
  </div>`;
}
function renderTodos() {
  const t0 = today();
  const dow = (new Date().getDay() + 6) % 7; // 0 = Monday
  const ws = addDays(t0, -dow + 7 * weekOff);
  $('#wkMonth').textContent = D(ws).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const pend = pendDues();
  let cells = '';
  for (let i = 0; i < 7; i++) {
    const ds = addDays(ws, i), c = pend.filter(x => x.d === ds).length;
    cells += `<button class="day${ds === t0 ? ' today' : ''}${ds === daySel ? ' sel' : ''}" data-a="day" data-d="${ds}" aria-label="${fmtD(ds)}, ${c} due" aria-pressed="${ds === daySel}">
      <span class="dw">${WDAYS[i]}</span><span class="dn">${D(ds).getDate()}</span><span class="dot">${c || ''}</span></button>`;
  }
  $('#week').innerHTML = cells;
  $('#dayAll').classList.toggle('on', daySel === null);
  $('#dayAll').textContent = daySel ? 'All dues' : 'All dues';

  if (daySel) {
    const items = db.dues.filter(x => x.d === daySel).sort((a, b) => Number(a.done) - Number(b.done) || a.id - b.id);
    $('#todos').innerHTML = `<div class="todo-dayhead"><span>${longD(daySel)}</span><button class="linkish" data-a="dayall">Show all</button></div>` +
      (items.length ? items.map(todoRow).join('') : '<div class="empty">Nothing due on this day.</div>');
    return;
  }
  const pending = pend.slice().sort(byDue);
  const done = db.dues.filter(x => x.done).sort((a, b) => a.id - b.id).reverse();
  let html = pending.length ? pending.map(todoRow).join('') : '<div class="empty">Nothing pending. Add a due above, e.g. <b>Maths: problem set due friday</b>.</div>';
  if (done.length) html += `<div class="done-head">Completed <span>${done.length}</span></div>` + done.slice(0, 12).map(todoRow).join('');
  $('#todos').innerHTML = html;
}

/* ---------------- render: study log ---------------- */
function renderSlate() {
  const subs = subjectsList().map(c => c.s);
  const cur = $('#sf').value || '*';
  $('#sf').innerHTML = '<option value="*">All subjects</option>' + subs.map(s => `<option value="${esc(s)}"${s === cur ? ' selected' : ''}>${esc(s)}</option>`).join('');
  const t0 = today(), dow = (new Date().getDay() + 6) % 7, v = $('#view').value;
  $('#cr').hidden = v !== 'c';
  let a = t0, b = t0;
  if (v === 'w') { a = addDays(t0, -dow); b = addDays(a, 6); }
  if (v === 'c') { a = $('#d1').value || t0; b = $('#d2').value || a; if (a > b) [a, b] = [b, a]; }
  const sf = $('#sf').value || '*';
  const rows = db.topics.filter(t => t.d >= a && t.d <= b && (sf === '*' || t.s === sf))
    .sort((x, y) => y.d.localeCompare(x.d) || y.id - x.id);
  $('#logCount').textContent = rows.length ? rows.length + (rows.length === 1 ? ' topic' : ' topics') : '';
  $('#list').innerHTML = rows.length
    ? rows.map(t => `<div class="row">
        <div class="row-main"><button class="tag sub" data-a="course" data-sub="${esc(t.s)}">${esc(t.s)}</button><span class="row-t">${esc(t.t)}</span></div>
        <div class="row-side"><small>${fmtD(t.d)}</small><button class="icon" data-a="delt" data-i="${t.id}" title="Delete" aria-label="Delete topic">🗑️</button></div>
      </div>`).join('')
    : '<div class="empty">No topics logged for this period yet.</div>';
}

/* ---------------- render: insights ---------------- */
function renderStats() {
  const t0 = today(), dow = (new Date().getDay() + 6) % 7, ws = addDays(t0, -dow);
  const subs = subjectsList();
  const pend = pendDues(), od = pend.filter(x => x.d !== 'TBD' && x.d < t0).length;
  const done = db.dues.filter(x => x.done).length;
  const wk = db.topics.filter(t => t.d >= ws && t.d <= addDays(ws, 6)).length;
  const s = (v, l) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`;
  $('#stats').innerHTML = s(db.topics.length, 'Topics logged') + s(subs.length, 'Subjects') +
    s(pend.length, 'Pending dues' + (od ? ' (' + od + ' overdue)' : '')) + s(done, 'Dues completed') +
    s(wk, 'Topics this week') + s(streak(), 'Day streak');
}

function render() {
  renderToday(); renderSticky(); renderCourses(); renderTodos(); renderSlate(); renderStats();
  const sn = $('#sampleNote'); if (sn) sn.hidden = !db.sample;
}

/* ---------------- course sheet (modal) ---------------- */
function openCourse(subj) {
  modalSubj = subj;
  renderCourse();
  $('#modal').hidden = false;
  document.body.classList.add('noscroll');
  setTimeout(() => { const i = $('#cadd'); if (i) i.focus(); }, 40);
}
function closeCourse() {
  modalSubj = null;
  $('#modal').hidden = true;
  document.body.classList.remove('noscroll');
}
function renderCourse() {
  const subj = modalSubj; if (!subj) return;
  const topics = db.topics.filter(t => t.s === subj).sort((a, b) => b.d.localeCompare(a.d) || b.id - a.id);
  const dues = db.dues.filter(x => x.s === subj).sort((a, b) => Number(a.done) - Number(b.done) || byDue(a, b));
  if (!topics.length && !dues.length) { closeCourse(); return; }
  const pend = dues.filter(x => !x.done).length;
  const dueHTML = dues.length
    ? dues.map(x => {
      const [w, lv] = when(x.d);
      return `<div class="todo${x.done ? ' done' : ''}">
        <button class="check" data-a="${x.done ? 'undone' : 'done'}" data-i="${x.id}" title="${x.done ? 'Mark as not done' : 'Mark as done'}" aria-label="${x.done ? 'Mark as not done' : 'Mark as done'}">${x.done ? '✓' : ''}</button>
        <div class="todo-main"><div class="todo-t">${esc(x.t)}</div><div class="todo-meta"><span class="when ${lvlClass(lv)}">${x.d === 'TBD' ? 'No date set' : fmtD(x.d) + ' · ' + w}</span></div></div>
        <button class="icon" data-a="deld" data-i="${x.id}" title="Delete" aria-label="Delete to-do">🗑️</button></div>`;
    }).join('')
    : '<div class="empty small">No to-dos for this course yet.</div>';
  const topicHTML = topics.length
    ? topics.map(t => `<div class="row"><div class="row-main"><span class="row-t">${esc(t.t)}</span></div>
        <div class="row-side"><small>${fmtD(t.d)}</small><button class="icon" data-a="delt" data-i="${t.id}" title="Delete" aria-label="Delete topic">🗑️</button></div></div>`).join('')
    : '<div class="empty small">No topics logged for this course yet.</div>';
  $('#sheet').innerHTML =
    `<button class="sheet-x" data-a="closemodal" aria-label="Close" title="Close">✕</button>
    <div class="sheet-cover">${coverHTML(subj, '')}</div>
    <div class="sheet-head">
      <h2 class="serif">${esc(subj)}</h2>
      <div class="c-tags"><span class="tag teal">${topics.length} topic${topics.length === 1 ? '' : 's'}</span><span class="tag">${pend} pending</span></div>
    </div>
    <div class="sheet-body">
      <form class="cadd" id="caddform">
        <input id="cadd" type="text" autocomplete="off" placeholder="Add a topic or a due in ${esc(subj)}..." aria-label="Add to ${esc(subj)}">
        <button class="btn primary" type="submit">Add</button>
      </form>
      <div id="cmsg" class="cmsg" role="status"></div>
      <h3>To-dos <span>${pend}</span></h3>${dueHTML}
      <h3>Topics logged <span>${topics.length}</span></h3>${topicHTML}
    </div>`;
}

/* ---------------- quick add ---------------- */
function say(t) { const r = $('#reply'); r.hidden = false; r.textContent = t; }
const QW = /^(what|why|how|when|where|who|which|is|are|was|were|does|do|did|can|could|should|would|will|explain|define|difference|differentiate|solve|derive|prove|tell|give|describe|summari[sz]e|compare|list|show|example|meaning)\b/i;
const isQ = v => /\?\s*$/.test(v) || (!/^[^:?]{1,30}:\s*\S/.test(v) && QW.test(v));
function submitQuick() {
  const v = $('#in').value.trim(); if (!v) return;
  if (isQ(v)) {
    if (engine) { $('#in').value = ''; return ask(v); }
    say("That looks like a question. Turn on MILO AI under the bar to ask questions here. Nothing was saved."); return;
  }
  $('#in').value = '';
  say(handle(v));
}

/* ---------------- events ---------------- */
document.addEventListener('submit', e => {
  if (e.target.id === 'addform') { e.preventDefault(); submitQuick(); }
  else if (e.target.id === 'caddform') {
    e.preventDefault();
    if (!modalSubj) return;
    const v = $('#cadd').value.trim(); if (!v) return;
    const msg = handle(v, modalSubj);
    say(msg);
    if (modalSubj) renderCourse();
    const cm = $('#cmsg'); if (cm) cm.textContent = msg;
    const ci = $('#cadd'); if (ci) { ci.value = ''; ci.focus(); }
  }
});

document.addEventListener('click', e => {
  const f = e.target.closest('[data-fill]');
  if (f) { $('#in').value = f.dataset.fill; $('#in').focus(); return; }
  if (e.target.id === 'modal') { closeCourse(); return; }
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const a = b.dataset.a, i = +b.dataset.i;
  if (a === 'done') { const x = db.dues.find(x => x.id === i); if (x) x.done = true; }
  else if (a === 'undone') { const x = db.dues.find(x => x.id === i); if (x) x.done = false; }
  else if (a === 'deld') { db.dues = db.dues.filter(x => x.id !== i); }
  else if (a === 'delt') { db.topics = db.topics.filter(x => x.id !== i); }
  else if (a === 'course') { openCourse(b.dataset.sub); return; }
  else if (a === 'closemodal') { closeCourse(); return; }
  else if (a === 'day') { daySel = daySel === b.dataset.d ? null : b.dataset.d; renderTodos(); return; }
  else if (a === 'dayall') { daySel = null; renderTodos(); return; }
  else if (a === 'wprev') { weekOff--; daySel = null; renderTodos(); return; }
  else if (a === 'wnext') { weekOff++; daySel = null; renderTodos(); return; }
  else if (a === 'wtoday') { weekOff = 0; daySel = null; renderTodos(); return; }
  else return;
  save(); render();
  if (modalSubj) renderCourse();
});

document.addEventListener('keydown', e => { if (e.key === 'Escape' && modalSubj) closeCourse(); });
['view', 'sf', 'd1', 'd2'].forEach(id => $('#' + id).addEventListener('change', renderSlate));

/* ---------------- quiz ---------------- */
$('#mq').onclick = () => {
  const pool = db.topics.map(t => {
    const w = t.t.split(/\s+/).map(x => x.replace(/[^\p{L}\p{N}]/gu, '')).filter(x => x.length >= 6);
    return w.length && t.t.split(/\s+/).length >= 3 ? { t: t.t, a: w.sort((x, y) => y.length - x.length)[0] } : null;
  }).filter(Boolean).sort(() => Math.random() - .5).slice(0, 5);
  $('#quiz').innerHTML = pool.length
    ? pool.map((q, i) => `<div class="q"><span class="qn">${i + 1}.</span> ${esc(q.t.replace(q.a, '_____'))}<input type="text" data-ans="${esc(q.a.toLowerCase())}" aria-label="Answer ${i + 1}" autocomplete="off"><span class="qres"></span></div>`).join('') +
      '<div class="bar"><button class="btn primary" id="cq">Check answers</button></div>'
    : '<span class="muted small">Log some longer topic notes first (3+ words) to make a quiz.</span>';
  const c = $('#cq');
  if (c) c.onclick = () => {
    let s = 0;
    document.querySelectorAll('[data-ans]').forEach(inp => {
      const ok = inp.value.trim().toLowerCase() === inp.dataset.ans;
      s += ok;
      inp.nextElementSibling.innerHTML = ok ? '<span class="good">✓</span>' : '<span class="bad">' + esc(inp.dataset.ans) + '</span>';
    });
    say('Quiz score: ' + s + '/' + pool.length);
  };
};

/* ---------------- manage: catch-up, backup, erase ---------------- */
$('#md').value = today();
$('#d1').value = today(); $('#d2').value = today();
$('#ma').onclick = () => {
  const ok = addTopic($('#ms').value, $('#mt').value, $('#md').value);
  if (ok) { $('#mt').value = ''; save(); render(); say('Saved.'); }
  else say('Fill in subject and topic (or it already exists).');
};
$('#ex').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(db)], { type: 'application/json' }));
  a.download = 'milo_backup_' + today() + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('#im').onclick = () => $('#fi').click();
$('#fi').onchange = async e => {
  try {
    const j = JSON.parse(await e.target.files[0].text());
    if (!Array.isArray(j.topics) || !Array.isArray(j.dues)) throw 0;
    db = j;
    delete db.sample;
    db.nid = Math.max(1, +(db.nid || 1), ...db.topics.map(t => (+t.id || 0) + 1), ...db.dues.map(t => (+t.id || 0) + 1));
    save(); render(); say('Backup restored.');
  } catch (x) { say('That file is not a MILO backup.'); }
  e.target.value = '';
};
$('#wipe').onclick = () => {
  if (confirm('Erase all topics and dues on this device?')) {
    db = { topics: [], dues: [], nid: 1 };
    save(); render(); say('All data erased.');
  }
};

/* ---------------- optional in-browser AI (no key) ---------------- */
const V = '0.2.85', CDNS = [
  'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@' + V + '/lib/index.js',
  'https://esm.run/@mlc-ai/web-llm@' + V,
  'https://unpkg.com/@mlc-ai/web-llm@' + V + '/lib/index.js',
  'https://esm.sh/@mlc-ai/web-llm@' + V
];
async function loadLib() {
  let err;
  for (const u of CDNS) { try { const m = await import(u); if (m.CreateMLCEngine) return m; } catch (e) { err = e; } }
  throw new Error('could not download the AI library from any source (' + String(err && err.message || err).slice(0, 50) + '). Check your connection, or disable ad blockers and VPNs for this site');
}
let engine = null, busy = false;
const MODE_OFF = 'Notes mode · <a href="#" id="aiq">Turn on MILO AI</a> to ask study doubts (optional, free, no key)';
function setMode(x) {
  $('#mode').innerHTML = x;
  const q = $('#aiq');
  if (q) q.onclick = e => { e.preventDefault(); $('#ai').click(); };
}
$('#ai').onclick = async () => {
  if (busy || engine) return;
  const st = t => {
    $('#ais').textContent = t;
    setMode('MILO AI · ' + esc(t) + (!busy && !engine ? ' · <a href="#" id="aiq">Try again</a>' : ''));
  };
  if (!navigator.gpu) { st('this browser has no WebGPU, so MILO AI is unavailable here. Notes mode still works.'); return; }
  busy = true;
  try {
    st('loading the AI library, then the model (first time is a large download)...');
    const { CreateMLCEngine } = await loadLib();
    engine = await CreateMLCEngine('Llama-3.2-1B-Instruct-q4f16_1-MLC', { initProgressCallback: r => st(r.text) });
    busy = false; $('#askb').hidden = false;
    st('ready. Type a question and press Ask AI (or Enter if it starts like a question).');
    $('#in').placeholder = 'Ask a doubt, or log topics and dues...';
  } catch (e) {
    busy = false; engine = null;
    st('could not load the model (' + String(e.message || e).slice(0, 80) + '). Notes mode still works.');
  }
};
$('#askb').onclick = () => {
  const v = $('#in').value.trim(); if (!v) return;
  $('#in').value = ''; ask(v);
};
async function ask(q) {
  say('Thinking...');
  try {
    const r = await engine.chat.completions.create({
      messages: [
        { role: 'system', content: 'You are MILO, a friendly study helper. Explain clearly with one short example, under 150 words.' },
        { role: 'user', content: q }
      ]
    });
    say(r.choices[0].message.content);
  } catch (e) { say('The AI hit an error. Try again.'); }
}

/* ---------------- install / service worker / start ---------------- */
let dp;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); dp = e; });
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) $('#inst').hidden = true;
$('#inst').onclick = async () => {
  if (dp) { dp.prompt(); await dp.userChoice; dp = null; return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  say(ios ? 'On iPhone: open this page in Safari, tap the Share button, then Add to Home Screen.'
    : 'Open the browser menu (the three dots) and choose Install app or Add to Home screen. If you do not see it, use Chrome or Edge and avoid private windows.');
};
addEventListener('appinstalled', () => { $('#inst').hidden = true; });
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => { }));

setMode(MODE_OFF);
render();
