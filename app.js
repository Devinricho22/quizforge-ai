// QuizForge AI — turn any text into flashcards, a quiz, and a summary.
// Engine layer (free tiers only):
//   * Chrome's built-in Prompt API (LanguageModel / window.ai) — Gemini Nano
//     on-device, when the browser offers it.
//   * Firebase AI Logic with the Gemini Developer API (Spark plan) as the
//     cloud/hybrid path — configured ONLY via firebase-config.js. The shipped
//     config is a placeholder; with no real config the cloud path is disabled
//     and the app says so honestly.
// Output contract: the model must answer with strict JSON, parsed
// defensively below. A built-in, clearly-labelled sample output demonstrates
// the full UX with no engine at all.

const $ = (id) => document.getElementById(id);
const inputEl = $("inputText");
const msgEl = $("genMsg");

// ---------------------------------------------------------------- sample --

const SAMPLE_TEXT =
  "How GPS Finds Your Location\n\n" +
  "The Global Positioning System works by listening to clocks in space. More than thirty GPS satellites " +
  "orbit the Earth, each carrying extremely precise atomic clocks and constantly broadcasting two things: " +
  "its exact position and the exact time the signal was sent. Your phone or car receiver picks up these " +
  "signals and measures how long each one took to arrive. Because the signals travel at the speed of light, " +
  "even a tiny timing difference reveals a distance: a signal that took 0.07 seconds longer to arrive came " +
  "from roughly 21,000 kilometres farther away.\n\n" +
  "Knowing your distance from one satellite places you somewhere on a giant sphere around it. Distances from " +
  "two satellites narrow you down to a circle where the spheres intersect, and a third satellite leaves just " +
  "two possible points, one of which can usually be discarded as absurd. In practice receivers use a fourth " +
  "satellite as well, because the receiver's own clock is a cheap quartz clock, not an atomic one. The fourth " +
  "signal lets the receiver solve for its own clock error at the same time as its position, a technique called " +
  "trilateration.\n\n" +
  "The system is not perfect. Signals slow down slightly as they pass through the ionosphere, bounce off tall " +
  "buildings in cities, and arrive weakly indoors. Modern phones correct for much of this and combine GPS with " +
  "cell towers and Wi-Fi to reach an accuracy of about five metres in open sky. GPS was built by the United " +
  "States military and opened to civilian use in the 1980s; the signal that once was deliberately degraded for " +
  "civilians was made fully accurate in the year 2000.";

// Hand-written demo output for the sample text above. Labelled as sample
// data everywhere it is shown — it is NOT a live AI result.
const SAMPLE_RESULT = {
  summary: [
    "GPS receivers locate themselves by timing radio signals from satellites that broadcast their exact position and the time each signal was sent; distance follows from travel time at the speed of light.",
    "Distances from several satellites are combined by trilateration, and a fourth satellite lets the receiver correct its own cheap quartz clock error while solving for its position.",
    "Ionosphere delays, city reflections and weak indoor signals limit accuracy, but modern phones combine GPS with cell towers and Wi-Fi to reach about five metres in open sky.",
  ],
  flashcards: [
    { front: "What two things does every GPS satellite broadcast?", back: "Its exact position, and the exact time the signal was sent (from its onboard atomic clocks)." },
    { front: "How does a receiver turn signal timing into distance?", back: "Signals travel at the speed of light, so travel time × speed of light = distance. A 0.07 s longer trip means roughly 21,000 km farther away." },
    { front: "What does knowing your distance from ONE satellite tell you?", back: "You are somewhere on a giant sphere centred on that satellite — not a single point." },
    { front: "Why do receivers use a FOURTH satellite?", back: "The receiver's own clock is a cheap quartz clock, not an atomic one. The fourth signal lets it solve for its own clock error as well as its position." },
    { front: "What is trilateration?", back: "Finding a position by combining measured distances from several known points (here, satellites) and intersecting the spheres those distances define." },
    { front: "Name two things that degrade GPS accuracy.", back: "Signals slowing in the ionosphere, and signals bouncing off tall buildings (also: weak signals indoors)." },
  ],
  quiz: [
    {
      q: "A GPS signal that arrives 0.07 seconds later than another came from approximately how much farther away?",
      options: ["About 2,100 km", "About 21,000 km", "About 210 km", "About 210,000 km"],
      answer: 1,
      why: "The text states that a signal taking 0.07 seconds longer came from roughly 21,000 kilometres farther away, because the signals travel at the speed of light.",
    },
    {
      q: "Distances from three satellites narrow your position down to what?",
      options: ["A single exact point", "A straight line", "Two possible points", "A sphere"],
      answer: 2,
      why: "One satellite gives a sphere, two give a circle where the spheres intersect, and a third leaves just two possible points — one usually absurd and discarded.",
    },
    {
      q: "Why can't a phone rely on its own clock for GPS timing?",
      options: ["Its clock is a cheap quartz clock, not an atomic one", "Its clock stops when the screen is off", "Its clock is set to the wrong time zone", "Its clock runs fast in cold weather"],
      answer: 0,
      why: "The passage contrasts the satellites' atomic clocks with the receiver's cheap quartz clock — the fourth satellite exists to solve for that clock error.",
    },
    {
      q: "What accuracy do modern phones reach in open sky, per the text?",
      options: ["About five centimetres", "About fifty metres", "About five metres", "About five kilometres"],
      answer: 2,
      why: "Modern phones combine GPS with cell towers and Wi-Fi and reach an accuracy of about five metres in open sky.",
    },
    {
      q: "When was the deliberately degraded civilian GPS signal made fully accurate?",
      options: ["In the 1980s", "In the year 2000", "In 2010", "It is still degraded today"],
      answer: 1,
      why: "GPS was opened to civilian use in the 1980s, and the intentional degradation for civilians was switched off in the year 2000.",
    },
  ],
};

// ------------------------------------------------------------- prompting --

function buildPrompt(text) {
  return (
    "You are QuizForge, a study-material generator. Read the TEXT and produce study material from it.\n" +
    "Answer with ONLY a single JSON object — no markdown, no code fences, no commentary — in exactly this shape:\n" +
    '{"summary": ["bullet 1", "bullet 2", "bullet 3"], ' +
    '"flashcards": [{"front": "question or term", "back": "answer or definition"}], ' +
    '"quiz": [{"q": "question", "options": ["A", "B", "C", "D"], "answer": 0, "why": "explanation"}]}\n' +
    "Rules:\n" +
    "- summary: exactly 3 short bullets covering the most important points.\n" +
    "- flashcards: 6 cards testing the key facts and concepts.\n" +
    "- quiz: 5 multiple-choice questions; each has exactly 4 options, exactly one correct; " +
    '"answer" is the 0-based index of the correct option; "why" explains the answer using the text.\n' +
    "- Use ONLY facts from the text. Keep every string concise. Escape quotes properly.\n\n" +
    "TEXT:\n" + text
  );
}

// Compact variant used for the automatic retry after an unparseable answer:
// a smaller JSON payload leaves far less room for truncation or drift.
function buildPromptCompact(text) {
  return (
    "You are QuizForge, a study-material generator. Read the TEXT and produce study material from it.\n" +
    "Answer with ONLY a single JSON object — no markdown, no code fences, no commentary — in exactly this shape:\n" +
    '{"summary": ["bullet 1", "bullet 2", "bullet 3"], ' +
    '"flashcards": [{"front": "question or term", "back": "answer or definition"}], ' +
    '"quiz": [{"q": "question", "options": ["A", "B", "C", "D"], "answer": 0, "why": "explanation"}]}\n' +
    "Rules:\n" +
    "- summary: exactly 3 very short bullets.\n" +
    "- flashcards: exactly 3 cards, each string under 140 characters.\n" +
    "- quiz: exactly 3 multiple-choice questions; each has exactly 4 short options, exactly one correct; " +
    '"answer" is the 0-based index of the correct option; "why" is one short sentence.\n' +
    "- Use ONLY facts from the text. Escape quotes properly. Valid JSON only.\n\n" +
    "TEXT:\n" + text
  );
}

function stripFences(s) {
  return s.replace(/```(?:json)?/gi, "").trim();
}

function coerceAnswer(a) {
  if (typeof a === "number" && Number.isFinite(a)) return Math.trunc(a);
  if (typeof a === "string") {
    const t = a.trim();
    if (/^[0-3]$/.test(t)) return Number(t);
    const letter = "abcd".indexOf(t.toLowerCase()[0]);
    if (letter >= 0 && t.length <= 2) return letter;
  }
  return -1;
}

function parseStudyJson(raw) {
  if (!raw || typeof raw !== "string") throw new Error("BAD_OUTPUT");
  let s = stripFences(raw);
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("BAD_OUTPUT");
  let obj;
  try { obj = JSON.parse(s.slice(start, end + 1)); } catch (_) { throw new Error("BAD_OUTPUT"); }

  const summary = Array.isArray(obj.summary)
    ? obj.summary.filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim()).slice(0, 3)
    : [];
  const flashcards = Array.isArray(obj.flashcards)
    ? obj.flashcards
        .filter((c) => c && typeof c.front === "string" && typeof c.back === "string" && c.front.trim() && c.back.trim())
        .map((c) => ({ front: c.front.trim(), back: c.back.trim() }))
        .slice(0, 12)
    : [];
  const quiz = Array.isArray(obj.quiz)
    ? obj.quiz
        .filter((q) => q && typeof q.q === "string" && q.q.trim() && Array.isArray(q.options))
        .map((q) => ({
          q: q.q.trim(),
          options: q.options.filter((o) => typeof o === "string" && o.trim()).map((o) => o.trim()).slice(0, 4),
          answer: coerceAnswer(q.answer),
          why: typeof q.why === "string" ? q.why.trim() : "",
        }))
        .filter((q) => q.options.length === 4 && q.answer >= 0 && q.answer <= 3)
        .slice(0, 10)
    : [];

  if (!summary.length && !flashcards.length && !quiz.length) throw new Error("BAD_OUTPUT");
  return { summary, flashcards, quiz };
}

// -------------------------------------------------------- engine: config --

function firebaseConfigured() {
  const cfg = window.QUIZFORGE_FIREBASE_CONFIG || {};
  return Boolean(
    cfg.apiKey && cfg.projectId && cfg.appId &&
    !String(cfg.apiKey).startsWith("YOUR_")
  );
}

// ------------------------------------------------- engine: on-device API --

function getLanguageModelCtor() {
  if (typeof LanguageModel !== "undefined") return LanguageModel;
  if (window.ai && window.ai.languageModel) return window.ai.languageModel;
  return null;
}

async function nanoAvailability() {
  const ctor = getLanguageModelCtor();
  if (!ctor) return "unavailable";
  try {
    if (typeof ctor.availability === "function") return await ctor.availability();
    if (typeof ctor.capabilities === "function") {
      const caps = await ctor.capabilities();
      return caps && caps.available === "readily" ? "available" : "unavailable";
    }
  } catch (_) { /* fall through */ }
  return "unavailable";
}

async function runOnDevice(prompt) {
  const ctor = getLanguageModelCtor();
  if (!ctor) throw new Error("NO_ON_DEVICE");
  const availability = await nanoAvailability();
  if (availability === "unavailable") throw new Error("NO_ON_DEVICE");
  const session = await ctor.create({
    systemPrompt:
      "You are QuizForge, a precise study-material generator. Follow the instruction exactly and output only the requested JSON.",
  });
  try {
    return await session.prompt(prompt);
  } finally {
    if (typeof session.destroy === "function") session.destroy();
  }
}

// -------------------------------------------------- engine: Firebase AI --

let firebaseSdk = null;
let firebaseModelCache = {};

async function loadFirebaseSdk() {
  if (firebaseSdk) return firebaseSdk;
  const appMod = await import("https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js");
  const aiMod = await import("https://www.gstatic.com/firebasejs/12.4.0/firebase-ai.js");
  firebaseSdk = { ...appMod, ...aiMod };
  return firebaseSdk;
}

async function getFirebaseModel(mode) {
  if (!firebaseConfigured()) return null;
  if (firebaseModelCache[mode]) return firebaseModelCache[mode];
  const sdk = await loadFirebaseSdk();
  const app = sdk.initializeApp(window.QUIZFORGE_FIREBASE_CONFIG);
  const ai = sdk.getAI(app, { backend: new sdk.GoogleAIBackend() });
  const inferenceModes = {
    auto: sdk.InferenceMode.PREFER_ON_DEVICE,
    device: sdk.InferenceMode.ONLY_ON_DEVICE,
    cloud: sdk.InferenceMode.ONLY_IN_CLOUD,
  };
  const model = sdk.getGenerativeModel(ai, {
    model: window.QUIZFORGE_CLOUD_MODEL || "gemini-3.5-flash-lite",
    inference: { mode: inferenceModes[mode] },
    // Ask Gemini for a pure-JSON response (no prose, no fences) — the study
    // set is machine-parsed, so structured output removes a whole class of
    // format failures.
    generationConfig: { responseMimeType: "application/json" },
  });
  firebaseModelCache[mode] = model;
  return model;
}

async function runFirebase(mode, prompt) {
  const model = await getFirebaseModel(mode);
  if (!model) throw new Error("NO_FIREBASE_CONFIG");
  const result = await model.generateContent(prompt);
  return result.response.text();
}

// ------------------------------------------------------------- routing ----

async function runEngine(mode, prompt) {
  // Returns { text, engineLabel }
  if (mode === "device") {
    if (firebaseConfigured()) {
      const text = await runFirebase("device", prompt);
      return { text, engineLabel: "On-device · Gemini Nano via Firebase AI Logic" };
    }
    const text = await runOnDevice(prompt);
    return { text, engineLabel: "On-device · Gemini Nano (Chrome built-in AI)" };
  }
  if (mode === "cloud") {
    const text = await runFirebase("cloud", prompt);
    return { text, engineLabel: "Cloud · Gemini via Firebase AI Logic" };
  }
  // auto: Firebase hybrid first when configured (it prefers on-device
  // internally), otherwise the direct Prompt API.
  if (firebaseConfigured()) {
    const text = await runFirebase("auto", prompt);
    return { text, engineLabel: "Auto · Firebase AI Logic hybrid (on-device preferred)" };
  }
  const text = await runOnDevice(prompt);
  return { text, engineLabel: "On-device · Gemini Nano (Chrome built-in AI)" };
}

function friendlyError(err) {
  const code = err && err.message ? err.message : String(err);
  if (code === "NO_ON_DEVICE")
    return "On-device AI is not available in this browser. Use a recent Chrome with Gemini Nano enabled, switch to Cloud mode with a configured Firebase project, or preview the sample output.";
  if (code === "NO_FIREBASE_CONFIG")
    return "Cloud mode needs a Firebase project: paste your Firebase web config into firebase-config.js (see README — free Spark plan). Until then, use on-device mode or the sample preview.";
  if (code === "BAD_OUTPUT")
    return "The model answered in an unexpected format, so no study set could be built. Try again, or shorten the text.";
  return "Generation failed: " + code;
}

// ---------------------------------------------------------------- state ---

let currentSet = null; // { title, result, sourceLabel }
let cardDeck = [];     // working order of flashcard indexes
let cardPos = 0;
let piles = { know: new Set(), dont: new Set() };
let quizPos = 0;
let quizScore = 0;
let quizAnswered = false;

function setMsg(text, cls) {
  msgEl.textContent = text || "";
  msgEl.className = "msg" + (cls ? " " + cls : "");
}

function showResult(result, bannerText, isSample) {
  currentSet = { result, title: $("setTitle").value.trim() || "" };
  const banner = $("resultBanner");
  banner.textContent = bannerText;
  banner.className = "banner" + (isSample ? " sample" : "");
  $("emptyState").classList.add("hidden");
  $("results").classList.remove("hidden");

  $("summaryList").innerHTML = "";
  result.summary.forEach((b) => {
    const li = document.createElement("li");
    li.textContent = b;
    $("summaryList").appendChild(li);
  });
  $("cardCount").textContent = result.flashcards.length ? "(" + result.flashcards.length + ")" : "";
  $("quizCount").textContent = result.quiz.length ? "(" + result.quiz.length + ")" : "";
  startCards(result.flashcards.map((_, i) => i));
  startQuiz();
  switchTab("summary");
}

// ------------------------------------------------------------- flashcards --

function startCards(indexes) {
  cardDeck = indexes.slice();
  cardPos = 0;
  piles = { know: new Set(), dont: new Set() };
  renderCard();
}

function renderCard() {
  const total = currentSet ? currentSet.result.flashcards.length : 0;
  const card = $("flashcard");
  card.classList.remove("flipped");
  const done = cardPos >= cardDeck.length;
  $("cardStage").classList.toggle("hidden", done || total === 0);
  $("knowBtn").disabled = done;
  $("dontKnowBtn").disabled = done;
  $("cardsDone").classList.toggle("hidden", !done || total === 0);
  if (!done && total) {
    const c = currentSet.result.flashcards[cardDeck[cardPos]];
    $("cardFront").textContent = c.front;
    $("cardBack").textContent = c.back;
  }
  $("cardProgress").textContent = total
    ? "Card " + Math.min(cardPos + 1, cardDeck.length) + " of " + cardDeck.length + " in this round · " + total + " total"
    : "";
  $("pileInfo").textContent = total
    ? "Know pile: " + piles.know.size + " · Don't-know pile: " + piles.dont.size
    : "No flashcards in this set.";
}

function markCard(known) {
  if (cardPos >= cardDeck.length) return;
  const idx = cardDeck[cardPos];
  (known ? piles.know : piles.dont).add(idx);
  (known ? piles.dont : piles.know).delete(idx);
  cardPos++;
  renderCard();
}

// ------------------------------------------------------------------ quiz --

function startQuiz() {
  quizPos = 0;
  quizScore = 0;
  renderQuiz();
}

function renderQuiz() {
  const quiz = currentSet ? currentSet.result.quiz : [];
  const done = quizPos >= quiz.length;
  $("quizBody").classList.toggle("hidden", done || quiz.length === 0);
  $("quizDone").classList.toggle("hidden", !done || quiz.length === 0);
  if (quiz.length === 0) {
    $("quizProgress").textContent = "No quiz questions in this set.";
    return;
  }
  if (done) {
    $("quizProgress").textContent = "";
    $("finalScore").textContent = quizScore + " / " + quiz.length;
    $("finalMsg").textContent =
      quizScore === quiz.length ? "Perfect score — you own this material." :
      quizScore >= Math.ceil(quiz.length * 0.6) ? "Solid. Review the explanations you missed and retake." :
      "Keep going — flip through the flashcards, then retake the quiz.";
    return;
  }
  const q = quiz[quizPos];
  quizAnswered = false;
  $("quizProgress").textContent = "Question " + (quizPos + 1) + " of " + quiz.length;
  $("quizScoreLive").textContent = "Score: " + quizScore;
  $("quizQ").textContent = q.q;
  $("quizWhy").classList.add("hidden");
  $("nextQBtn").classList.add("hidden");
  $("nextQBtn").textContent = quizPos === quiz.length - 1 ? "See my score →" : "Next question →";
  const box = $("quizOptions");
  box.innerHTML = "";
  q.options.forEach((opt, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "opt";
    const letter = document.createElement("span");
    letter.className = "letter";
    letter.textContent = "ABCD"[i];
    b.appendChild(letter);
    b.appendChild(document.createTextNode(opt));
    b.addEventListener("click", () => answerQuiz(i));
    box.appendChild(b);
  });
}

function answerQuiz(i) {
  if (quizAnswered) return;
  quizAnswered = true;
  const q = currentSet.result.quiz[quizPos];
  const buttons = $("quizOptions").querySelectorAll(".opt");
  buttons.forEach((b, j) => {
    b.disabled = true;
    if (j === q.answer) b.classList.add("correct");
    else if (j === i) b.classList.add("wrong");
  });
  if (i === q.answer) quizScore++;
  $("quizScoreLive").textContent = "Score: " + quizScore;
  const why = $("quizWhy");
  why.textContent = (i === q.answer ? "✓ Correct. " : "✗ Not quite. ") + (q.why || "");
  why.classList.remove("hidden");
  $("nextQBtn").classList.remove("hidden");
}

// ------------------------------------------------------------------ tabs --

function switchTab(name) {
  document.querySelectorAll(".tab").forEach((t) =>
    t.classList.toggle("active", t.dataset.tab === name)
  );
  ["summary", "cards", "quiz"].forEach((n) =>
    $("tab-" + n).classList.toggle("hidden", n !== name)
  );
}

// ------------------------------------------------------------ persistence --

const STORE_KEY = "quizforge.sets.v1";

function loadSets() {
  try {
    const arr = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch (_) { return []; }
}

function storeSets(sets) {
  localStorage.setItem(STORE_KEY, JSON.stringify(sets));
}

function renderSetList() {
  const sets = loadSets();
  const ul = $("setList");
  ul.innerHTML = "";
  if (!sets.length) {
    const li = document.createElement("li");
    li.textContent = "No saved sets yet.";
    ul.appendChild(li);
    return;
  }
  sets.forEach((s) => {
    const li = document.createElement("li");
    const left = document.createElement("span");
    left.textContent = s.title || "Untitled set";
    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent =
      new Date(s.createdAt).toLocaleString() + " · " +
      s.result.flashcards.length + " cards · " + s.result.quiz.length + " questions";
    left.appendChild(meta);
    const right = document.createElement("span");
    const load = document.createElement("button");
    load.type = "button"; load.textContent = "Load";
    load.addEventListener("click", () => {
      $("setTitle").value = s.title || "";
      showResult(s.result, "Loaded saved set: " + (s.title || "Untitled set"), false);
    });
    const del = document.createElement("button");
    del.type = "button"; del.textContent = "Delete";
    del.addEventListener("click", () => {
      storeSets(loadSets().filter((x) => x.id !== s.id));
      renderSetList();
    });
    right.appendChild(load);
    right.appendChild(del);
    li.appendChild(left);
    li.appendChild(right);
    ul.appendChild(li);
  });
}

function validateImported(obj) {
  if (!obj || typeof obj !== "object") throw new Error("not an object");
  const result = obj.result && typeof obj.result === "object" ? obj.result : obj;
  const parsed = parseStudyJson(JSON.stringify(result));
  return { title: typeof obj.title === "string" ? obj.title : "", result: parsed };
}

// ---------------------------------------------------------------- events --

inputEl.addEventListener("input", () => {
  $("charCount").textContent = inputEl.value.length + " characters";
});

$("sampleBtn").addEventListener("click", () => {
  inputEl.value = SAMPLE_TEXT;
  inputEl.dispatchEvent(new Event("input"));
  setMsg("Sample text loaded. Generate a set from it, or use “Preview with sample output” to see the UX with labelled demo data.", "good");
});

$("clearBtn").addEventListener("click", () => {
  inputEl.value = "";
  inputEl.dispatchEvent(new Event("input"));
  setMsg("");
});

$("previewSampleBtn").addEventListener("click", () => {
  showResult(
    SAMPLE_RESULT,
    "SAMPLE OUTPUT — hand-written demo data for the built-in GPS text. It shows the exact UX; it is not a live AI result.",
    true
  );
});

$("generateBtn").addEventListener("click", async () => {
  const text = inputEl.value.trim();
  if (text.length < 80) {
    setMsg("Paste a bit more text first (at least ~80 characters) so there is something to study.", "error");
    return;
  }
  const btn = $("generateBtn");
  btn.disabled = true;
  setMsg("Generating… the model is reading your text and building the set.");
  const t0 = performance.now();
  try {
    const mode = $("mode").value;
    const { text: raw, engineLabel } = await runEngine(mode, buildPrompt(text));
    window.__qfLastRaw = raw;
    let result;
    try {
      result = parseStudyJson(raw);
    } catch (parseErr) {
      // One automatic retry with the compact prompt, then give up honestly.
      console.warn("QuizForge: first answer unparseable, retrying compact.", raw && raw.slice(0, 400));
      const retry = await runEngine(mode, buildPromptCompact(text));
      window.__qfLastRaw = retry.text;
      result = parseStudyJson(retry.text);
    }
    const secs = ((performance.now() - t0) / 1000).toFixed(1);
    if (!$("setTitle").value.trim()) {
      $("setTitle").value = "Study set — " + new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    showResult(result, "Generated by " + engineLabel + " in " + secs + "s — " +
      result.flashcards.length + " flashcards, " + result.quiz.length + " quiz questions, " +
      result.summary.length + " summary bullets.", false);
    setMsg("Done. Your study set is ready — flip the cards, then take the quiz.", "good");
  } catch (err) {
    setMsg(friendlyError(err), "error");
  } finally {
    btn.disabled = false;
  }
});

document.querySelectorAll(".tab").forEach((t) =>
  t.addEventListener("click", () => switchTab(t.dataset.tab))
);

$("flashcard").addEventListener("click", () => $("flashcard").classList.toggle("flipped"));
$("knowBtn").addEventListener("click", () => markCard(true));
$("dontKnowBtn").addEventListener("click", () => markCard(false));
$("shuffleBtn").addEventListener("click", () => {
  if (!currentSet) return;
  const remaining = cardDeck.slice(cardPos);
  for (let i = remaining.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
  }
  cardDeck = cardDeck.slice(0, cardPos).concat(remaining);
  renderCard();
});
$("reviewBtn").addEventListener("click", () => {
  const dont = [...piles.dont];
  if (dont.length) startCards(dont);
});
$("restartCardsBtn").addEventListener("click", () => {
  if (currentSet) startCards(currentSet.result.flashcards.map((_, i) => i));
});
$("nextQBtn").addEventListener("click", () => { quizPos++; renderQuiz(); });
$("retakeBtn").addEventListener("click", startQuiz);

$("saveBtn").addEventListener("click", () => {
  if (!currentSet) { setMsg("Nothing to save yet — generate or preview a set first.", "error"); return; }
  const sets = loadSets();
  sets.unshift({
    id: Date.now().toString(36),
    title: $("setTitle").value.trim() || currentSet.title || "Untitled set",
    createdAt: Date.now(),
    result: currentSet.result,
  });
  storeSets(sets);
  renderSetList();
  setMsg("Set saved to this browser's localStorage.", "good");
});

$("exportBtn").addEventListener("click", () => {
  if (!currentSet) { setMsg("Nothing to export yet — generate or preview a set first.", "error"); return; }
  const payload = {
    app: "QuizForge AI", version: 1,
    title: $("setTitle").value.trim() || "Untitled set",
    exportedAt: new Date().toISOString(),
    result: currentSet.result,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "quizforge-set.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

$("importFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const obj = JSON.parse(await file.text());
    const { title, result } = validateImported(obj);
    const sets = loadSets();
    sets.unshift({ id: Date.now().toString(36), title: title || "Imported set", createdAt: Date.now(), result });
    storeSets(sets);
    renderSetList();
    $("setTitle").value = title || "Imported set";
    showResult(result, "Imported set: " + (title || "Imported set"), false);
    setMsg("Import complete — the set was also added to your saved sets.", "good");
  } catch (_) {
    setMsg("That file is not a valid QuizForge set JSON.", "error");
  } finally {
    e.target.value = "";
  }
});

// ----------------------------------------------------------------- init ---

(async function init() {
  renderSetList();
  const devBadge = $("statusDevice");
  const avail = await nanoAvailability();
  if (avail === "available") { devBadge.textContent = "On-device AI: available (Gemini Nano)"; devBadge.classList.add("ok"); }
  else if (avail === "downloadable" || avail === "downloading") { devBadge.textContent = "On-device AI: model download needed"; devBadge.classList.add("warn"); }
  else { devBadge.textContent = "On-device AI: not available in this browser"; devBadge.classList.add("bad"); }

  const cloudBadge = $("statusCloud");
  if (firebaseConfigured()) { cloudBadge.textContent = "Cloud AI: Firebase configured"; cloudBadge.classList.add("ok"); }
  else { cloudBadge.textContent = "Cloud AI: not configured (placeholder firebase-config.js)"; cloudBadge.classList.add("warn"); }
})();
