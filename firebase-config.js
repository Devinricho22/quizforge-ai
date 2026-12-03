// Firebase project configuration for QuizForge AI — PLACEHOLDER.
//
// This file ships with placeholder values on purpose. Until you paste a real
// Firebase web config here, QuizForge treats the cloud engine as "not
// configured" and relies on Chrome's on-device Prompt API (or the built-in
// sample preview). No keys are committed to this repo.
//
// To enable the cloud engine (free):
//   1. Create a project at https://console.firebase.google.com (Spark plan).
//   2. In the project, enable "AI Logic" with the Gemini Developer API.
//   3. Register a Web app and copy its firebaseConfig values below.
//   4. If the AI Logic wizard turned App Check enforcement ON, switch it to
//      monitoring/unenforced for a public demo (it can block browser calls
//      with 401 errors otherwise).
// These values are public project identifiers for a client web app, not
// secrets — but they belong to YOUR project, so they are not shipped here.
window.QUIZFORGE_FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

// Cloud model used through Firebase AI Logic. Any Gemini model enabled for
// your project works; the lite models are the fastest for text tasks.
// (Model names retire fast — if this one returns 404, pick the current
// flash-lite model offered to your project.)
window.QUIZFORGE_CLOUD_MODEL = "gemini-3.5-flash-lite";
