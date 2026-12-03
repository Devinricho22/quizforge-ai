# QuizForge AI ⚒️

**Turn any text into flashcards, a quiz, and a summary.**

Paste lecture notes, an article, or documentation — QuizForge AI generates a study set from it:
**flashcards** (front/back), a **multiple-choice quiz** (4 options, one correct, with explanations),
and a **3-bullet summary**. Then study in the browser: flip cards into *know / don't-know* piles and
take the quiz with instant scoring and per-question explanations.

Built for **SLAY HACKS 2026** (Devpost). Free theme, solo project. MIT licensed.

- **Live demo:** https://devinricho22.github.io/quizforge-ai/
- **Repo:** https://github.com/Devinricho22/quizforge-ai

## Features

- **One-click generation** — one prompt produces the whole set as strict JSON
  (`{summary[3], flashcards[{front, back}], quiz[{q, options[4], answer, why}]}`),
  parsed defensively: code fences are stripped, shapes are validated, and a bad
  model answer produces a friendly error instead of a broken page.
- **Flashcard study mode** — click to flip, mark *Know it* / *Don't know*, shuffle,
  then review only the don't-know pile.
- **Quiz mode** — instant right/wrong highlighting, the correct answer always shown,
  a per-question explanation, live score, and a final score screen with retake.
- **Persistence** — study sets save to `localStorage`; export any set as JSON and
  import it back on another machine. Nothing is uploaded anywhere.
- **Sample built in** — a sample text (how GPS works) plus a **clearly-labelled
  sample output** lets anyone see the full UX instantly, with no AI engine configured.

## AI engines — free tiers only

QuizForge never needs a paid key. It routes between two free engines:

| Mode | Engine | What you need |
|---|---|---|
| On-device | Chrome's built-in AI — the **Prompt API** (`LanguageModel` / `window.ai`, Gemini Nano) | A recent Chrome with Gemini Nano available. Private, instant, offline-capable. |
| Cloud / Auto | **Firebase AI Logic** with the **Gemini Developer API** (free Spark plan) | A Firebase project — see setup below. In Auto mode Firebase *prefers on-device* inference and falls back to cloud Gemini. |

Every generated set carries a banner naming the engine that produced it and how long it took.

### Enable the cloud engine (optional, ~5 minutes, free)

The repo ships `firebase-config.js` with **placeholder** values on purpose — no one
else's project keys are committed. To wire your own:

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com) (Spark / free plan, no billing).
2. In the project, open **AI Logic** and enable it with the **Gemini Developer API**.
3. Register a **Web app** and paste its `firebaseConfig` values into `firebase-config.js`.
4. Keep `window.QUIZFORGE_CLOUD_MODEL` as `gemini-3.5-flash-lite`, or set any Gemini model
   your project offers. (Model names retire fast — if one returns 404, use the current
   flash-lite model named in the API's error message.)
5. ⚠️ The AI Logic setup wizard turns **App Check enforcement ON** by default; a public
   demo needs it in **monitoring / unenforced** mode, or browser calls fail with 401.

The Firebase Web SDK is pinned to **12.4.0** (loaded from gstatic) — a non-existent
version number silently kills a module script, so the exact build matters.

## Run it locally

Any static file server works (ES modules + `fetch`-free design; avoid `file://`):

```bash
cd quizforge-ai
python3 -m http.server 8000
# open http://127.0.0.1:8000
```

Or just open the live demo on GitHub Pages.

## Honest verification status

What has actually been verified, and what has not (checked 3 Dec 2026):

- ✅ **App logic, verified locally** (headless Chromium smoke test, zero JS errors):
  page load and engine-status badges, sample preview rendering (3 bullets / 6 cards /
  5 questions), flashcard flip + know/don't-know piles, quiz answering with correct
  and incorrect picks, explanations, scoring, saving a set to `localStorage`, and
  loading the sample text.
- ✅ **Live cloud generation VERIFIED on the public demo** (3 Dec 2026): a real
  Firebase project (Spark plan, AI Logic + Gemini Developer API, App Check in
  monitoring mode) is wired into `firebase-config.js`, and the live Pages app
  generated a real study set from a photosynthesis text — **6 flashcards, 5 quiz
  questions, 3 summary bullets in 2.3 s** ("Cloud · Gemini via Firebase AI Logic") —
  with quiz answering, scoring, and explanations verified in the same run.
  The first live attempt failed on output format; the fix (requesting structured
  JSON via `responseMimeType: "application/json"` plus an automatic compact-prompt
  retry on unparseable answers) is in `app.js` and is what made the run pass.
- ⚠️ **On-device route not verifiable in the build sandbox:** its headless Chromium
  ships an *echo stub* for the Prompt API (reports Gemini Nano as "downloadable",
  then literally echoes the prompt back — not a real model). The on-device path is
  the standard Prompt API integration and is exercised in real Chrome builds with
  Gemini Nano; the cloud path above is the verified one.
- 🎬 The demo video therefore shows the built-in **sample output, labelled as sample
  data** in the frames and narration. It does not present demo data as an AI result.

## Tech

Vanilla HTML/CSS/JS — no build step, no framework. Chrome Prompt API · Firebase AI
Logic (Web SDK 12.4.0) · Gemini Nano · Gemini (cloud) · localStorage · GitHub Pages.

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 Devin Rico.
