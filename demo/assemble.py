#!/usr/bin/env python3
"""Assemble quizforge-demo.mp4 from PIL frames + TTS segments.

Clip duration = narration duration + 0.5s tail; fade in 0.25s, fade out over
the last 0.35s. Durations are probed with ffprobe (no `bc` needed).
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FRAMES = ["01-title", "02-problem", "03-input", "04-engines",
          "05-summary", "06-cards", "07-quiz", "08-end"]

def probe(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "json", path], capture_output=True, text=True, check=True)
    return float(json.loads(out.stdout)["format"]["duration"])

def run(cmd):
    print("+", " ".join(cmd[:3]), "…")
    subprocess.run(cmd, check=True)

os.makedirs(os.path.join(HERE, "clips"), exist_ok=True)
total = 0.0
for i, name in enumerate(FRAMES, start=1):
    audio = os.path.join(HERE, "audio", f"seg{i}.mp3")
    dur = probe(audio) + 0.5
    total += dur
    outst = round(dur - 0.35, 2)
    run(["ffmpeg", "-y", "-v", "error", "-loop", "1", "-framerate", "30",
         "-i", os.path.join(HERE, "frames", name + ".png"),
         "-i", audio,
         "-vf", f"scale=1920:1080,format=yuv420p,fade=t=in:st=0:d=0.25,fade=t=out:st={outst}:d=0.35",
         "-af", "apad=pad_dur=3",
         "-c:v", "libx264", "-preset", "medium", "-crf", "20",
         "-c:a", "aac", "-b:a", "160k", "-t", f"{dur:.2f}",
         os.path.join(HERE, "clips", f"clip{i}.mp4")])
    print(f"clip{i} ({name}): {dur:.2f}s")

listfile = os.path.join(HERE, "clips", "list.txt")
with open(listfile, "w") as fh:
    for i in range(1, len(FRAMES) + 1):
        fh.write(f"file 'clip{i}.mp4'\n")
final = os.path.join(HERE, "quizforge-demo.mp4")
run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
     "-i", listfile, "-c", "copy", final])
print(f"ASSEMBLED {final} — expected ≈{total:.1f}s, actual {probe(final):.1f}s")
