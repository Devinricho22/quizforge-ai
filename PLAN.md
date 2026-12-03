# SLAY HACKS 2026 — QuizForge AI — Build Plan

## Hackathon facts (verified, given by parent agent)
- SLAY HACKS 2026 on Devpost. Prize pool **$5,000 cash**: Grand $2,000 / Runner-up $1,200 / 3rd $800 / Best Beginner $500.
- Submissions close **8 Dec 2026 05:00 WIB**.
- Free theme — any original AI project. Solo entry: Devin Rico (Devpost username `devinricho`).
- ⚠️ The Devpost form says **"Students only"** — Devin's student status is UNCONFIRMED.
  → This build is made fully submission-ready, but **nothing is submitted** from here.
  The parent submits on Devpost only after Devin confirms his student status.

## Project: QuizForge AI
An original study app (built fresh for this hackathon) that turns pasted text into study material:
1. Paste any text (lecture notes, article, documentation) → generates **flashcards** (front/back),
   a **multiple-choice quiz** (4 options, one correct, with explanations), and a **3-bullet summary**.
2. Study mode: flip flashcards into know / don't-know piles; take the quiz with instant scoring
   and per-question explanations.
3. Runs entirely in the browser; study sets persist in `localStorage`; export/import a set as JSON.

## AI engine (real, free, no paid keys) — same proven pattern as "Briefly" (#BuildHybridAI 2026)
- **Primary:** Chrome's built-in on-device AI — the Prompt API (`LanguageModel` / `window.ai`), Gemini Nano.
- **Cloud fallback:** Firebase AI Logic with the Gemini Developer API (free Spark plan), wired only
  through `firebase-config.js` + a `window.QUIZFORGE_CLOUD_MODEL` constant. The repo ships a
  **placeholder** config with setup instructions; the parent creates the real Firebase project
  before submission. (Briefly learnings applied: pin Firebase Web SDK **12.4.0** on gstatic —
  a non-existent version silently kills the module script; AI Logic setup turns App Check
  enforcement ON by default — a public demo needs monitoring mode; model names retire fast —
  Briefly ended on `gemini-3.5-flash-lite` after `gemini-2.5-flash-lite` returned 404 for new users.)
- **Structured output:** the model is prompted for strict JSON —
  `{summary[3], flashcards[{front, back}], quiz[{q, options[4], answer, why}]}` — parsed defensively
  (strip code fences, validate shapes, friendly error on bad output).
- **Sample:** a built-in sample text + clearly-labelled sample output so the UX is visible instantly
  with no engine configured.

## AI-route verification from this sandbox (3 Dec 2026) — READ BEFORE TRUSTING ANY "AI OUTPUT"
1. **On-device Prompt API in headless Chromium:** `LanguageModel` exists and reports availability
   `"downloadable"`, but after a (simulated) user-gesture click the "download" completes instantly and
   `session.prompt()` returns the model's own stub message: *"On-device model is not available in
   Chromium, this API is just echoing back the input"* — i.e. the headless Chromium shell ships an
   **echo stub, not Gemini Nano**. No real on-device inference is possible from this sandbox.
2. **Gemini Developer API (REST) using the Briefly project's Firebase API key:** the probe command
   was stopped by a **credential-use approval gate that timed out** — it was **not executed** and was
   **not retried** (per policy). This route is *plausible* (the Briefly project has the Generative
   Language API enabled and its cloud route was verified live on 25 Nov), but it is **unverified for
   QuizForge** until the parent approves/runs it.
- **Consequence (honesty rule):** no live model route produced real QuizForge outputs in this build.
  The demo video and the in-app sample therefore use the built-in **clearly-labelled sample output**,
  and the README + video narration say so explicitly. Nothing is presented as a real AI result.
  If the parent later wires the real Firebase project (or approves the REST probe), the same prompts
  in `app.js` produce real output with zero code changes — only `firebase-config.js` values change.

## Deliverables checklist — ALL DONE 3 Dec 2026
- [x] Static web app (vanilla JS, no build step, dark UI): `index.html`, `styles.css`, `app.js`,
      `firebase-config.js` (placeholder), `README.md`, `LICENSE` (MIT), `.gitignore`
- [x] Local Playwright smoke test PASSED (zero JS errors): badges correct (on-device
      "download needed" in the stub browser; cloud "not configured — placeholder"), sample
      preview renders 3 bullets / 6 cards / 5 questions, flashcard flip + know pile +
      progress, quiz correct pick scores + explanation shows, wrong pick doesn't score,
      save-to-localStorage + set list render, sample text loads (1,616 chars)
- [x] Public GitHub repo `quizforge-ai` via `gh` (MIT), pushed, GitHub Pages enabled —
      live page verified **HTTP 200** (title + app.js + styles.css all served)
- [x] Demo video: **81.7 s** (1:22), 1920×1080, English narration (Aria, `avocado_v2:MAI_01`),
      PIL frames recreating the real UI with the labelled sample output;
      `demo/quizforge-demo.mp4` (2.49 MB) + frames/audio/scripts committed.
      **Not uploaded to YouTube** (parent handles upload + submission)
- [x] `DEVPOST-SUBMISSION.md` — ready-to-paste fields; video marked PENDING-UPLOAD; student-status gate noted
- [x] Local git commits as work progressed; PLAN.md updated at the end

## What the parent still needs to do before submitting
1. Get Devin's answer on student status ("Students only" form line).
2. Create a Firebase project for QuizForge (Spark plan → enable AI Logic with the Gemini Developer
   API → web app config) and paste the real values into `firebase-config.js`
   (keep `window.QUIZFORGE_CLOUD_MODEL = "gemini-3.5-flash-lite"` unless the API says otherwise;
   set App Check to monitoring/unenforced for the public demo). Then re-verify the live Pages URL
   generates real output, and only then consider regenerating the demo with real outputs.
3. Upload `demo/quizforge-demo.mp4` to YouTube (public, not made for kids), paste the URL into
   `DEVPOST-SUBMISSION.md`, and submit on Devpost before **8 Dec 2026 05:00 WIB**.

## Status log
- 3 Dec 2026 ±07:35 WIB — workspace created; AI routes probed (see above); build started.
- 3 Dec 2026 — app built + smoke-tested (all green); repo `quizforge-ai` created + pushed;
  Pages live HTTP 200; demo video assembled (81.7 s) and frame-checked; DEVPOST-SUBMISSION.md
  written. **Build complete — submission intentionally NOT made (student-status gate + parent
  handles Firebase wiring, YouTube upload, and the Devpost submit).**
