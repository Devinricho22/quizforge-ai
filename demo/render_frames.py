#!/usr/bin/env python3
"""Render demo-video frames recreating the QuizForge AI UI in its real theme.

The study set shown is the app's built-in SAMPLE output (hand-written demo
data for the GPS sample text) — labelled as sample data in the frames, the
narration, and the README. No live model route was verifiable from the build
sandbox (headless Chromium ships an echo stub for the Prompt API; the cloud
route awaits a real Firebase config). See PLAN.md.
"""
from PIL import Image, ImageDraw, ImageFont
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "frames")
os.makedirs(OUT, exist_ok=True)
W, H = 1920, 1080

BG = (14, 17, 25); PANEL = (23, 27, 40); PANEL2 = (31, 36, 54)
TEXT = (238, 241, 255); MUTED = (152, 163, 199)
ACCENT = (255, 179, 64); ACCENT2 = (124, 92, 255)
OK = (55, 214, 122); BAD = (255, 93, 93); BORDER = (38, 44, 68)
DARKTXT = (20, 22, 31); CARDBACK = (38, 32, 82)

FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def f(sz, bold=False): return ImageFont.truetype(FB if bold else FR, sz)

def rr(d, box, rad, fill=None, outline=None, width=1):
    d.rounded_rectangle(box, radius=rad, fill=fill, outline=outline, width=width)

def wrap(d, text, font, maxw):
    words, lines, cur = text.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if d.textlength(t, font=font) <= maxw: cur = t
        else: lines.append(cur); cur = w_
    if cur: lines.append(cur)
    return lines

def text_block(d, xy, text, font, color, maxw, lh):
    x, y = xy
    for para in text.split("\n"):
        if para.strip() == "":
            y += lh // 2; continue
        for ln in wrap(d, para, font, maxw):
            d.text((x, y), ln, font=font, fill=color); y += lh
    return y

def header(d, title, sub=None):
    d.text((70, 46), "⚒  QuizForge AI", font=f(40, True), fill=TEXT)
    d.text((W - 70 - d.textlength("SLAY HACKS 2026", font=f(24, True)), 58),
           "SLAY HACKS 2026", font=f(24, True), fill=ACCENT)
    d.line([(0, 118), (W, 118)], fill=BORDER, width=2)
    y = 150
    d.text((70, y), title, font=f(52, True), fill=TEXT); y += 78
    if sub:
        y = text_block(d, (70, y), sub, f(29), MUTED, W - 140, 42)
    return y + 16

def chip(d, x, y, label, fill, txt=DARKTXT):
    w_ = d.textlength(label, font=f(26, True)) + 44
    rr(d, (x, y, x + w_, y + 58), 29, fill=fill)
    d.text((x + 22, y + 13), label, font=f(26, True), fill=txt)
    return x + w_ + 20

SAMPLE_SNIPPET = (
    "How GPS Finds Your Location\n\n"
    "The Global Positioning System works by listening to clocks in space. More than thirty GPS "
    "satellites orbit the Earth, each carrying extremely precise atomic clocks and constantly "
    "broadcasting two things: its exact position and the exact time the signal was sent. Your phone "
    "or car receiver picks up these signals and measures how long each one took to arrive…"
)
SUM1 = "GPS receivers locate themselves by timing radio signals from satellites that broadcast their exact position and the time each signal was sent; distance follows from travel time at the speed of light."
SUM2 = "Distances from several satellites are combined by trilateration, and a fourth satellite lets the receiver correct its own cheap quartz clock error while solving for its position."
SUM3 = "Ionosphere delays, city reflections and weak indoor signals limit accuracy, but modern phones combine GPS with cell towers and Wi-Fi to reach about five metres in open sky."
CARD_Q = "What two things does every GPS satellite broadcast?"
CARD_A = "Its exact position, and the exact time the signal was sent (from its onboard atomic clocks)."
QUIZ_Q = "A GPS signal that arrives 0.07 seconds later than another came from approximately how much farther away?"
QUIZ_OPTS = ["About 2,100 km", "About 21,000 km", "About 210 km", "About 210,000 km"]
QUIZ_WHY = "✓ Correct. Signals travel at the speed of light, so a 0.07-second longer trip means roughly 21,000 kilometres farther away."
SAMPLE_BANNER = "SAMPLE OUTPUT — hand-written demo data for the built-in GPS text. It shows the exact UX; it is not a live AI result."

# ------------------------------------------------------------------ frames
def frame_title():
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    d.text((W/2, 300), "⚒️", font=f(150), anchor="ma", fill=TEXT)
    t = "QuizForge AI"
    d.text((W/2, 500), t, font=f(110, True), anchor="ma", fill=TEXT)
    d.text((W/2, 640), "Turn any text into flashcards, a quiz, and a summary.",
           font=f(38), anchor="ma", fill=MUTED)
    x = W/2 - 430
    x = chip(d, x, 760, "🃏  Flashcards", ACCENT)
    x = chip(d, x, 760, "❓  Multiple-choice quiz", ACCENT2, txt=(255, 255, 255))
    x = chip(d, x, 760, "📌  3-bullet summary", OK)
    d.text((W/2, 880), "Built for SLAY HACKS 2026 · Free tiers only · MIT open source",
           font=f(27), anchor="ma", fill=MUTED)
    img.save(f"{OUT}/01-title.png")

def frame_problem():
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    y = header(d, "Reading is not the same as learning",
               "Passive re-reading feels productive — but it barely moves retention. What works is active recall: testing yourself.")
    pains = [
        ("✗", "Writing good flashcards by hand takes hours per chapter"),
        ("✗", "Hand-written quiz questions rarely cover the whole text"),
        ("✗", "So most notes are read once… and forgotten"),
    ]
    for mark, txt in pains:
        rr(d, (70, y, W - 70, y + 96), 14, fill=PANEL, outline=BORDER)
        d.text((100, y + 26), mark, font=f(34, True), fill=BAD)
        d.text((160, y + 28), txt, font=f(31), fill=TEXT)
        y += 122
    y += 26
    rr(d, (70, y, W - 70, y + 120), 14, fill=ACCENT)
    t = "QuizForge: paste the text → get the study set in one click"
    d.text((W/2, y + 38), t, font=f(36, True), anchor="ma", fill=DARKTXT)
    img.save(f"{OUT}/02-problem.png")

def frame_input():
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    y = header(d, "Step 1 — paste any text",
               "Lecture notes, an article, documentation. Or load the built-in sample, as here.")
    rr(d, (70, y, 1250, y + 560), 14, fill=PANEL, outline=BORDER)
    d.text((100, y + 26), "1 · Your text", font=f(28, True), fill=TEXT)
    rr(d, (100, y + 80, 1220, y + 400), 10, fill=PANEL2, outline=BORDER)
    text_block(d, (126, y + 102), SAMPLE_SNIPPET, f(25), TEXT, 1070, 38)
    d.text((100, y + 420), "1616 characters", font=f(23), fill=MUTED)
    d.text((126, y + 470), "Engine:  Auto — on-device first, cloud fallback", font=f(25), fill=MUTED)
    rr(d, (1330, y + 60, 1850, y + 190), 14, fill=PANEL, outline=BORDER)
    d.text((1360, y + 82), "2 · Engine", font=f(28, True), fill=TEXT)
    d.text((1360, y + 130), "Auto / On-device / Cloud", font=f(24), fill=MUTED)
    rr(d, (1330, y + 230, 1850, y + 340), 14, fill=ACCENT)
    d.text((1590, y + 262), "⚒  Generate study set", font=f(29, True), anchor="ma", fill=DARKTXT)
    d.text((1330, y + 380), "The header always shows engine\nstatus: on-device availability\nand whether the cloud engine\nis configured.", font=f(25), fill=MUTED)
    img.save(f"{OUT}/03-input.png")

def frame_engines():
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    y = header(d, "Two free engines, one strict JSON contract",
               "The model must answer with a single JSON object: summary, flashcards, quiz. The app validates every field before showing anything.")
    def box(x, title, lines, outline):
        rr(d, (x, y, x + 540, y + 300), 14, fill=PANEL, outline=outline, width=2)
        d.text((x + 270, y + 26), title, font=f(29, True), anchor="ma", fill=TEXT)
        ty = y + 84
        for ln in lines:
            d.text((x + 270, ty), ln, font=f(25), anchor="ma", fill=MUTED); ty += 40
    box(70, "ON-DEVICE", ["Chrome Prompt API", "Gemini Nano", "private · offline-capable"], ACCENT2)
    box(690, "CLOUD", ["Firebase AI Logic", "Gemini Developer API", "free Spark plan"], ACCENT)
    box(1310, "STRICT JSON OUT", ['"summary": [3 bullets]', '"flashcards": [{front, back}]', '"quiz": [{q, options, answer, why}]'], OK)
    d.text((640, y + 118), "›", font=f(60, True), fill=MUTED)
    d.text((1260, y + 118), "›", font=f(60, True), fill=MUTED)
    y += 350
    rr(d, (70, y, W - 70, y + 110), 12, fill=(28, 24, 54), outline=ACCENT2)
    d.text((100, y + 22), "Result banner on every set:", font=f(26, True), fill=TEXT)
    d.text((100, y + 60), "“Generated by On-device · Gemini Nano (Chrome built-in AI) in 3.2s — 6 flashcards, 5 quiz questions, 3 summary bullets.”",
           font=f(25), fill=MUTED)
    d.text((70, y + 150), "Defensive parsing: code fences stripped, shapes validated, friendly error on bad output — never a broken page.",
           font=f(26), fill=MUTED)
    img.save(f"{OUT}/04-engines.png")

def app_chrome(d, active_tab):
    """Shared results-view chrome: sample banner + tabs. Returns y below tabs."""
    rr(d, (70, 140, W - 70, 226), 12, fill=(43, 34, 16), outline=ACCENT)
    text_block(d, (100, 158), SAMPLE_BANNER, f(24, True), ACCENT, W - 200, 34)
    tabs = [("Summary", "summary"), ("Flashcards (6)", "cards"), ("Quiz (5)", "quiz")]
    x = 70
    for label, key in tabs:
        w_ = d.textlength(label, font=f(25, True)) + 44
        fill = ACCENT2 if key == active_tab else PANEL2
        rr(d, (x, 252, x + w_, 252 + 56), 28, fill=fill, outline=BORDER)
        d.text((x + 22, 252 + 13), label, font=f(25, True), fill=(255, 255, 255) if key == active_tab else TEXT)
        x += w_ + 16
    return 348

def frame_summary():
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    d.text((70, 46), "⚒  QuizForge AI", font=f(40, True), fill=TEXT)
    d.line([(0, 118), (W, 118)], fill=BORDER, width=2)
    y = app_chrome(d, "summary")
    rr(d, (70, y, W - 70, y + 560), 14, fill=PANEL, outline=BORDER)
    d.text((110, y + 30), "The 3-bullet summary", font=f(32, True), fill=TEXT)
    ty = y + 100
    for b in (SUM1, SUM2, SUM3):
        d.text((116, ty), "•", font=f(30, True), fill=ACCENT)
        ty = text_block(d, (156, ty), b, f(28), TEXT, W - 300, 42) + 22
    img.save(f"{OUT}/05-summary.png")

def frame_cards():
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    d.text((70, 46), "⚒  QuizForge AI", font=f(40, True), fill=TEXT)
    d.line([(0, 118), (W, 118)], fill=BORDER, width=2)
    y = app_chrome(d, "cards")
    d.text((70, y + 6), "Card 1 of 6 in this round · 6 total", font=f(25), fill=MUTED)
    rr(d, (370, y + 60, W - 370, y + 420), 16, fill=CARDBACK, outline=ACCENT2, width=2)
    d.text((W/2, y + 92), "A N S W E R", font=f(22, True), anchor="ma", fill=ACCENT)
    text_block_centered(d, y + 150, CARD_A, f(33), TEXT, 1000, 50)
    d.text((W/2, y + 356), "Question side: “" + CARD_Q + "”", font=f(23), anchor="ma", fill=MUTED)
    bx = W/2 - 330
    rr(d, (bx, y + 460, bx + 300, y + 540), 12, fill=BAD)
    d.text((bx + 150, y + 480), "✗ Don't know", font=f(27, True), anchor="ma", fill=DARKTXT)
    rr(d, (bx + 360, y + 460, bx + 660, y + 540), 12, fill=OK)
    d.text((bx + 510, y + 480), "✓ Know it", font=f(27, True), anchor="ma", fill=DARKTXT)
    d.text((W/2, y + 580), "Know pile: 0 · Don't-know pile: 0 — finish the deck, then review only the misses",
           font=f(25), anchor="ma", fill=MUTED)
    img.save(f"{OUT}/06-cards.png")

def text_block_centered(d, y, text, font, color, maxw, lh):
    for ln in wrap(d, text, font, maxw):
        d.text((W/2, y), ln, font=font, anchor="ma", fill=color); y += lh
    return y

def frame_quiz():
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    d.text((70, 46), "⚒  QuizForge AI", font=f(40, True), fill=TEXT)
    d.line([(0, 118), (W, 118)], fill=BORDER, width=2)
    y = app_chrome(d, "quiz")
    d.text((W - 70, y + 6), "Question 1 of 5", font=f(25), anchor="ra", fill=MUTED)
    d.text((70, y + 6), "Quiz", font=f(32, True), fill=TEXT)
    ty = text_block(d, (70, y + 60), QUIZ_Q, f(31, True), TEXT, W - 140, 46) + 14
    for i, opt in enumerate(QUIZ_OPTS):
        fill = (24, 54, 36) if i == 1 else PANEL2
        outline = OK if i == 1 else BORDER
        rr(d, (70, ty, W - 70, ty + 74), 10, fill=fill, outline=outline, width=2 if i == 1 else 1)
        d.text((100, ty + 20), "ABCD"[i], font=f(28, True), fill=ACCENT)
        d.text((150, ty + 21), opt, font=f(28), fill=TEXT)
        if i == 1: d.text((W - 110, ty + 20), "✓", font=f(30, True), fill=OK)
        ty += 90
    rr(d, (70, ty + 4, W - 70, ty + 104), 8, fill=PANEL2, outline=None)
    d.rectangle((70, ty + 4, 78, ty + 104), fill=ACCENT)
    text_block(d, (104, ty + 22), QUIZ_WHY, f(25), TEXT, W - 240, 38)
    d.text((70, ty + 130), "Score: 1", font=f(26), fill=MUTED)
    img.save(f"{OUT}/07-quiz.png")

def frame_end():
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    d.text((W/2, 250), "⚒️", font=f(130), anchor="ma", fill=TEXT)
    d.text((W/2, 430), "QuizForge AI", font=f(96, True), anchor="ma", fill=TEXT)
    d.text((W/2, 560), "Paste your notes — and actually learn them.",
           font=f(38), anchor="ma", fill=MUTED)
    rr(d, (410, 680, 1510, 776), 12, fill=PANEL, outline=BORDER)
    d.text((W/2, 706), "Live demo:  devinricho22.github.io/quizforge-ai", font=f(29, True), anchor="ma", fill=ACCENT)
    rr(d, (410, 800, 1510, 896), 12, fill=PANEL, outline=BORDER)
    d.text((W/2, 826), "Code:  github.com/Devinricho22/quizforge-ai", font=f(29, True), anchor="ma", fill=ACCENT2)
    d.text((W/2, 950), "Runs on free tiers only · MIT open source · Sets stored locally, exportable as JSON",
           font=f(26), anchor="ma", fill=MUTED)
    img.save(f"{OUT}/08-end.png")

frame_title(); frame_problem(); frame_input(); frame_engines()
frame_summary(); frame_cards(); frame_quiz(); frame_end()
print("frames rendered:", sorted(os.listdir(OUT)))
