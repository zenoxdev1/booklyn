import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../../app/js/plan.js';

test('autoCode builds a short code from the module name and keeps it unique', () => {
  assert.equal(P.autoCode('Computer Networks Basics', []), 'CNB');
  assert.equal(P.autoCode('Statistics for Computer Science Basics', []), 'SCSB');
  assert.equal(P.autoCode('Math', []), 'MATH');
  assert.equal(P.autoCode('Computer Networks Basics', ['CNB']), 'CNB2');
  assert.equal(P.autoCode('  ', []), 'MOD');
  assert.equal(P.autoCode('Analysis I', ['AI', 'AI2']), 'AI3');
});

test('weekStart: starting in week N puts week 1 N-1 Mondays back', () => {
  const wed = new Date(2026, 10, 25); // Wed 25 Nov 2026
  assert.equal(P.weekStart(1, wed), '2026-11-23');
  assert.equal(P.weekStart(10, wed), '2026-09-21');
  assert.equal(P.weekOf('2026-09-21', wed), 10);
  assert.equal(P.weekOf('', wed), 1);
  assert.equal(P.weekStart(0, wed), '2026-11-23');
});

test('orderSources puts slides first, honours student choices, drops switched-off files', () => {
  const items = [{ rec: { id: 'a', name: 'script.docx' } }, { rec: { id: 'b', name: 'notes.pdf' } }, { rec: { id: 'c', name: 'lecture.pptx' } }, { rec: { id: 'd', name: 'extra.pdf' } }];
  assert.deepEqual(P.orderSources(items).map(x => x.rec.id), ['c', 'b', 'd', 'a']);
  assert.deepEqual(P.orderSources(items, { a: 'first' }).map(x => x.rec.id), ['a', 'c', 'b', 'd']);
  assert.deepEqual(P.orderSources(items, { c: 'off' }).map(x => x.rec.id), ['b', 'd', 'a']);
  assert.equal(P.kindName('x.PPTX'), 'slides');
});

test('coin history keeps the newest entries and totals earned and spent', () => {
  const l = [];
  P.addLedger(l, 10, 'first light', 'm1', 1000);
  P.addLedger(l, -30, 'tree', '', 2000);
  P.addLedger(l, 0, 'nothing', '', 3000);
  assert.equal(l.length, 2);
  assert.deepEqual(P.ledgerTotals(l), { earned: 10, spent: 30 });
  for (let i = 0; i < 100; i++) P.addLedger(l, 1, 'x' + i, '', 4000 + i);
  assert.equal(l.length, P.LEDGER_MAX);
  assert.equal(l[l.length - 1].why, 'x99');
  assert.deepEqual(P.cleanLedger([{ t: 5, n: 3, why: 'a' }, { t: 'bad' }, null, { t: 6, n: 0 }]), [{ t: 5, n: 3, why: 'a', mod: '' }]);
  assert.deepEqual(P.cleanLedger('nope'), []);
});

test('pace: empty weeks never make a module late', () => {
  assert.equal(P.pace(0, 0, 0, 0).state, 'empty');          // no material at all
  assert.equal(P.pace(0, 0, 4, 0).state, 'early');          // material, but nothing is due yet
  assert.deepEqual(P.pace(3, 2, 6, 2), { state: 'behind', gap: 1 });
  assert.equal(P.pace(3, 3, 6, 3).state, 'track');
  assert.equal(P.pace(4, 4, 4, 4).state, 'done');
});

test('monthGrid starts on Monday and groups items by day', () => {
  const g = P.monthGrid(2026, 10); // November 2026 starts on a Sunday
  assert.equal(g[0].length, 7);
  assert.equal(g[0][6].iso, '2026-11-01');
  assert.equal(g[0][0].inMonth, false);
  assert.ok(g.length >= 5 && g.length <= 6);
  const d = P.byDay([{ date: '2026-11-03', x: 1 }, { date: '2026-11-03', x: 2 }, { date: 'bad' }]);
  assert.equal(d['2026-11-03'].length, 2);
});
