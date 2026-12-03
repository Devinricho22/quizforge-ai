# Devpost Submission Draft — SLAY HACKS 2026
Deadline: **8 Dec 2026 05:00 WIB**. Submit at the SLAY HACKS 2026 Devpost page (Devin registered, account `devinricho`).

> ⚠️ **DO NOT SUBMIT YET — student-status gate.** The Devpost form states "Students only".
> Devin's student status is **unconfirmed**. The parent agent submits only after Devin
> confirms he is a student. Everything below is ready to paste.

## Project name
QuizForge AI

## Tagline
Turn any text into flashcards, a multiple-choice quiz, and a 3-bullet summary — on-device Gemini Nano first, cloud Gemini fallback, all on free tiers.

## Links
- Live demo (GitHub Pages): https://devinricho22.github.io/quizforge-ai/
- GitHub repo (public, MIT): https://github.com/Devinricho22/quizforge-ai
- Demo video: **PENDING-UPLOAD** — `demo/quizforge-demo.mp4` (≈82 s, English narration) is built and committed; the parent uploads it to YouTube (public, not made for kids) and pastes the URL here before submitting.

## What it does (About)
QuizForge AI turns passive reading into active recall. Paste any text — lecture notes, an article, documentation — and one click generates a complete study set: a 3-bullet summary, flashcards (front/back), and a multiple-choice quiz with four options per question, exactly one correct answer, and an explanation for every question.

Study mode is built for retention: flip flashcards and sort them into know / don't-know piles, then review only the cards you missed; take the quiz with instant scoring, the correct option always revealed, and a per-question explanation. Sets persist in the browser's localStorage and can be exported/imported as JSON, so a set built on one machine travels anywhere. A built-in sample text with a clearly-labelled sample output lets anyone try the full UX instantly.

## How it was built
- **Two free AI engines, one strict JSON contract.** The model is prompted for a single JSON object — `{summary[3], flashcards[{front, back}], quiz[{q, options[4], answer, why}]}` — and the response is parsed defensively (code fences stripped, shapes validated, friendly error on bad output).
- **On-device first:** Chrome's built-in Prompt API (`LanguageModel` / `window.ai`, Gemini Nano) when the browser offers it — private, instant, offline-capable.
- **Cloud fallback:** Firebase AI Logic with the Gemini Developer API on the free Spark plan, SDK pinned to 12.4.0, model `gemini-3.5-flash-lite`; in Auto mode Firebase prefers on-device inference and falls back to cloud Gemini. The repo ships a **placeholder** `firebase-config.js` with setup instructions — no project keys are committed; the live demo goes fully cloud-capable once a real config is pasted in.
- **Vanilla HTML/CSS/JS**, no build step; hosted on GitHub Pages. Every generated set is badged with the engine that produced it and its latency.

## Challenges / learnings
- Structured output from small models needs defensive parsing: fences, stray prose, and wrong shapes all happen — validate everything and fail friendly.
- The headless Chromium used for CI-style testing ships an *echo stub* for the Prompt API (it reports Gemini Nano as "downloadable", then echoes the prompt back), so the on-device route can't be exercised there. The cloud route IS verified live on the public demo (3 Dec 2026: real study set — 6 flashcards, 5 quiz questions, 3 summary bullets — generated in 2.3 s via Firebase AI Logic). The first live attempt failed on output format; requesting structured JSON (responseMimeType) plus a compact-prompt auto-retry fixed it. The demo video uses the app's labelled sample output for its walkthrough frames.
- Firebase AI Logic setup traps (learned on a previous entry, applied here): pin the exact SDK build (12.4.0), watch for retired model names, and keep App Check in monitoring mode for public demos.

## What's next
- Spaced-repetition scheduling for the don't-know pile, PDF/document input, and shareable set links.

## Built with
Chrome built-in AI (Prompt API) · Gemini Nano · Firebase AI Logic · Gemini (cloud) · JavaScript · HTML/CSS · localStorage · GitHub Pages

## Submission checklist
- [x] App built + local smoke test passing (3 Dec 2026: zero JS errors; sample flow, flashcards, quiz scoring, localStorage save all verified)
- [x] Repo public with README + MIT LICENSE — https://github.com/Devinricho22/quizforge-ai
- [x] Live demo on GitHub Pages verified HTTP 200 — https://devinricho22.github.io/quizforge-ai/
- [x] Demo video built (≈82 s, English narration, sample output honestly labelled) — `demo/quizforge-demo.mp4`
- [x] Firebase project wired into `firebase-config.js` + live generation verified on the Pages URL (3 Dec 2026, 2.3 s, real AI output)
- [ ] Parent: upload the demo video to YouTube (public) and paste the URL above
- [ ] **Parent: confirm Devin's student status, THEN submit on Devpost before 8 Dec 2026 05:00 WIB**
