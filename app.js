'use strict';
/* MILO — fast study planner. Data stays in this browser (localStorage).
   Cloud sync is optional: notes are locked with AES-GCM in this browser before upload. */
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
const fmtStamp = ts => { const d = new Date(ts); return d.getDate() + ' ' + M3[d.getMonth()] + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };

/* ---------------- data (same shape as before, so old data keeps working) ---------------- */
const KEY = 'milo_v3';
const SYNC_KEY = 'milo_sync_v1';
let syncCfg = {};
try { const j = JSON.parse(localStorage.getItem(SYNC_KEY)); if (j && typeof j === 'object') syncCfg = j; } catch (e) { syncCfg = {}; }
let syncTimer = 0, syncing = false, noTouch = false;
let engine = null, busy = false;
let db;
try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
const hadData = !!(db && Array.isArray(db.topics) && Array.isArray(db.dues));
if (!hadData) db = sampleData();
fixNid();
function fixNid() {
  db.topics = Array.isArray(db.topics) ? db.topics : [];
  db.dues = Array.isArray(db.dues) ? db.dues : [];
  let n = Math.max(1, +(db.nid || 1));
  for (const t of db.topics) n = Math.max(n, (+t.id || 0) + 1);
  for (const t of db.dues) n = Math.max(n, (+t.id || 0) + 1);
  db.nid = n;
}
const save = () => {
  if (!noTouch) db.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { }
  if (!noTouch) schedulePush();
};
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
let undoSnap = null, undoTimer = 0;

/* ---------------- starter templates (1-click load, 1-click clear) ---------------- */
const TEMPLATES = [
  { id: 'btech', name: 'B.Tech Sem 1', emoji: '🛠️', build: (T, U) => {
    T('Mathematics I', 'Limits and continuity', 0);
    T('Physics', 'Newton\'s laws: pulley problems', 0);
    T('Computer Science', 'Loops and conditionals in C', 1);
    T('Basic Electrical', 'Ohm\'s law and resistor networks', 1);
    T('Communication Skills', 'Group discussion: structure and tips', 2);
    T('Engineering Graphics', 'Orthographic projection basics', 3);
    T('Mathematics I', 'Matrices: rank and inverse', 7);
    T('Computer Science', 'Functions and pointers intro', 14);
    U('Mathematics I', 'Tutorial sheet 1: limits', 1);
    U('Physics', 'Lab record: vernier calipers', 2);
    U('Computer Science', 'Lab 2: loop programs', 3);
    U('Basic Electrical', 'Quiz: Ohm\'s law and networks', 5, false, '09:00');
    U('Communication Skills', 'Presentation: my home town', 7);
    U('Mathematics I', 'Watch: matrices recap', -1, true);
  } },
  { id: 'premed', name: 'Pre-Med', emoji: '🩺', build: (T, U) => {
    T('Biology', 'Cell cycle and mitosis', 0);
    T('Chemistry', 'Chemical bonding: VSEPR theory', 0);
    T('Anatomy', 'Bones of the upper limb', 1);
    T('Physics', 'Optics: lens formula', 2);
    T('Psychology', 'Classical conditioning', 3);
    T('Organic Chemistry', 'Isomerism: chain and position', 7);
    U('Biology', 'Quiz: mitosis and meiosis', 1, false, '08:00');
    U('Chemistry', 'Problem set: mole concept', 2);
    U('Anatomy', 'Lab: identify upper limb bones', 4);
    U('Organic Chemistry', 'Reading: reaction mechanisms', 6);
    U('Physics', 'Numericals: lenses and mirrors', -1);
    U('Biology', 'Watch: cell division video', -2, true);
  } },
  { id: 'school', name: 'Class 12 Science', emoji: '🎒', build: (T, U) => {
    T('Physics', 'Current electricity: numericals', 0);
    T('Chemistry', 'Electrochemistry: galvanic cells', 0);
    T('Maths', 'Integration by parts', 1);
    T('Biology', 'Genetics: Mendel\'s laws', 1);
    T('English', 'Flamingo: prose summary', 3);
    T('Chemistry', 'Periodic table: trends', 7);
    U('Physics', 'Practical record: optics', 2);
    U('Maths', 'Sample paper: calculus section', 4);
    U('Chemistry', 'Revision: p-block elements', 5);
    U('Biology', 'Diagram practice: reproduction', 7);
    U('English', 'Writing skills: formal letter', -1);
  } },
  { id: 'bcom', name: 'B.Com / BBA Sem 1', emoji: '📊', build: (T, U) => {
    T('Accountancy', 'Journal entries and ledgers', 0);
    T('Business Studies', 'Forms of business organisation', 0);
    T('Economics', 'Demand and supply basics', 1);
    T('Maths', 'Permutations and combinations', 2);
    T('English', 'Business letter writing', 3);
    T('Accountancy', 'Trial balance and errors', 7);
    U('Accountancy', 'Practice set: journal entries', 1);
    U('Economics', 'Quiz: elasticity of demand', 3, false, '10:00');
    U('Business Studies', 'Project: pick a company', 5);
    U('Maths', 'Problem set: permutations', 6);
    U('English', 'Presentation: my career plan', -1);
  } }
];
function buildTemplate(tpl) {
  const t0 = today();
  const d = { topics: [], dues: [], nid: 1, template: tpl.id };
  const T = (s, t, ago) => d.topics.push({ id: d.nid++, s, t, d: addDays(t0, -ago) });
  const U = (s, t, days, done, tm) => {
    const o = { id: d.nid++, s, t, d: days == null ? 'TBD' : addDays(t0, days), done: !!done };
    if (tm) o.tm = tm;
    d.dues.push(o);
  };
  tpl.build(T, U);
  return d;
}
function loadTemplate(id) {
  const tpl = TEMPLATES.find(t => t.id === id); if (!tpl) return;
  db = buildTemplate(tpl);
  fixNid(); weekOff = 0; daySel = null;
  save(); render();
  say(tpl.name + ' starter is loaded. Clear it in one click any time.');
  $('#in').focus();
}
function clearStarter() {
  const snap = JSON.stringify(db);
  db = { topics: [], dues: [], nid: 1 };
  weekOff = 0; daySel = null;
  save(); render();
  say('Cleared. Your planner is blank. Pick a starter above, or type your first topic.', snap);
  $('#in').focus();
}

/* ---------------- date + time parsing (natural language) ---------------- */
const MO_RE = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
const WD_RE = 'sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:r(?:s(?:day)?)?)?|fri(?:day)?|sat(?:urday)?';
function mk(d, mo, y) {
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const chk = new Date(y || new Date().getFullYear(), mo - 1, d);
  if (chk.getMonth() !== mo - 1) return null;
  if (y) return y + '-' + pad(mo) + '-' + pad(d);
  const cy = new Date().getFullYear();
  let r = cy + '-' + pad(mo) + '-' + pad(d);
  if (r < today()) r = (cy + 1) + '-' + pad(mo) + '-' + pad(d);
  return r;
}
function parseDate(t) {
  const s = ' ' + String(t).toLowerCase().replace(/,/g, ' ') + ' '; const t0 = today(); let m;
  if (m = s.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/)) return m[1] + '-' + pad(+m[2]) + '-' + pad(+m[3]);
  if (/\bday after tomorrow\b/.test(s)) return addDays(t0, 2);
  if (/\b(tomorrow|tmrw|tomorow|tommorow)\b/.test(s)) return addDays(t0, 1);
  if (/\b(today|tonight|tonite)\b/.test(s)) return t0;
  if (m = s.match(/\bin (\d+|a|an|one|two|three|four|five|six|seven) (days?|weeks?|months?)\b/)) {
    const n = ({ a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 })[m[1]] || +m[1] || 1;
    return addDays(t0, /week/.test(m[2]) ? n * 7 : /month/.test(m[2]) ? n * 30 : n);
  }
  if (/\bnext week\b/.test(s)) return addDays(t0, 7);
  if (/\bnext month\b/.test(s)) return addDays(t0, 30);
  if (/\bweekend\b/.test(s)) { const cur = new Date().getDay(); return addDays(t0, cur === 0 || cur === 6 ? 0 : 6 - cur); }
  if (m = s.match(new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?[ -]?(' + MO_RE + ')\\b'))) return mk(+m[1], MON.indexOf(m[2].slice(0, 3)) + 1);
  if (m = s.match(new RegExp('\\b(' + MO_RE + ')\\.? (\\d{1,2})(?:st|nd|rd|th)?\\b'))) return mk(+m[2], MON.indexOf(m[1].slice(0, 3)) + 1);
  if (m = s.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/)) { let y = m[3] ? +m[3] : null; if (y != null && y < 100) y += 2000; return mk(+m[1], +m[2], y); }
  if (m = s.match(new RegExp('\\b(next |this |coming |on |by )?(' + WD_RE + ')\\b'))) {
    const want = DAYS.indexOf(m[2].slice(0, 3)), cur = new Date().getDay(); let n = (want - cur + 7) % 7 || 7;
    if (m[1] === 'next ' && want > cur) n += 7;
    return addDays(t0, n);
  }
  return null;
}
function parseTime(t) {
  const s = String(t).toLowerCase(); let m;
  if (m = s.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)\b/)) {
    let h = +m[1]; const mi = +(m[2] || 0); if (h < 1 || h > 12 || mi > 59) return null;
    if (m[3] === 'am' && h === 12) h = 0;
    if (m[3] === 'pm' && h < 12) h += 12;
    return pad(h) + ':' + pad(mi);
  }
  if (m = s.match(/\b(?:at|@)\s*(\d{1,2})(?:[:.](\d{2}))?\b/)) {
    const h = +m[1], mi = +(m[2] || 0); if (h > 23 || mi > 59) return null;
    return pad(h) + ':' + pad(mi);
  }
  return null;
}

/* ---------------- rule-based reading of a capture line ---------------- */
const SUBJECT_WORDS = [
  [/anatom|physiolog|bone|muscle|nerve|limb|organ system/i, 'Anatomy'],
  [/math|algebra|calculus|matrix|matrices|eigen|integral|derivative|theorem|geometry|trigono|statistic|permutation|combination/i, 'Maths'],
  [/physic|mechanics|optics|electromagnet|thermodynamic|quantum|kinematic|lens|mirror|electricity/i, 'Physics'],
  [/electr|circuit|voltage|current|ohm|kirchhoff|transformer|semiconductor/i, 'Basic Electrical'],
  [/organic|isomer|alkane|alkene|benzene|functional group/i, 'Organic Chemistry'],
  [/chem|mole|titration|inorganic|reaction|periodic table|acid|base|bonding|vsepr|electrochem/i, 'Chemistry'],
  [/bio|mitosis|meiosis|cell|gene|genetic|photosynth|ecosystem|dna|enzyme|mendel|organism/i, 'Biology'],
  [/comput|\bcs\b|program|coding|code|python|java|c\+\+|algorithm|recursion|data structure|\bdbms\b|network|big-o|software|web dev|html|javascript|loop|pointer|\bai\b|machine learning/i, 'Computer Science'],
  [/psych|memory|cognitive|behaviou?r|freud|piaget|conditioning/i, 'Psychology'],
  [/histor|revolution|empire|mughal|colonial|independence|world war/i, 'History'],
  [/account|balance sheet|journal entry|ledger|debit|credit|\bgst\b|trial balance/i, 'Accountancy'],
  [/econom|micro|macro|\bgdp\b|inflation|demand|supply|market|elasticity/i, 'Economics'],
  [/english|literature|poetry|essay|shakespear|macbeth|flamingo|grammar|novel|comprehension|writing|letter/i, 'English'],
  [/business|management|marketing|finance|entrepreneur|organisation/i, 'Business Studies'],
  [/law|constitution|contract|tort|jurisprudence/i, 'Law'],
  [/environ|climate|geograph|geology/i, 'Environmental Science'],
  [/communicat|presentation|group discussion|seminar|interview/i, 'Communication Skills'],
  [/graphic|drawing|\bcad\b|projection|isometric/i, 'Engineering Graphics']
];
const DUE_STRONG = /\b(due|deadline|submit|submission|turn in|hand in|upload|assignment|homework|hw|exam|test|quiz|viva|problem set|practical|lab record|practical record)\b/i;
const NOT_SUBJ = /^(read|write|do|finish|revise|rev|study|learn|watch|make|submit|complete|solve|practice|practise|prepare|review|note|notes|remind|remember|todo|to do|to-do|due|deadline|hw|homework|assignment|exam|test|quiz|lab|presentation|project|essay|problem set|try|check|see|look|find|ask|email|call|buy|bring|print|upload|revise)\b/i;
const normSubj = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function canonSubj(s) {
  const n = normSubj(s);
  const hit = subjectsList().find(c => normSubj(c.s) === n);
  return hit ? hit.s : s;
}
const QW = /^(what|why|how|when|where|who|which|is|are|was|were|does|do|did|can|could|should|would|will|explain|define|difference|differentiate|solve|derive|prove|tell|give|describe|summari[sz]e|compare|list|show|example|meaning)\b/i;
const isQ = v => /\?\s*$/.test(v) || (!/^[^:?]{1,30}:\s*\S/.test(v) && QW.test(v));
function looksLikeSubject(s) {
  s = String(s).trim();
  if (!/^[\p{L}][\p{L}\s.&+#-]{0,31}$/u.test(s)) return false;
  if (s.split(/\s+/).length > 4) return false;
  return !NOT_SUBJ.test(s);
}
function inferSubject(text) {
  const subs = subjectsList().map(c => c.s);
  const nt = ' ' + normSubj(text) + ' ';
  let best = null, bestLen = 0;
  for (const s of subs) {
    const n = normSubj(s); if (!n) continue;
    if (nt.includes(' ' + n + ' ') && n.length > bestLen) { best = s; bestLen = n.length; }
  }
  if (best) return best;
  for (const [re, name] of SUBJECT_WORDS) {
    if (!re.test(text)) continue;
    const g = normSubj(name);
    const hit = subs.find(s => { const n = normSubj(s); return n.includes(g.slice(0, 4)) || g.includes(n.slice(0, 4)); });
    return hit || name;
  }
  return 'General';
}
function readLines(text, forcedSubj) {
  let last = null; const out = [];
  for (const line of String(text).split(/\n+/).map(x => x.trim()).filter(Boolean)) {
    let subj = forcedSubj || last, raw = line, explicit = false, m;
    raw = raw.replace(/^[-*•]\s+/, '');
    if (m = raw.match(/^([^:]{1,32}):\s*(.+)$/)) {
      const pre = m[1].trim();
      if (forcedSubj) { if (normSubj(pre) === normSubj(forcedSubj)) raw = m[2].trim(); }
      else if (looksLikeSubject(pre)) { subj = canonSubj(pre); raw = m[2].trim(); explicit = true; last = subj; }
    }
    if (!subj) subj = inferSubject(raw);
    const date = parseDate(raw), tm = parseTime(raw);
    const isDue = DUE_STRONG.test(raw) || (!!date && date !== today());
    out.push({ subj, body: raw, date, tm, isDue, explicit, question: isQ(line) });
  }
  return out;
}

/* ---------------- add / parse chat text ---------------- */
function addTopic(subj, topic, date) {
  subj = (subj || 'General').trim(); topic = (topic || '').trim(); date = date || today();
  if (!topic || db.topics.some(t => t.s.toLowerCase() == subj.toLowerCase() && t.t.toLowerCase() == topic.toLowerCase() && t.d == date)) return false;
  if (!db.topics.length && !db.dues.length) { delete db.sample; delete db.template; }
  db.topics.push({ id: db.nid++, s: subj, t: topic, d: date });
  return true;
}
function addDue(subj, task, date, tm) {
  subj = (subj || 'General').trim(); task = (task || '').trim(); date = date || 'TBD';
  if (!task || db.dues.some(x => x.s.toLowerCase() == subj.toLowerCase() && x.t.toLowerCase() == task.toLowerCase() && x.d == date && !x.done)) return false;
  if (!db.topics.length && !db.dues.length) { delete db.sample; delete db.template; }
  const o = { id: db.nid++, s: subj, t: task, d: date, done: false };
  if (tm) o.tm = tm;
  db.dues.push(o);
  return true;
}
function handle(text, forcedSubj) {
  let nt = 0, nd = 0, skip = 0;
  for (const p of readLines(text, forcedSubj)) {
    if (p.isDue) addDue(p.subj, p.body, p.date || 'TBD', p.tm) ? nd++ : skip++;
    else addTopic(p.subj, p.body) ? nt++ : skip++;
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
  [/physic|mechanic|optic|astronom|electric|thermo|graphic|drawing/i, 'cover-physics'],
  [/english|literature|\blit\b|reading|writing|poetry|essay|language|french|spanish|german|hindi|philosoph|communicat/i, 'cover-lit'],
  [/comput|\bcs\b|program|code|coding|software|algorithm|data|machine learning|\bai\b|web|python|java/i, 'cover-cs'],
  [/bio|chem|science|lab|medical|medicine|nursing|anatom|botan|zoolog|environ/i, 'cover-bio'],
  [/histor|geograph|\bgeo\b|politic|civic|social|law|econom|business|manage/i, 'cover-history']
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
const dueStamp = x => x.d === 'TBD' ? 'No date set' : fmtD(x.d) + (x.tm ? ' ' + x.tm : '');
const dueStampShort = x => x.d === 'TBD' ? 'No date' : fmtD(x.d) + (x.tm ? ' ' + x.tm : '');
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

/* ---------------- reply line with undo ---------------- */
function say(t, snap) {
  const r = $('#reply'); r.hidden = false;
  clearTimeout(undoTimer);
  undoSnap = snap || null;
  if (snap) {
    r.innerHTML = esc(t) + ' <button class="linkish" type="button" data-a="undo">Undo</button>';
    undoTimer = setTimeout(() => { undoSnap = null; r.textContent = t; }, 12000);
  } else {
    r.textContent = t;
  }
}
function undoLast() {
  if (!undoSnap) return;
  let snap = undoSnap; undoSnap = null; clearTimeout(undoTimer);
  try { db = JSON.parse(snap); } catch (e) { return; }
  fixNid(); save(); render(); say('Undone.');
}

/* ---------------- live "what MILO reads" preview ---------------- */
function previewQuick() {
  const el = $('#mode'); if (!el) return;
  const v = $('#in').value.trim();
  if (!v) {
    el.innerHTML = '⚡ <b>3-second capture</b> — type it and press Enter. You do not need to write the subject in front. Press <b>/</b> to jump here.';
    return;
  }
  const items = readLines(v); const p = items[0];
  const what = p.isDue ? 'Due' : (p.question && engine ? 'Ask AI' : 'Topic');
  const tail = p.isDue ? (p.date ? fmtD(p.date) + (p.tm ? ' ' + p.tm : '') : 'no date yet') : 'today';
  const more = items.length > 1 ? ' · +' + (items.length - 1) + ' more line' + (items.length > 2 ? 's' : '') : '';
  el.innerHTML = `MILO reads: <b>${esc(what)}</b> · <b>${esc(p.subj)}</b> · ${esc(tail)}${more}`;
}

/* ---------------- render: starter card ---------------- */
function renderStart() {
  const box = $('#start'); if (!box) return;
  const empty = !db.topics.length && !db.dues.length;
  const starter = db.sample || db.template;
  box.hidden = !(empty || starter);
  if (box.hidden) return;
  const tpl = TEMPLATES.find(t => t.id === db.template);
  $('#startTitle').textContent = empty ? 'Pick a starter planner'
    : db.sample ? 'Sample planner is loaded'
      : (tpl ? tpl.name + ' starter is loaded' : 'Starter is loaded');
  $('#startLede').textContent = empty
    ? 'One click loads real courses, topics and to-dos for your course. Not your course? Type your own in the bar above.'
    : 'Look around, add your own items, or clear it in one click. Undo is shown after you clear.';
  $('#clearStarter').hidden = empty;
  $('#tpls').innerHTML = TEMPLATES.map(t => {
    const d = buildTemplate(t);
    const subs = new Set(d.topics.map(x => x.s).concat(d.dues.map(x => x.s)));
    const on = db.template === t.id ? ' on' : '';
    return `<button class="tpl${on}" type="button" data-a="tpl" data-id="${t.id}">
      <span class="tpl-e" aria-hidden="true">${t.emoji}</span>
      <span><b>${esc(t.name)}</b><small>${subs.size} courses · ${d.topics.length + d.dues.length} items</small></span></button>`;
  }).join('');
}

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
      return `<div class="it"><div><b>${esc(x.s)}</b> ${esc(x.t)}<br><span class="it-w ${lvlClass(lv)}">${dueStampShort(x)} · ${w}</span></div>` +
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
    $('#courses').innerHTML = '<div class="empty" style="grid-column:1/-1">No courses yet. Pick a starter above in one click, or type <b>Maths: eigenvalues intro</b> in the quick-add bar.</div>';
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
      <div class="todo-meta"><button class="tag sub" data-a="course" data-sub="${esc(x.s)}">${esc(x.s)}</button><span class="when ${lvlClass(lv)}">${dueStamp(x)} · ${w}</span></div>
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

  if (daySel) {
    const items = db.dues.filter(x => x.d === daySel).sort((a, b) => Number(a.done) - Number(b.done) || a.id - b.id);
    $('#todos').innerHTML = `<div class="todo-dayhead"><span>${longD(daySel)}</span><button class="linkish" data-a="dayall">Show all</button></div>` +
      (items.length ? items.map(todoRow).join('') : '<div class="empty">Nothing due on this day.</div>');
    return;
  }
  const pending = pend.slice().sort(byDue);
  const done = db.dues.filter(x => x.done).sort((a, b) => a.id - b.id).reverse();
  let html = pending.length ? pending.map(todoRow).join('') : '<div class="empty">Nothing pending. Add a due above, e.g. <b>physics lab report due friday</b>.</div>';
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
  renderToday(); renderSticky(); renderCourses(); renderTodos(); renderSlate(); renderStats(); renderStart(); previewQuick();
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
        <div class="todo-main"><div class="todo-t">${esc(x.t)}</div><div class="todo-meta"><span class="when ${lvlClass(lv)}">${dueStamp(x)} · ${w}</span></div></div>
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
function submitQuick() {
  const v = $('#in').value.trim(); if (!v) return;
  if (isQ(v) && engine) { $('#in').value = ''; previewQuick(); return ask(v); }
  const snap = JSON.stringify(db);
  $('#in').value = '';
  say(handle(v), snap);
  previewQuick();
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
  if (f) { $('#in').value = f.dataset.fill; $('#in').focus(); previewQuick(); return; }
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
  else if (a === 'tpl') { loadTemplate(b.dataset.id); return; }
  else if (a === 'clearstarter') { clearStarter(); return; }
  else if (a === 'undo') { undoLast(); return; }
  else return;
  save(); render();
  if (modalSubj) renderCourse();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (modalSubj) closeCourse(); else if (document.activeElement === $('#in')) $('#in').blur(); return; }
  if (e.key === '/' && !modalSubj && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    e.preventDefault(); $('#in').focus(); $('#quick').scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
});
$('#in').addEventListener('input', previewQuick);
$('#fab').onclick = () => { $('#quick').scrollIntoView({ block: 'center', behavior: 'smooth' }); $('#in').focus({ preventScroll: true }); };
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
    delete db.sample; delete db.template;
    fixNid();
    save(); render(); say('Backup restored.');
  } catch (x) { say('That file is not a MILO backup.'); }
  e.target.value = '';
};
$('#wipe').onclick = () => {
  if (confirm('Erase all topics and dues on this device?')) {
    db = { topics: [], dues: [], nid: 1 };
    weekOff = 0; daySel = null;
    save(); render(); say('All data erased.');
  }
};

/* ---------------- cloud sync: Supabase row + AES-GCM lock (passphrase never leaves this device) ---------------- */
const SYNC_WORDS = ['calm', 'brave', 'bright', 'clever', 'coral', 'crisp', 'eager', 'fable', 'gentle', 'happy', 'ivory', 'jolly', 'kind', 'lively', 'lucky', 'mango', 'merry', 'noble', 'olive', 'pearl', 'quick', 'river', 'sunny', 'tiger', 'urban', 'vivid', 'witty', 'zesty', 'amber', 'cloud', 'ember', 'frost'];
const syncReady = () => !!(window.MILO_SYNC && window.MILO_SYNC.url && window.MILO_SYNC.key);
const saveCfg = () => { try { localStorage.setItem(SYNC_KEY, JSON.stringify(syncCfg)); } catch (e) { } };
function syncNote(t) { const el = $('#syncmsg'); if (el) el.textContent = t; }
function newSyncCode() {
  const r = crypto.getRandomValues(new Uint32Array(2));
  return SYNC_WORDS[r[0] % SYNC_WORDS.length] + '-' + SYNC_WORDS[r[1] % SYNC_WORDS.length] + '-' + String(1000 + r[0] % 9000);
}
const normCode = s => String(s || '').toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
function b64u(bytes) { let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64u(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '=';
  const bin = atob(str), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function deriveKey(code, pass) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('milo-sync:' + code), iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(obj, code, pass) {
  const key = await deriveKey(code, pass);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
  const out = new Uint8Array(12 + ct.byteLength); out.set(iv, 0); out.set(new Uint8Array(ct), 12);
  return 'm1:' + b64u(out);
}
async function openSeal(blob, code, pass) {
  let raw;
  try { if (!/^m1:/.test(blob)) throw 0; raw = unb64u(blob.slice(3)); } catch (e) { throw new Error('bad format'); }
  const key = await deriveKey(code, pass);
  let pt;
  try { pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12)); }
  catch (e) { throw new Error('bad pass'); }
  try { return JSON.parse(new TextDecoder().decode(pt)); } catch (e) { throw new Error('bad format'); }
}
const apiBase = () => String(window.MILO_SYNC.url).replace(/\/+$/, '');
const apiHead = extra => Object.assign({ apikey: window.MILO_SYNC.key, Authorization: 'Bearer ' + window.MILO_SYNC.key, 'Content-Type': 'application/json' }, extra || {});
async function cloudGet(code) {
  const r = await fetch(apiBase() + '/rest/v1/milo_sync?code=eq.' + encodeURIComponent(code) + '&select=blob,updated_at', { headers: apiHead() });
  if (!r.ok) throw new Error('cloud error ' + r.status);
  const rows = await r.json();
  return rows && rows[0] ? rows[0] : null;
}
async function cloudPut(code, blob, updated_at) {
  const r = await fetch(apiBase() + '/rest/v1/milo_sync?on_conflict=code', { method: 'POST', headers: apiHead({ Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify({ code, blob, updated_at }) });
  if (!r.ok) throw new Error('cloud error ' + r.status);
}
function errText(e) {
  const m = String(e && e.message || e);
  if (/no data/i.test(m)) return 'No planner in the cloud for this code yet. Press Upload this device first.';
  if (/bad pass/.test(m)) return 'Wrong passphrase for this code (or the cloud copy is damaged).';
  if (/bad format/.test(m)) return 'The cloud copy for this code is damaged. Upload from this device to fix it.';
  if (/cloud error 40[13]/.test(m)) return 'The sync server refused the key. Check sync-config.js.';
  if (/cloud error 404/.test(m)) return 'The sync table is missing. Run the SQL from the README in Supabase.';
  if (/cloud error/.test(m)) return 'The sync server said: ' + m + '. Check the SQL setup in the README.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Could not reach the sync server. Check your internet connection.';
  return m.slice(0, 120);
}
function syncUI() {
  const setup = $('#syncSetup'), form = $('#syncForm'); if (!setup || !form) return;
  const ok = syncReady();
  setup.hidden = ok; form.hidden = !ok;
  if (!ok) return;
  if ($('#synccode') !== document.activeElement) $('#synccode').value = syncCfg.code || '';
  if ($('#syncpass') !== document.activeElement) $('#syncpass').value = syncCfg.pass || '';
  $('#syncauto').checked = !!syncCfg.auto;
  if (syncCfg.last && !$('#syncmsg').textContent) syncNote('Last synced: ' + fmtStamp(syncCfg.last));
}
function syncCreds() {
  if (!window.crypto || !crypto.subtle) { syncNote('Cloud sync needs a secure page (https). Open MILO on its https address.'); return null; }
  const code = normCode($('#synccode').value), pass = $('#syncpass').value.trim();
  if (code.length < 4) { syncNote('Make a sync code first (4+ letters, numbers or dashes).'); return null; }
  if (pass.length < 4) { syncNote('Type a passphrase of 4+ characters. Use the same one on every device.'); return null; }
  return { code, pass };
}
async function pushCloud(code, pass) {
  const now = Date.now();
  delete db.sample; delete db.template;
  noTouch = true; db.at = now;
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { }
  noTouch = false;
  render();
  const blob = await seal({ v: 1, data: { topics: db.topics, dues: db.dues, nid: db.nid } }, code, pass);
  await cloudPut(code, blob, now);
  Object.assign(syncCfg, { code, pass, last: now }); saveCfg();
  return now;
}
async function pullCloud(code, pass) {
  const row = await cloudGet(code);
  if (!row || !row.blob) throw new Error('no data');
  const payload = await openSeal(row.blob, code, pass);
  const d = payload && payload.data;
  if (!d || !Array.isArray(d.topics) || !Array.isArray(d.dues)) throw new Error('bad format');
  noTouch = true;
  db = { topics: d.topics, dues: d.dues, nid: 1, at: +row.updated_at || Date.now() };
  fixNid();
  save(); noTouch = false;
  Object.assign(syncCfg, { code, pass, last: +row.updated_at || Date.now() }); saveCfg();
  weekOff = 0; daySel = null;
  render(); syncUI();
  return syncCfg.last;
}
function schedulePush() {
  if (!syncCfg.auto || !syncCfg.code || !syncCfg.pass || !syncReady() || noTouch || db.sample || db.template) return;
  clearTimeout(syncTimer);
  if (syncing) { syncTimer = setTimeout(schedulePush, 2500); return; }
  syncTimer = setTimeout(async () => {
    if (syncing) { schedulePush(); return; }
    syncing = true;
    try {
      const at = await pushCloud(syncCfg.code, syncCfg.pass);
      syncNote('Synced ✓ · ' + fmtStamp(at));
    } catch (e) { syncNote('Sync failed: ' + errText(e)); }
    finally { syncing = false; }
  }, 1800);
}
async function autoSyncStart() {
  if (!syncCfg.auto || !syncCfg.code || !syncCfg.pass || !syncReady() || syncing) return;
  const code = syncCfg.code, pass = syncCfg.pass, last = syncCfg.last || 0;
  syncing = true;
  try {
    syncNote('Checking the cloud...');
    const row = await cloudGet(code);
    if (!row || !row.updated_at) { syncNote('No cloud copy yet.'); syncing = false; schedulePush(); return; }
    const remote = +row.updated_at;
    const dirty = !db.sample && !db.template && (db.at || 0) > last;
    if (remote > last && !dirty) {
      await pullCloud(code, pass);
      syncNote('Updated from cloud ✓ · ' + fmtStamp(remote));
    } else if (dirty) {
      if (remote > (db.at || 0)) syncNote('The cloud has newer changes. Open Manage → Download from cloud to get them (this replaces this device\'s copy).');
      else { const at = await pushCloud(code, pass); syncNote('Synced ✓ · ' + fmtStamp(at)); }
    } else syncNote('Up to date ✓');
  } catch (e) { syncNote('Cloud sync: ' + errText(e)); }
  finally { syncing = false; }
}
$('#newcode').onclick = () => {
  $('#synccode').value = newSyncCode();
  syncNote('New code made. Now type a passphrase you will remember, then press Upload this device.');
  $('#syncpass').focus();
};
$('#syncup').onclick = async () => {
  const c = syncCreds(); if (!c || syncing) return;
  if (db.sample) { syncNote('This device shows sample data. Download from the cloud to get your planner, or add your own items first.'); return; }
  syncing = true;
  try {
    syncNote('Checking the cloud...');
    const row = await cloudGet(c.code);
    const last = syncCfg.code === c.code ? (syncCfg.last || 0) : 0;
    if (row && +row.updated_at !== last && !confirm('The cloud already has a planner for this code. Replace it with this device\'s planner?')) { syncNote('Upload cancelled.'); return; }
    syncNote('Locking and uploading...');
    const now = await pushCloud(c.code, c.pass);
    syncNote('Uploaded ✓ · ' + fmtStamp(now));
    say('Uploaded to cloud. On your other device, type the same code and passphrase, then press Download from cloud.');
  } catch (e) { syncNote('Upload failed: ' + errText(e)); }
  finally { syncing = false; }
};
$('#syncdown').onclick = async () => {
  const c = syncCreds(); if (!c || syncing) return;
  const last = syncCfg.code === c.code ? (syncCfg.last || 0) : 0;
  const dirty = !db.sample && !db.template && (db.topics.length || db.dues.length) && (db.at || 0) > last;
  if (dirty && !confirm('This replaces the planner on this device with the cloud copy. Continue?')) return;
  syncing = true;
  try {
    syncNote('Checking the cloud...');
    const at = await pullCloud(c.code, c.pass);
    syncNote('Downloaded ✓ · ' + fmtStamp(at));
    say('Planner updated from the cloud.');
  } catch (e) { syncNote('Download failed: ' + errText(e)); }
  finally { syncing = false; }
};
$('#syncauto').onchange = () => {
  syncCfg.auto = $('#syncauto').checked; saveCfg();
  syncNote(syncCfg.auto ? 'Auto-sync is on. Changes upload after a short pause, and new devices download on open.' : 'Auto-sync is off.');
  if (syncCfg.auto) schedulePush();
};
$('#syncoff').onclick = () => {
  if (!confirm('Disconnect cloud sync on this device? Your planner stays here. Your cloud copy stays in the cloud.')) return;
  syncCfg = {}; saveCfg(); clearTimeout(syncTimer); syncNote(''); syncUI();
};

/* ---------------- optional in-browser AI (no key, needs WebGPU) ---------------- */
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
const setAI = t => { const el = $('#ais'); if (el) el.textContent = t; };
$('#ai').onclick = async () => {
  if (busy || engine) return;
  const st = t => setAI(t);
  if (!navigator.gpu) { st('This browser has no WebGPU, so MILO AI is unavailable here. Quick add and every other part of MILO still work.'); return; }
  busy = true;
  try {
    st('Loading the AI library, then the model (first time is a large download)...');
    const { CreateMLCEngine } = await loadLib();
    engine = await CreateMLCEngine('Llama-3.2-1B-Instruct-q4f16_1-MLC', { initProgressCallback: r => st(r.text) });
    busy = false; $('#askb').hidden = false;
    st('Ready. Type a question and press Ask AI (or Enter if it starts like a question).');
    $('#in').placeholder = 'Ask a doubt, or log topics and dues...';
    previewQuick();
  } catch (e) {
    busy = false; engine = null;
    st('Could not load the model (' + String(e.message || e).slice(0, 80) + '). Quick add and every other part of MILO still work.');
  }
};
$('#askb').onclick = () => {
  const v = $('#in').value.trim(); if (!v) return;
  $('#in').value = ''; previewQuick(); ask(v);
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
addEventListener('online', autoSyncStart);

syncUI();
render();
setTimeout(autoSyncStart, 700);
