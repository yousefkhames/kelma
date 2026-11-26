/* Kelma — app logic. Data: localStorage only. No server, no tracking. */
(function () {
  'use strict';

  const STORE_KEY = 'kelma.v1';
  const DECK_EMOJI = { basics: '🏠', work: '💼', travel: '✈️', food: '🍲', tech: '💻', feelings: '❤️', study: '📚', daily: '🌤️' };

  const I18N = {
    ar: {
      appName: 'كلمة', heroKicker: 'مدرب المفردات المصري',
      heroTitle: 'كلمة كلمة…\nوهتلاقي نفسك بتتكلم.',
      heroSub: '٢٤٠ كلمة من حياتنا اليومية، بنظام تكرار ذكي بيجيب الكلمة قدامك بالظبط قبل ما تنساها.',
      statStreak: 'يوم ورا بعض', statDue: 'كلمة مستنية مراجعة', statMastered: 'كلمة خلاص ثبتت',
      ctaStudy: 'ابدأ المراجعة', wotd: 'كلمة النهارده', weekActivity: 'نشاطك الأسبوع ده', decksTitle: 'المجموعات',
      studyTitle: 'جلسة مراجعة', sessionSize: 'حجم الجلسة', startSession: 'يلا بينا',
      studyHint: 'الكارت بيقلب بضغطة، وبعدين قيّم نفسك بصراحة — النظام بيحسب الميعاد الجاي على أساس تقييمك.',
      flipHint: 'دوس عشان تشوف المعنى',
      gradeAgain: 'لسه', gradeHard: 'صعبة', gradeGood: 'عرفتها', gradeEasy: 'سهلة',
      sessionDone: 'خلصت الجلسة!', backHome: 'ارجع للرئيسية', tryQuiz: 'جرب اختبار سريع',
      quizTitle: 'اختبار سريع', quizSub: '١٠ أسئلة اختيار من متعدد من الكلمات اللي ذاكرتها.',
      quizDir: 'الاتجاه', dirEn2ar: 'إنجليزي ← عربي', dirAr2en: 'عربي ← إنجليزي', startQuiz: 'ابدأ الاختبار',
      quizEmpty: 'ذاكر شوية كلمات الأول عشان الاختبار يتعمل منهم.', quizQ: 'يعني إيه…', quizQEn: 'إيه الإنجليزي بتاع…',
      quizAgain: 'اختبار تاني', wordsTitle: 'كل الكلمات', searchPh: 'دوّر على كلمة…', addWord: '＋ ضيف كلمة من عندك',
      awEn: 'الكلمة بالإنجليزي', awAr: 'المعنى بالعربي', awEx: 'جملة إنجليزي (اختياري)', awExAr: 'ترجمة الجملة (اختياري)',
      awSave: 'حفظ', awCancel: 'إلغاء',
      settingsTitle: 'الإعدادات', dailyGoal: 'كلمات جديدة كل يوم', uiLang: 'لغة الواجهة',
      dataTitle: 'بياناتك', dataNote: 'تقدمك محفوظ على المتصفح ده بس (localStorage). مفيش حسابات ومفيش سيرفر.',
      exportBtn: 'تنزيل نسخة احتياطية', importBtn: 'رفع نسخة احتياطية', resetBtn: 'مسح كل التقدم',
      aboutTitle: 'عن كلمة',
      aboutBody: 'كلمة مدرب مفردات إنجليزي مجاني للمصريين: ٢٤٠ كلمة وجملة من حياتنا، تكرار متباعد ذكي (SM-2 مبسّط)، اختبارات، ونطق بالمتصفح. شغال ١٠٠٪ على جهازك — من غير نت بعد أول تحميل، ومن غير ما أي حاجة تتبعت لأي سيرفر.',
      navHome: 'الرئيسية', navStudy: 'ذاكر', navQuiz: 'اختبار', navWords: 'الكلمات', navSettings: 'إعدادات',
      new: 'جديدة', learning: 'بتتعلم', review: 'مراجعة', mastered: 'ثبتت',
      all: 'الكل', customDeck: 'كلماتي',
      noDue: 'مفيش مراجعات دلوقتي — هنبدأ كلمات جديدة 👌',
      allDone: 'خلصت كل الكلمات اللي متاحة النهارده — ارجع بكرة أو ضيف كلمات من عندك 👏',
      dueInfo: (d, n) => `${d} كلمة مستنية مراجعة + لحد ${n} كلمة جديدة النهارده`,
      doneSummary: (r, n) => `راجعت ${r} كلمة واتعلمت ${n} كلمة جديدة. شاطر 👏`,
      correct: 'صح! 👏', wrong: (a) => `غلط — الصح: ${a}`,
      verdictHigh: 'وحش! مستواك بيطلع 🚀', verdictMid: 'كويس، كمّل مراجعة وهتوصل 💪', verdictLow: 'عادي، الغلط هو اللي بيعلّم. راجع وارجع تاني 🌱',
      confirmReset: 'متأكد إنك عايز تمسح كل تقدمك؟ مفيش رجعة!',
      exported: 'اتنزّلت النسخة الاحتياطية ✅', imported: 'اترفعت النسخة ✅', importFail: 'الملف ده مش نسخة كلمة صح',
      wordAdded: 'اتضافت لكلماتك ✅', muted: 'النطق متكتم', unmuted: 'النطق شغال',
      wordCount: (n) => `${n} كلمة`, nothingHere: 'مفيش كلمات مطابقة',
      days: ['الحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'], // indexed by Date.getDay() (0 = Sunday)
      inDays: (n) => n === 1 ? 'بكرة' : n <= 2 ? 'بعد يومين' : n <= 10 ? `بعد ${n} أيام` : `بعد ${n} يوم`,
      soon: 'بعد شوية',
    },
    en: {
      appName: 'Kelma', heroKicker: 'VOCABULARY TRAINER FOR EGYPTIANS',
      heroTitle: 'Word by word…\nand suddenly you speak.',
      heroSub: '240 everyday words with Egyptian Arabic meanings, and a smart review system that shows you each word right before you forget it.',
      statStreak: 'day streak', statDue: 'words waiting for review', statMastered: 'words mastered',
      ctaStudy: 'Start reviewing', wotd: 'Word of the day', weekActivity: 'Your week', decksTitle: 'Decks',
      studyTitle: 'Review session', sessionSize: 'Session size', startSession: "Let's go",
      studyHint: 'Tap the card to flip it, then grade yourself honestly — the system schedules the next review based on your grade.',
      flipHint: 'Tap to reveal the meaning',
      gradeAgain: 'Again', gradeHard: 'Hard', gradeGood: 'Good', gradeEasy: 'Easy',
      sessionDone: 'Session complete!', backHome: 'Back home', tryQuiz: 'Try a quick quiz',
      quizTitle: 'Quick quiz', quizSub: '10 multiple-choice questions from words you have studied.',
      quizDir: 'Direction', dirEn2ar: 'English → Arabic', dirAr2en: 'Arabic → English', startQuiz: 'Start quiz',
      quizEmpty: 'Study a few words first so the quiz can be built from them.', quizQ: 'What does this mean…', quizQEn: 'How do you say…',
      quizAgain: 'Another quiz', wordsTitle: 'All words', searchPh: 'Search for a word…', addWord: '＋ Add your own word',
      awEn: 'English word', awAr: 'Arabic meaning', awEx: 'English sentence (optional)', awExAr: 'Sentence translation (optional)',
      awSave: 'Save', awCancel: 'Cancel',
      settingsTitle: 'Settings', dailyGoal: 'New words per day', uiLang: 'Interface language',
      dataTitle: 'Your data', dataNote: 'Your progress is stored in this browser only (localStorage). No accounts, no server.',
      exportBtn: 'Download backup', importBtn: 'Restore backup', resetBtn: 'Erase all progress',
      aboutTitle: 'About Kelma',
      aboutBody: 'Kelma is a free English vocabulary trainer for Egyptians: 240 words with real-life example sentences, smart spaced repetition (simplified SM-2), quizzes and browser pronunciation. Runs 100% on your device — works offline after the first load, nothing is ever sent to a server.',
      navHome: 'Home', navStudy: 'Study', navQuiz: 'Quiz', navWords: 'Words', navSettings: 'Settings',
      new: 'new', learning: 'learning', review: 'review', mastered: 'mastered',
      all: 'All', customDeck: 'My words',
      noDue: 'Nothing due right now — starting fresh words 👌',
      allDone: 'All available words are done for today — come back tomorrow or add your own 👏',
      dueInfo: (d, n) => `${d} reviews waiting + up to ${n} new words today`,
      doneSummary: (r, n) => `You reviewed ${r} words and learned ${n} new ones. Well done 👏`,
      correct: 'Correct! 👏', wrong: (a) => `Nope — the answer: ${a}`,
      verdictHigh: 'Beast mode! You are leveling up 🚀', verdictMid: 'Good — keep reviewing and you will get there 💪', verdictLow: 'No worries, mistakes are how you learn. Review and come back 🌱',
      confirmReset: 'Sure you want to erase ALL your progress? There is no undo!',
      exported: 'Backup downloaded ✅', imported: 'Backup restored ✅', importFail: 'This is not a valid Kelma backup file',
      wordAdded: 'Added to your words ✅', muted: 'Pronunciation muted', unmuted: 'Pronunciation on',
      wordCount: (n) => `${n} words`, nothingHere: 'No matching words',
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], // indexed by Date.getDay()
      inDays: (n) => n === 1 ? 'tomorrow' : `in ${n} days`,
      soon: 'soon',
    },
  };

  // ── state ──
  const defaultState = () => ({
    cards: {},          // wordId -> srs card
    log: {},            // 'YYYY-MM-DD' -> {reviews, newCount}
    custom: [],         // user words
    settings: { lang: 'ar', newPerDay: 10, muted: false },
  });

  let state = load();
  let words = KELMA_WORDS.concat(state.custom);
  let view = 'home';
  let session = null;   // active study session
  let quiz = null;      // active quiz
  let wordFilter = { q: '', deck: 'all' };

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      const s = JSON.parse(raw);
      return Object.assign(defaultState(), s, { settings: Object.assign(defaultState().settings, s.settings || {}) });
    } catch (e) { return defaultState(); }
  }
  function save() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

  // ── helpers ──
  const $ = (id) => document.getElementById(id);
  const t = (k) => I18N[state.settings.lang][k] || k;
  const isAr = () => state.settings.lang === 'ar';
  const arNum = (n) => isAr() ? String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n);
  const wordById = (id) => words.find((w) => w.id === id);

  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // Plays bundled neural-TTS audio (audio/<id>.mp3 = word, audio/<id>x.mp3 = example sentence).
  // Falls back to the device speech synthesizer for custom words or if the file fails to load.
  let curAudio = null;
  function deviceSpeak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  }
  function speak(text, id) {
    if (state.settings.muted) return;
    if (curAudio) { curAudio.pause(); curAudio = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const bundled = id && KELMA_WORDS.some((w) => w.id === id.replace(/x$/, ''));
    if (!bundled || typeof Audio === 'undefined') return deviceSpeak(text);
    const a = new Audio('audio/' + id + '.mp3');
    curAudio = a;
    a.onerror = () => { if (curAudio === a) deviceSpeak(text); };
    const p = a.play();
    if (p && p.catch) p.catch((err) => { if (err && err.name !== 'AbortError' && curAudio === a) deviceSpeak(text); });
  }

  // deterministic daily index
  function dayIndex(offset) {
    const d = Math.floor(KelmaSRS.dayStart(Date.now() - (offset || 0)) / KelmaSRS.DAY);
    return Math.abs(d * 2654435761 % KELMA_WORDS.length);
  }

  // ── i18n render ──
  function applyI18n() {
    document.documentElement.lang = state.settings.lang;
    document.documentElement.dir = isAr() ? 'rtl' : 'ltr';
    document.body.classList.toggle('en', !isAr());
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = t(el.dataset.i18n);
      if (typeof v === 'string') el.innerHTML = v.replace(/\n/g, '<br>');
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPh);
    });
    document.querySelectorAll('#lang-seg .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === state.settings.lang));
    document.querySelectorAll('#goal-seg .seg-btn').forEach((b) => b.classList.toggle('active', +b.dataset.goal === state.settings.newPerDay));
    $('speak-icon').textContent = state.settings.muted ? '🔇' : '🔊';
  }

  // ── home ──
  function renderHome() {
    const now = Date.now();
    const due = KelmaSRS.dueCards(state.cards, now).length;
    const mastered = Object.values(state.cards).filter((c) => c.status === 'mastered').length;
    $('stat-streak').textContent = arNum(KelmaSRS.streak(state.log, now));
    $('stat-due').textContent = arNum(due);
    $('stat-mastered').textContent = arNum(mastered);
    const sess = KelmaSRS.buildSession(words, state.cards, { now, sessionSize: 20, newPerDay: state.settings.newPerDay, log: state.log });
    $('cta-study-sub').textContent = sess.due.length === 0 ? t('noDue') : t('dueInfo')(arNum(sess.due.length), arNum(sess.fresh.length));

    const w = KELMA_WORDS[dayIndex()];
    $('wotd-word').textContent = w.en;
    $('wotd-pos').textContent = w.pos + ' · ' + w.lvl;
    $('wotd-ar').textContent = w.ar;
    $('wotd-ex').textContent = w.ex;
    $('wotd-exar').textContent = w.exAr;
    $('wotd-speak').onclick = () => speak(w.en, w.id);
    $('wotd-speak-ex').onclick = () => speak(w.ex, w.id + 'x');

    renderWeek();
    renderDecks();
  }

  function renderWeek() {
    const chart = $('week-chart');
    chart.innerHTML = '';
    const today = KelmaSRS.dayStart(Date.now());
    const max = Math.max(1, ...Array.from({ length: 7 }, (_, i) => {
      const e = state.log[KelmaSRS.todayKey(today - (6 - i) * KelmaSRS.DAY)];
      return e ? (e.reviews || 0) + (e.newCount || 0) : 0;
    }));
    for (let i = 0; i < 7; i++) {
      const day = today - (6 - i) * KelmaSRS.DAY;
      const e = state.log[KelmaSRS.todayKey(day)];
      const n = e ? (e.reviews || 0) + (e.newCount || 0) : 0;
      const col = document.createElement('div');
      col.className = 'week-col';
      const bar = document.createElement('div');
      bar.className = 'week-bar' + (n === 0 ? ' empty' : '') + (i === 6 ? ' today' : '');
      bar.style.height = Math.max(5, Math.round((n / max) * 78)) + 'px';
      bar.title = arNum(n);
      const lbl = document.createElement('span');
      lbl.className = 'week-day';
      lbl.textContent = t('days')[new Date(day).getDay()];
      col.append(bar, lbl);
      chart.append(col);
    }
  }

  function renderDecks() {
    const list = $('deck-list');
    list.innerHTML = '';
    const stats = KelmaSRS.deckStats(words, state.cards);
    const decks = KELMA_DECKS.concat(state.custom.length ? [{ id: 'custom', ar: t('customDeck'), en: 'Custom' }] : []);
    for (const d of decks) {
      const s = stats[d.id] || { total: 0, seen: 0, mastered: 0 };
      const pct = s.total ? Math.round((s.seen / s.total) * 100) : 0;
      const card = document.createElement('div');
      card.className = 'deck-card';
      card.innerHTML = `
        <span class="deck-emoji" aria-hidden="true">${DECK_EMOJI[d.id] || '✏️'}</span>
        <div class="deck-info">
          <div class="deck-name">${isAr() ? d.ar : d.en}</div>
          <div class="deck-en" dir="ltr">${isAr() ? d.en : d.ar}</div>
          <div class="deck-bar"><div class="deck-fill" style="width:${pct}%"></div></div>
        </div>
        <span class="deck-count">${arNum(s.mastered)} / ${arNum(s.total)}</span>`;
      list.append(card);
    }
  }

  // ── study session ──
  function renderStudySetup() {
    const now = Date.now();
    const due = KelmaSRS.dueCards(state.cards, now).length;
    const sess = KelmaSRS.buildSession(words, state.cards, { now, sessionSize: 20, newPerDay: state.settings.newPerDay, log: state.log });
    const noneLeft = sess.total === 0;
    $('study-summary').textContent = noneLeft ? t('allDone') : (due === 0 ? t('noDue') : t('dueInfo')(arNum(due), arNum(sess.fresh.length)));
    $('btn-start-session').disabled = noneLeft;
    show($('study-setup')); hide($('study-session')); hide($('study-done'));
  }

  function startSession() {
    const size = +$('session-size').value || 20;
    const now = Date.now();
    const built = KelmaSRS.buildSession(words, state.cards, { now, sessionSize: size, newPerDay: state.settings.newPerDay, log: state.log });
    const queue = built.due.map((c) => ({ word: wordById(c.wordId), isNew: false }))
      .concat(built.fresh.map((w) => ({ word: w, isNew: true })));
    if (!queue.length) return;
    session = { queue, idx: 0, reviewed: 0, learned: 0, size: queue.length };
    hide($('study-setup')); show($('study-session')); hide($('study-done'));
    showCard();
  }

  function showCard() {
    const item = session.queue[session.idx];
    if (!item.word) { endSession(); return; }
    const c = state.cards[item.word.id];
    $('session-count').textContent = arNum(session.idx + 1) + ' / ' + arNum(session.size);
    $('session-fill').style.width = ((session.idx / session.size) * 100) + '%';
    const tag = $('flash-status');
    const st = c ? c.status : 'new';
    tag.textContent = t(st);
    tag.classList.toggle('tag-review', st === 'review' || st === 'mastered');
    $('flash-word').textContent = item.word.en;
    $('flash-pos').textContent = item.word.pos + ' · ' + item.word.lvl;
    $('flash-word-back').textContent = item.word.en;
    $('flash-ar').textContent = item.word.ar;
    $('flash-ex').textContent = item.word.ex;
    $('flash-exar').textContent = item.word.exAr;
    $('flashcard').classList.remove('flipped');
    hide($('grade-row'));
    $('flash-speak').onclick = (e) => { e.stopPropagation(); speak(item.word.en, item.word.id); };
    $('flash-speak-ex').onclick = (e) => { e.stopPropagation(); speak(item.word.ex, item.word.id + 'x'); };
  }

  function flipCard() {
    if (!session || $('flashcard').classList.contains('flipped')) return;
    $('flashcard').classList.add('flipped');
    // next-due hints
    const item = session.queue[session.idx];
    const c = state.cards[item.word.id] || KelmaSRS.newCard(item.word.id);
    $('hint-again').textContent = t('soon');
    $('hint-hard').textContent = t('inDays')(1);
    $('hint-good').textContent = t('inDays')(c.status === 'review' || c.status === 'mastered' ? Math.max(1, Math.round(c.interval * c.ease)) : 3);
    $('hint-easy').textContent = t('inDays')(7);
    show($('grade-row'));
  }

  function grade(gradeName) {
    const item = session.queue[session.idx];
    const w = item.word;
    const now = Date.now();
    let c = state.cards[w.id] || KelmaSRS.newCard(w.id, now);
    const wasNew = !(w.id in state.cards);
    c = KelmaSRS.review(c, gradeName, now);
    state.cards[w.id] = c;
    const key = KelmaSRS.todayKey(now);
    const entry = state.log[key] || (state.log[key] = { reviews: 0, newCount: 0 });
    if (wasNew) { entry.newCount += 1; session.learned += 1; }
    else { entry.reviews += 1; session.reviewed += 1; }
    save();
    session.idx += 1;
    if (session.idx >= session.size) endSession();
    else showCard();
  }

  function endSession() {
    $('session-fill').style.width = '100%';
    hide($('study-session')); show($('study-done'));
    $('done-summary').textContent = t('doneSummary')(arNum(session.reviewed), arNum(session.learned));
    session = null;
    renderHome();
  }

  // ── quiz ──
  function studiedWords() {
    return words.filter((w) => state.cards[w.id]);
  }
  function renderQuizSetup() {
    const enough = studiedWords().length >= 4;
    $('quiz-empty-note').classList.toggle('hidden', enough);
    $('btn-start-quiz').disabled = !enough;
    show($('quiz-setup')); hide($('quiz-session')); hide($('quiz-done'));
  }

  let quizDir = 'en2ar';
  function startQuiz() {
    const pool = studiedWords();
    const qs = KelmaSRS.shuffle(pool).slice(0, Math.min(10, pool.length)).map((w) => ({
      word: w,
      options: KelmaSRS.mcqOptions(w, words, 4),
    }));
    quiz = { qs, idx: 0, score: 0, locked: false };
    hide($('quiz-setup')); show($('quiz-session')); hide($('quiz-done'));
    showQuestion();
  }

  function showQuestion() {
    const q = quiz.qs[quiz.idx];
    quiz.locked = false;
    $('quiz-count').textContent = arNum(quiz.idx + 1) + ' / ' + arNum(quiz.qs.length);
    $('quiz-fill').style.width = ((quiz.idx / quiz.qs.length) * 100) + '%';
    const prompt = $('quiz-prompt');
    $('quiz-q-label').textContent = quizDir === 'en2ar' ? t('quizQ') : t('quizQEn');
    prompt.textContent = quizDir === 'en2ar' ? q.word.en : q.word.ar;
    prompt.dir = quizDir === 'en2ar' ? 'ltr' : 'rtl';
    const box = $('quiz-options');
    box.innerHTML = '';
    q.options.forEach((o) => {
      const b = document.createElement('button');
      b.className = 'quiz-opt';
      b.textContent = quizDir === 'en2ar' ? o.ar : o.en;
      b.dir = quizDir === 'en2ar' ? 'rtl' : 'ltr';
      b.onclick = () => answer(b, o, q);
      box.append(b);
    });
    $('quiz-feedback').textContent = '';
    $('quiz-feedback').className = 'quiz-feedback';
  }

  function answer(btn, chosen, q) {
    if (quiz.locked) return;
    quiz.locked = true;
    const fb = $('quiz-feedback');
    const right = chosen.id === q.word.id;
    if (right) quiz.score += 1;
    document.querySelectorAll('.quiz-opt').forEach((b) => {
      b.disabled = true;
      const isAns = (quizDir === 'en2ar' ? b.textContent === q.word.ar : b.textContent === q.word.en);
      if (isAns) b.classList.add('correct');
    });
    if (!right) btn.classList.add('wrong');
    fb.textContent = right ? t('correct') : t('wrong')(quizDir === 'en2ar' ? q.word.ar : q.word.en);
    fb.classList.add(right ? 'ok' : 'no');
    // a quiz answer also counts as light exposure — log it as a review of the day
    const key = KelmaSRS.todayKey(Date.now());
    const entry = state.log[key] || (state.log[key] = { reviews: 0, newCount: 0 });
    entry.reviews += 1;
    save();
    setTimeout(() => {
      quiz.idx += 1;
      if (quiz.idx >= quiz.qs.length) endQuiz();
      else showQuestion();
    }, right ? 900 : 1800);
  }

  function endQuiz() {
    $('quiz-fill').style.width = '100%';
    hide($('quiz-session')); show($('quiz-done'));
    $('quiz-score').textContent = arNum(quiz.score) + ' / ' + arNum(quiz.qs.length);
    const pct = quiz.score / quiz.qs.length;
    $('quiz-verdict').textContent = pct >= 0.8 ? t('verdictHigh') : pct >= 0.5 ? t('verdictMid') : t('verdictLow');
    $('quiz-emoji').textContent = pct >= 0.8 ? '🏆' : pct >= 0.5 ? '💪' : '🌱';
    quiz = null;
    renderHome();
  }

  // ── words view ──
  function renderWords() {
    const chips = $('deck-chips');
    chips.innerHTML = '';
    const decks = [{ id: 'all', ar: t('all'), en: t('all') }]
      .concat(KELMA_DECKS)
      .concat(state.custom.length ? [{ id: 'custom', ar: t('customDeck'), en: 'Custom' }] : []);
    for (const d of decks) {
      const b = document.createElement('button');
      b.className = 'chip' + (wordFilter.deck === d.id ? ' active' : '');
      b.textContent = isAr() ? d.ar : d.en;
      b.onclick = () => { wordFilter.deck = d.id; renderWords(); };
      chips.append(b);
    }
    const q = wordFilter.q.trim().toLowerCase();
    const list = words.filter((w) =>
      (wordFilter.deck === 'all' || w.deck === wordFilter.deck) &&
      (!q || w.en.toLowerCase().includes(q) || w.ar.includes(q))
    );
    const ul = $('word-list');
    ul.innerHTML = '';
    for (const w of list.slice(0, 200)) {
      const c = state.cards[w.id];
      const st = c ? c.status : 'new';
      const li = document.createElement('li');
      li.className = 'word-row';
      li.innerHTML = `
        <span class="status-dot ${st}" title="${t(st)}"></span>
        <div class="w-mid">
          <div class="w-en" dir="ltr">${escapeHtml(w.en)}</div>
          <div class="w-ar">${escapeHtml(w.ar)}</div>
        </div>
        <span class="lvl-badge" dir="ltr">${w.lvl}</span>`;
      const sp = document.createElement('button');
      sp.className = 'icon-btn';
      sp.textContent = '🔊';
      sp.setAttribute('aria-label', 'اسمع ' + w.en);
      sp.onclick = () => speak(w.en, w.id);
      li.append(sp);
      ul.append(li);
    }
    $('word-count').textContent = list.length ? t('wordCount')(arNum(list.length)) : t('nothingHere');
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function addCustomWord(e) {
    e.preventDefault();
    const en = $('aw-en').value.trim();
    const ar = $('aw-ar').value.trim();
    if (!en || !ar) return;
    const w = {
      id: 'u' + Date.now().toString(36),
      deck: 'custom', lvl: '—', pos: '',
      en, ar,
      ex: $('aw-ex').value.trim() || en + '.',
      exAr: $('aw-exar').value.trim() || ar,
    };
    state.custom.push(w);
    words = KELMA_WORDS.concat(state.custom);
    save();
    $('add-word-form').reset();
    hide($('add-word-form'));
    toast(t('wordAdded'));
    renderWords();
  }

  // ── settings ──
  function exportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kelma-backup-' + KelmaSRS.todayKey() + '.json';
    a.click();
    URL.revokeObjectURL(a.href);
    toast(t('exported'));
  }

  function importBackup(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const s = JSON.parse(reader.result);
        if (!s || typeof s !== 'object' || !s.cards || !s.settings) throw new Error('bad');
        state = Object.assign(defaultState(), s);
        words = KELMA_WORDS.concat(state.custom);
        save();
        applyI18n(); renderHome(); renderWords();
        toast(t('imported'));
      } catch (err) { toast(t('importFail')); }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  // ── navigation ──
  function show(el) { el.classList.remove('hidden'); }
  function hide(el) { el.classList.add('hidden'); }

  function go(v) {
    view = v;
    document.querySelectorAll('.view').forEach((s) => s.classList.toggle('active', s.id === 'view-' + v));
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
    if (v === 'home') renderHome();
    if (v === 'study') renderStudySetup();
    if (v === 'quiz') renderQuizSetup();
    if (v === 'words') renderWords();
    window.scrollTo({ top: 0 });
  }

  // ── wire up ──
  function init() {
    document.querySelectorAll('.nav-btn').forEach((b) => { b.onclick = () => go(b.dataset.view); });
    $('cta-study').onclick = () => go('study');
    $('btn-start-session').onclick = startSession;
    $('flashcard').onclick = flipCard;
    $('flashcard').onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipCard(); } };
    document.querySelectorAll('.grade').forEach((b) => { b.onclick = () => grade(b.dataset.grade); });
    $('btn-done-home').onclick = () => go('home');
    $('btn-done-quiz').onclick = () => go('quiz');
    $('btn-start-quiz').onclick = startQuiz;
    document.querySelectorAll('#quiz-dir .seg-btn').forEach((b) => {
      b.onclick = () => {
        quizDir = b.dataset.dir;
        document.querySelectorAll('#quiz-dir .seg-btn').forEach((x) => x.classList.toggle('active', x === b));
      };
    });
    $('btn-quiz-again').onclick = () => renderQuizSetup();
    $('btn-quiz-home').onclick = () => go('home');
    $('word-search').oninput = (e) => { wordFilter.q = e.target.value; renderWords(); };
    $('btn-add-word').onclick = () => show($('add-word-form'));
    $('aw-cancel').onclick = () => hide($('add-word-form'));
    $('add-word-form').onsubmit = addCustomWord;
    document.querySelectorAll('#goal-seg .seg-btn').forEach((b) => {
      b.onclick = () => {
        state.settings.newPerDay = +b.dataset.goal;
        save();
        document.querySelectorAll('#goal-seg .seg-btn').forEach((x) => x.classList.toggle('active', x === b));
        renderHome();
      };
    });
    document.querySelectorAll('#lang-seg .seg-btn').forEach((b) => {
      b.onclick = () => {
        state.settings.lang = b.dataset.lang;
        save();
        applyI18n(); renderHome(); renderWords(); renderStudySetup(); renderQuizSetup();
      };
    });
    $('btn-speak-toggle').onclick = () => {
      state.settings.muted = !state.settings.muted;
      save();
      $('speak-icon').textContent = state.settings.muted ? '🔇' : '🔊';
      toast(state.settings.muted ? t('muted') : t('unmuted'));
      if (state.settings.muted) { if (curAudio) { curAudio.pause(); curAudio = null; } if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }
    };
    $('btn-export').onclick = exportBackup;
    $('import-file').onchange = importBackup;
    $('btn-reset').onclick = () => {
      if (confirm(t('confirmReset'))) {
        state = defaultState();
        words = KELMA_WORDS;
        save();
        applyI18n(); renderHome(); renderWords(); go('home');
      }
    };

    applyI18n();
    renderHome();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
