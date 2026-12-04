/* Booklyn planning helpers: easy module setup, material ranking, coin history, pace and calendar grids.
   Pure logic (no page access), so it can be tested on its own. */

/* ---------- module setup ---------- */

/* "Computer Networks Basics" -> "CNB". Short names keep their letters ("Math" -> "MATH"). `taken` lists codes already used. */
export function autoCode(name, taken) {
  var words = String(name || '').replace(/[^A-Za-z0-9À-ɏ ]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  var small = /^(and|of|the|for|to|in|on|a|an|und|der|die|das|von|fur|für|de|la|le|et|y|el)$/i;
  var keep = words.filter(function (w) { return !small.test(w); });
  if (!keep.length) keep = words;
  var base = '';
  if (keep.length === 1) base = keep[0].slice(0, 5);
  else base = keep.slice(0, 6).map(function (w) { return w[0]; }).join('');
  base = base.toUpperCase().replace(/[^A-Z0-9À-ɏ]/g, '');
  if (!base) base = 'MOD';
  var used = {};
  (taken || []).forEach(function (c) { used[String(c).toUpperCase()] = 1; });
  if (!used[base]) return base;
  for (var i = 2; i < 100; i++) if (!used[base + i]) return base + i;
  return base + Date.now() % 1000;
}

function iso(d) {
  var m = d.getMonth() + 1, day = d.getDate();
  return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
}
/* A student who starts in week N today: the Monday of that week, minus N-1 weeks, is the start of teaching week 1.
   Weeks 1 to N-1 stay empty floors: nothing is flagged as late and nothing has to be recreated. */
export function weekStart(week, today) {
  var w = Math.max(1, Math.min(60, Math.floor(+week) || 1));
  var d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  var back = (d.getDay() + 6) % 7; /* Monday = 0 */
  d.setDate(d.getDate() - back - (w - 1) * 7);
  return iso(d);
}

/* Which week of a semester starting on `start` ('YYYY-MM-DD') it is on `today` (at least 1). */
export function weekOf(start, today) {
  var p = String(start || '').split('-');
  if (p.length !== 3) return 1;
  var s = new Date(+p[0], +p[1] - 1, +p[2]), t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(1, Math.floor((t - s) / (7 * 864e5)) + 1);
}

/* ---------- material ranking: slides first, long text last ---------- */
export function kindRank(name) {
  var n = String(name || '').toLowerCase();
  if (/\.(pptx|ppt|ppsx|pps|odp|key)$/.test(n)) return 0;   /* slides: short, one idea each */
  if (/\.pdf$/.test(n)) return 1;
  if (/\.(docx|doc|odt|rtf)$/.test(n)) return 2;
  return 3;
}
export function kindName(name) {
  var r = kindRank(name);
  return r === 0 ? 'slides' : r === 1 ? 'pdf' : r === 2 ? 'text' : 'other';
}
/* Order a list of {rec:{id,name}} by a student's choice. prefs: {fileId: 'off'|'first'}; off ones are dropped.
   Without a choice slides come first, then PDFs, then long text. */
export function orderSources(items, prefs) {
  prefs = prefs || {};
  var kept = items.filter(function (x) { return prefs[x.rec.id] !== 'off'; });
  return kept.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) {
    var fa = prefs[a.x.rec.id] === 'first' ? 0 : 1, fb = prefs[b.x.rec.id] === 'first' ? 0 : 1;
    return (fa - fb) || (kindRank(a.x.rec.name) - kindRank(b.x.rec.name)) || (a.i - b.i);
  }).map(function (o) { return o.x; });
}

/* ---------- coin history ---------- */
export var LEDGER_MAX = 60;
export function cleanLedger(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(function (e) { return e && typeof e === 'object' && +e.t > 0 && isFinite(+e.n) && +e.n !== 0; })
    .map(function (e) { return { t: Math.floor(+e.t), n: Math.max(-99999, Math.min(99999, Math.floor(+e.n))), why: String(e.why || '').slice(0, 120), mod: String(e.mod || '').slice(0, 40) }; })
    .slice(-LEDGER_MAX);
}
export function addLedger(list, n, why, mod, now) {
  n = Math.floor(+n) || 0;
  if (!n) return list;
  list.push({ t: now || Date.now(), n: n, why: String(why || '').slice(0, 120), mod: String(mod || '').slice(0, 40) });
  while (list.length > LEDGER_MAX) list.shift();
  return list;
}
export function ledgerTotals(list) {
  var earned = 0, spent = 0;
  list.forEach(function (e) { if (e.n > 0) earned += e.n; else spent -= e.n; });
  return { earned: earned, spent: spent };
}

/* ---------- pace: is a module on track for the week we are in? ---------- */
/* due: floors up to the current week that have material; litDue: how many of those have their light on;
   total / litTotal: the same for the whole module. Floors without material and weeks still to come never make a module late. */
export function pace(due, litDue, total, litTotal) {
  if (!total) return { state: 'empty', gap: 0 };
  if (!due) return { state: 'early', gap: 0 };
  var gap = Math.max(0, due - litDue);
  if (gap > 0) return { state: 'behind', gap: gap };
  return litTotal >= total ? { state: 'done', gap: 0 } : { state: 'track', gap: 0 };
}

/* ---------- calendar ---------- */
/* Weeks (Monday first) of a month as arrays of 7 cells: {iso, day, inMonth}. */
export function monthGrid(year, month) {
  var first = new Date(year, month, 1), lead = (first.getDay() + 6) % 7, out = [], d = new Date(year, month, 1 - lead);
  for (var w = 0; w < 6; w++) {
    var row = [];
    for (var i = 0; i < 7; i++) { row.push({ iso: iso(d), day: d.getDate(), inMonth: d.getMonth() === month }); d.setDate(d.getDate() + 1); }
    out.push(row);
    if (w >= 3 && d.getMonth() !== month && row[6].iso && !row[6].inMonth) break;
  }
  return out;
}
/* Group dated items ({date:'YYYY-MM-DD', ...}) by day. */
export function byDay(items) {
  var o = {};
  items.forEach(function (it) { if (it && /^\d{4}-\d{2}-\d{2}$/.test(String(it.date))) (o[it.date] = o[it.date] || []).push(it); });
  return o;
}
