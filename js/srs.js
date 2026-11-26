/* Kelma SRS engine — simplified SM-2 spaced repetition.
   Pure functions, no DOM. Works in the browser (window.KelmaSRS) and in Node (module.exports). */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.KelmaSRS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DAY = 24 * 60 * 60 * 1000;
  const GRADES = { again: 1, hard: 2, good: 3, easy: 4 };
  const MIN_EASE = 1.3;
  const START_EASE = 2.5;
  const LEARN_STEPS = [1, 3];        // days: good advances a step, graduating past the end
  const GRADUATING_INTERVAL = 4;     // days, when graduating on "good"
  const EASY_INTERVAL = 7;           // days, when graduating on "easy"
  const MASTERED_INTERVAL = 21;      // interval >= 21 days counts as mastered
  const AGAIN_DELAY_MS = 10 * 60 * 1000; // relearn in 10 minutes

  function dayStart(ts) {
    const d = new Date(ts);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  function todayKey(ts) {
    const d = new Date(ts === undefined ? Date.now() : ts);
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  // Fresh card for a word the user has never reviewed.
  function newCard(wordId, now) {
    return {
      wordId: wordId,
      status: 'new',          // new | learning | review | mastered
      ease: START_EASE,
      interval: 0,            // days
      step: 0,                // index into LEARN_STEPS while learning
      due: now === undefined ? Date.now() : now,
      reps: 0,
      lapses: 0,
      lastGrade: null,
    };
  }

  function gradeValue(grade) {
    if (typeof grade === 'string') {
      if (!GRADES[grade]) throw new Error('unknown grade: ' + grade);
      return GRADES[grade];
    }
    if (!Object.values(GRADES).includes(grade)) throw new Error('unknown grade: ' + grade);
    return grade;
  }

  // Apply a grade to a card. Returns a NEW card object (pure).
  function review(card, grade, now) {
    now = now === undefined ? Date.now() : now;
    const c = Object.assign({}, card);
    const g = gradeValue(grade);
    c.reps += 1;
    c.lastGrade = g;

    if (c.status === 'new' || c.status === 'learning') {
      if (g === GRADES.again) {
        c.lapses += 1;
        c.step = 0;
        c.interval = 0;
        c.due = now + AGAIN_DELAY_MS;
        c.status = 'learning';
      } else if (g === GRADES.hard) {
        c.interval = LEARN_STEPS[c.step];
        c.due = dayStart(now) + c.interval * DAY;
        c.status = 'learning';
      } else if (g === GRADES.good) {
        c.step += 1;
        if (c.step >= LEARN_STEPS.length) {
          c.status = 'review';
          c.interval = GRADUATING_INTERVAL;
        } else {
          c.status = 'learning';
          c.interval = LEARN_STEPS[c.step];
        }
        c.due = dayStart(now) + c.interval * DAY;
      } else { // easy
        c.status = 'review';
        c.interval = EASY_INTERVAL;
        c.ease = round2(c.ease + 0.15);
        c.due = dayStart(now) + c.interval * DAY;
      }
      return c;
    }

    // review / mastered path — SM-2
    if (g === GRADES.again) {
      c.lapses += 1;
      c.ease = Math.max(MIN_EASE, round2(c.ease - 0.2));
      c.interval = 1;
      c.step = 0;
      c.due = dayStart(now) + DAY;
      c.status = 'learning';
      return c;
    }
    if (g === GRADES.hard) {
      c.ease = Math.max(MIN_EASE, round2(c.ease - 0.15));
      c.interval = Math.max(1, Math.round(c.interval * 1.2));
    } else if (g === GRADES.good) {
      c.interval = Math.max(1, Math.round(c.interval * c.ease));
    } else { // easy
      c.ease = round2(c.ease + 0.15);
      c.interval = Math.max(2, Math.round(c.interval * c.ease * 1.3));
    }
    c.due = dayStart(now) + c.interval * DAY;
    c.status = c.interval >= MASTERED_INTERVAL ? 'mastered' : 'review';
    return c;
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  // Cards due at or before `now`, oldest dues first, capped at limit.
  function dueCards(cards, now, limit) {
    now = now === undefined ? Date.now() : now;
    const list = Object.values(cards || {}).filter(c => c.due <= now && c.status !== 'new');
    list.sort((a, b) => a.due - b.due);
    return limit ? list.slice(0, limit) : list;
  }

  // Pick new words to introduce, shuffled, capped at limit.
  function pickNewWords(words, cards, limit, rng) {
    const rand = rng || Math.random;
    const unseen = words.filter(w => !(w.id in (cards || {})));
    return shuffle(unseen, rand).slice(0, limit || unseen.length);
  }

  // Build a study session queue: due reviews first, then new cards up to remaining capacity.
  function buildSession(words, cards, opts) {
    opts = opts || {};
    const now = opts.now === undefined ? Date.now() : opts.now;
    const sessionSize = opts.sessionSize || 20;
    const newPerDay = opts.newPerDay || 10;
    const log = opts.log || {};
    const entry = log[todayKey(now)];
    const introducedToday = entry ? entry.newCount || 0 : 0;
    const due = dueCards(cards, now).slice(0, sessionSize);
    const roomForNew = Math.max(0, Math.min(newPerDay - introducedToday, sessionSize - due.length));
    const fresh = roomForNew > 0 ? pickNewWords(words, cards, roomForNew, opts.rng) : [];
    return { due: due, fresh: fresh, total: due.length + fresh.length };
  }

  // Multiple-choice options: the correct word plus distractors, same deck preferred.
  function mcqOptions(word, allWords, count, rng) {
    count = count || 4;
    const rand = rng || Math.random;
    const pool = allWords.filter(w => w.id !== word.id);
    const sameDeck = shuffle(pool.filter(w => w.deck === word.deck), rand);
    const others = shuffle(pool.filter(w => w.deck !== word.deck), rand);
    const distractors = sameDeck.concat(others).slice(0, count - 1);
    return shuffle([word].concat(distractors), rand);
  }

  function shuffle(arr, rand) {
    rand = rand || Math.random;
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Current streak in days from a log shaped { 'YYYY-MM-DD': {reviews, newCount} }.
  function streak(log, now) {
    now = now === undefined ? Date.now() : now;
    let s = 0;
    let cursor = dayStart(now);
    if (!hasActivity(log, todayKey(cursor))) cursor -= DAY; // today may not be done yet
    while (hasActivity(log, todayKey(cursor))) {
      s += 1;
      cursor -= DAY;
    }
    return s;
  }
  function hasActivity(log, key) {
    const e = log[key];
    return !!e && ((e.reviews || 0) + (e.newCount || 0)) > 0;
  }

  function deckStats(words, cards, now) {
    now = now === undefined ? Date.now() : now;
    const stats = {};
    for (const w of words) {
      const s = stats[w.deck] || (stats[w.deck] = { total: 0, seen: 0, mastered: 0, due: 0 });
      s.total += 1;
      const c = (cards || {})[w.id];
      if (c) {
        s.seen += 1;
        if (c.status === 'mastered') s.mastered += 1;
        if (c.due <= now && c.status !== 'new') s.due += 1;
      }
    }
    return stats;
  }

  return {
    DAY, GRADES, MIN_EASE, START_EASE, MASTERED_INTERVAL, LEARN_STEPS,
    GRADUATING_INTERVAL, EASY_INTERVAL,
    newCard, review, dueCards, pickNewWords, buildSession, mcqOptions,
    streak, deckStats, todayKey, dayStart, shuffle,
  };
});
