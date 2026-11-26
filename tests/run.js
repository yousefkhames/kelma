/* Kelma test suite — plain Node, no dependencies. Run: node tests/run.js */
'use strict';
const path = require('path');
const { KELMA_WORDS, KELMA_DECKS } = require(path.join(__dirname, '..', 'data', 'words.js'));
const S = require(path.join(__dirname, '..', 'js', 'srs.js'));

let passed = 0, failed = 0;
const failures = [];
function ok(cond, name) {
  if (cond) { passed++; }
  else { failed++; failures.push(name); console.error('  FAIL: ' + name); }
}
function eq(a, b, name) { ok(a === b, name + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }
function section(t) { console.log('— ' + t); }

// deterministic rng for reproducible shuffles
function fixedRng(seed) {
  let s = seed;
  return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

const DAY_MS = S.DAY;
const NOW = new Date('2026-11-26T12:00:00').getTime();

section('word bank integrity');
eq(KELMA_WORDS.length, 240, 'bank has 240 words');
eq(KELMA_DECKS.length, 8, 'bank has 8 decks');
{
  const ids = new Set(KELMA_WORDS.map(w => w.id));
  eq(ids.size, KELMA_WORDS.length, 'word ids are unique');
  const deckIds = new Set(KELMA_DECKS.map(d => d.id));
  ok(KELMA_WORDS.every(w => deckIds.has(w.deck)), 'every word belongs to a known deck');
  ok(KELMA_WORDS.every(w => w.en && w.ar && w.ex && w.exAr && w.pos), 'every word has en/ar/example/example-ar/pos');
  ok(KELMA_WORDS.every(w => ['A1', 'A2', 'B1', 'B2'].includes(w.lvl)), 'every word has a valid CEFR level');
  ok(KELMA_WORDS.every(w => /[\u0600-\u06FF]/.test(w.ar)), 'every Arabic meaning contains Arabic script');
  ok(KELMA_WORDS.every(w => /[\u0600-\u06FF]/.test(w.exAr)), 'every example translation contains Arabic script');
  ok(KELMA_WORDS.every(w => w.ex.toLowerCase().includes(w.en.split(' ')[0].toLowerCase())), 'example uses the word');
  for (const d of KELMA_DECKS) {
    const n = KELMA_WORDS.filter(w => w.deck === d.id).length;
    eq(n, 30, 'deck ' + d.id + ' has 30 words');
  }
}

section('new cards');
{
  const c = S.newCard('b01', NOW);
  eq(c.status, 'new', 'new card starts as new');
  eq(c.interval, 0, 'new card interval 0');
  eq(c.reps, 0, 'new card has 0 reps');
  eq(c.ease, S.START_EASE, 'new card ease = starting ease');
}

section('learning progression');
{
  let c = S.newCard('b01', NOW);
  c = S.review(c, 'good', NOW);
  eq(c.status, 'learning', 'first good keeps learning');
  eq(c.interval, S.LEARN_STEPS[1], 'first good advances to next learn step');
  c = S.review(c, 'good', c.due);
  eq(c.status, 'review', 'second good graduates to review');
  eq(c.interval, S.GRADUATING_INTERVAL, 'graduating interval applied');
  ok(c.due > NOW, 'due is in the future after graduation');

  let e = S.newCard('b02', NOW);
  e = S.review(e, 'easy', NOW);
  eq(e.status, 'review', 'easy graduates immediately');
  eq(e.interval, S.EASY_INTERVAL, 'easy interval applied');
  ok(e.ease > S.START_EASE, 'easy raises ease');

  let a = S.newCard('b03', NOW);
  a = S.review(a, 'again', NOW);
  eq(a.status, 'learning', 'again stays learning');
  eq(a.lapses, 1, 'again counts a lapse');
  ok(a.due - NOW <= 10 * 60 * 1000, 'again reschedules within 10 minutes');

  let h = S.newCard('b04', NOW);
  h = S.review(h, 'hard', NOW);
  eq(h.status, 'learning', 'hard stays learning');
  eq(h.step, 0, 'hard does not advance the step');
}

section('SM-2 review path');
{
  let c = S.newCard('b01', NOW);
  c = S.review(c, 'easy', NOW);            // interval 7, review
  const before = c.interval;
  c = S.review(c, 'good', c.due);          // interval * ease
  ok(c.interval > before, 'good grows the interval in review');
  const before2 = c.interval;
  c = S.review(c, 'easy', c.due);
  ok(c.interval > before2, 'easy grows the interval further');
  ok(c.status === 'review' || c.status === 'mastered', 'status stays review/mastered');

  let l = S.newCard('b02', NOW);
  l = S.review(l, 'easy', NOW);
  l = S.review(l, 'again', l.due);
  eq(l.status, 'learning', 'again in review demotes to learning');
  eq(l.interval, 1, 'again resets interval to 1 day');
  ok(l.ease < S.START_EASE + 0.15, 'again lowers ease');

  // ease floor
  let f = S.newCard('b03', NOW);
  f = S.review(f, 'easy', NOW);
  for (let i = 0; i < 12; i++) f = S.review(f, 'again', f.due);
  ok(f.ease >= S.MIN_EASE, 'ease never drops below the floor');

  // mastery threshold
  let m = S.newCard('b04', NOW);
  m.status = 'review'; m.interval = 20; m.due = NOW;
  m = S.review(m, 'good', NOW);
  ok(m.interval >= S.MASTERED_INTERVAL ? m.status === 'mastered' : m.status === 'review', 'mastered only past the interval threshold');
}

section('due queue');
{
  const cards = {};
  const past = S.newCard('a', NOW); past.status = 'review'; past.due = NOW - DAY_MS; past.interval = 1;
  const now = S.newCard('b', NOW); now.status = 'review'; now.due = NOW; now.interval = 1;
  const future = S.newCard('c', NOW); future.status = 'review'; future.due = NOW + 3 * DAY_MS; future.interval = 3;
  const fresh = S.newCard('d', NOW); // status new — must not be "due"
  cards.a = past; cards.b = now; cards.c = future; cards.d = fresh;
  const due = S.dueCards(cards, NOW);
  eq(due.length, 2, 'only past-due and exactly-due cards are due');
  eq(due[0].wordId, 'a', 'oldest due comes first');
  ok(!due.some(c => c.status === 'new'), 'new cards are never in the due queue');
}

section('session building');
{
  const cards = {};
  for (let i = 0; i < 5; i++) {
    const c = S.newCard(KELMA_WORDS[i].id, NOW);
    c.status = 'review'; c.due = NOW - DAY_MS; c.interval = 1;
    cards[c.wordId] = c;
  }
  const sess = S.buildSession(KELMA_WORDS, cards, { now: NOW, sessionSize: 20, newPerDay: 10, rng: fixedRng(7) });
  eq(sess.due.length, 5, 'session includes all due reviews');
  eq(sess.fresh.length, 10, 'session fills up to the daily new-word limit');
  eq(sess.total, 15, 'session total = due + fresh');
  ok(sess.fresh.every(w => !(w.id in cards)), 'fresh words are not already in the collection');

  const log = {}; log[S.todayKey(NOW)] = { reviews: 0, newCount: 10 };
  const sess2 = S.buildSession(KELMA_WORDS, cards, { now: NOW, sessionSize: 20, newPerDay: 10, log, rng: fixedRng(7) });
  eq(sess2.fresh.length, 0, 'daily new-word limit is respected');
}

section('multiple choice');
{
  const w = KELMA_WORDS[0];
  const opts = S.mcqOptions(w, KELMA_WORDS, 4, fixedRng(42));
  eq(opts.length, 4, 'mcq returns 4 options');
  ok(opts.some(o => o.id === w.id), 'mcq includes the correct answer');
  eq(new Set(opts.map(o => o.id)).size, 4, 'mcq options are unique');
  ok(opts.filter(o => o.deck === w.deck && o.id !== w.id).length >= 2, 'distractors prefer the same deck');
  // works with any word
  for (const x of [KELMA_WORDS[50], KELMA_WORDS[150], KELMA_WORDS[239]]) {
    const o = S.mcqOptions(x, KELMA_WORDS, 4, fixedRng(3));
    ok(o.length === 4 && o.some(y => y.id === x.id), 'mcq valid for ' + x.id);
  }
}

section('streak');
{
  const log = {};
  log[S.todayKey(NOW)] = { reviews: 3, newCount: 0 };
  log[S.todayKey(NOW - DAY_MS)] = { reviews: 2, newCount: 1 };
  log[S.todayKey(NOW - 2 * DAY_MS)] = { reviews: 1, newCount: 0 };
  eq(S.streak(log, NOW), 3, 'streak counts consecutive active days');

  const gap = {};
  gap[S.todayKey(NOW)] = { reviews: 1 };
  gap[S.todayKey(NOW - 2 * DAY_MS)] = { reviews: 1 };
  eq(S.streak(gap, NOW), 1, 'a gap breaks the streak');

  const yesterday = {};
  yesterday[S.todayKey(NOW - DAY_MS)] = { reviews: 1 };
  eq(S.streak(yesterday, NOW), 1, 'streak survives before today has activity');
  eq(S.streak({}, NOW), 0, 'empty log = 0 streak');
}

section('deck stats');
{
  const cards = {};
  const c1 = S.newCard(KELMA_WORDS[0].id, NOW); c1.status = 'mastered'; c1.interval = 30; c1.due = NOW + 30 * DAY_MS;
  const c2 = S.newCard(KELMA_WORDS[1].id, NOW); c2.status = 'review'; c2.interval = 3; c2.due = NOW - DAY_MS;
  cards[c1.wordId] = c1; cards[c2.wordId] = c2;
  const st = S.deckStats(KELMA_WORDS, cards, NOW);
  eq(st.basics.total, 30, 'deck total counted');
  eq(st.basics.seen, 2, 'seen counted');
  eq(st.basics.mastered, 1, 'mastered counted');
  eq(st.basics.due, 1, 'due counted');
}

section('shuffle');
{
  const a = S.shuffle([1, 2, 3, 4, 5]); // no rng passed — must not throw
  eq(a.length, 5, 'shuffle without rng returns full array');
  eq(a.slice().sort().join(','), '1,2,3,4,5', 'shuffle keeps all items');
  const b = S.shuffle([1, 2, 3], fixedRng(1));
  eq(b.slice().sort().join(','), '1,2,3', 'shuffle with rng keeps all items');
}

section('input validation');
{
  let threw = false;
  try { S.review(S.newCard('x', NOW), 'brilliant', NOW); } catch (e) { threw = true; }
  ok(threw, 'unknown grade throws');
}

console.log('');
console.log(passed + ' passed, ' + failed + ' failed');
if (failed) { console.log('Failures:\n - ' + failures.join('\n - ')); process.exit(1); }
