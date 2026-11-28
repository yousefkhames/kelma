<p align="center">
  <img src="assets/logo.svg" width="110" alt="Kelma logo">
</p>

<h1 align="center">كلمة · Kelma</h1>

<p align="center">
  <b>English vocabulary trainer for Egyptians.</b><br>
  240 everyday words with Egyptian Arabic meanings, real-life example sentences,<br>
  and spaced repetition that shows you each word right before you forget it.
</p>

<p align="center">
  <a href="https://yousefkhames.github.io/kelma/"><b>▶ Try it live</b></a> ·
  <a href="#features">Features</a> ·
  <a href="#tech">Tech</a> ·
  <a href="#honest-limits">Limits</a> ·
  <a href="LICENSE">MIT License</a>
</p>

---

## Screenshots

Captured from the live site (https://yousefkhames.github.io/kelma/) with sample demo content entered for the screenshot. It is not real user data.

<p>
  <img src="docs/screenshots/live-desktop.png" alt="kelma desktop view" width="640">
  <img src="docs/screenshots/live-mobile.png" alt="kelma mobile view" width="200">
</p>

## Why Kelma?

Most vocabulary apps teach you words you will never say. Kelma's 240 words are picked from
Egyptian daily life — the metro, the office, koshari, the wifi going down — and every English
example comes with its Egyptian Arabic translation, so the meaning lands the first time.

Review is driven by a simplified SM-2 spaced-repetition algorithm: grade each card honestly
(لسه / صعبة / عرفتها / سهلة) and Kelma schedules the next review at the moment your memory
of it is about to fade.

## Screenshots

<p align="center">
  <img src="screenshots/home.png" width="230" alt="Home — word of the day, streak, decks">
  <img src="screenshots/study.png" width="230" alt="Study — flashcard review">
  <img src="screenshots/quiz.png" width="230" alt="Quiz — multiple choice">
</p>

## Features

- 🃏 **Spaced repetition (SM-2 simplified)** — learning steps (1 → 3 days), ease factor, lapses, mastery at 21+ day intervals.
- 📚 **240 words in 8 decks** — basics, work, travel, food, tech, feelings, study, daily life. Every word has a part of speech, CEFR level, an English example and its Egyptian Arabic translation.
- ⚡ **Quick quizzes** — 10 multiple-choice questions, both directions (EN→AR and AR→EN), distractors picked from the same deck.
- 🔥 **Streak + weekly activity chart** — your last 7 days at a glance.
- 🌅 **Word of the day** — a fresh word every day.
- 🔊 **Real pronunciation audio** — all 240 words and all 240 example sentences ship as bundled speech audio (Gemini text-to-speech voice Kore; `scripts/gen-audio.py` is the legacy edge-tts script), played offline after first load. Words you add yourself fall back to your device's speech synthesizer. One tap mutes it.
- ✏️ **Your own words** — add personal vocabulary; it joins the same review system.
- 🔁 **Backup & restore** — export your progress as JSON, import it on another device.
- 🌍 **Arabic (RTL) and English UI** — one tap switches the interface language.
- 📱 **Mobile-first, installable-feeling** — designed for the phone in your pocket.

## Tech

| Layer | Choice |
| --- | --- |
| App | Vanilla HTML/CSS/JS — zero frameworks, zero build step |
| Data | 240-word bank in `data/words.js`, validated by tests |
| Engine | Simplified SM-2 in `js/srs.js` — pure functions, shared between browser and Node |
| Storage | `localStorage` only — no accounts, no server, works offline after first load |
| Tests | `node tests/run.js` — 66 assertions over the word bank, scheduler, streak, quizzes |
| Hosting | GitHub Pages (static demo host) |

```bash
# run the tests
node tests/run.js
```

## Honest limits

- **Progress lives in one browser.** Data is stored in `localStorage` on your device; there is no sync between devices and no account system. Clearing browser data erases progress (use the backup export first).
- **GitHub Pages is a demo host.** The live link is great for trying and showing the app, not a production service with uptime guarantees.
- **The audio is synthetic, not a human recording.** It is a neural text-to-speech voice (one US English voice, so no UK accent option). It is much more consistent than device voices but can still mispronounce rare words. Custom words you add use your device's built-in voice. The audio adds about 5 MB to the repo and is cached in the background on first visit. The clips come from a Gemini text-to-speech voice and have not been checked by a native English speaker; check the provider's terms before commercial use.
- The word bank is fixed at 240 curated words plus whatever you add yourself — it is a starter set, not a dictionary.

## License

[MIT](LICENSE) © 2026 Yousef Khames


## Demo / portfolio project

Static GitHub Pages site. Data stays in your browser. Sample data is fictional and results are not professional, legal, medical or financial advice.

By Yousef Khames · من تطوير يوسف خميس
