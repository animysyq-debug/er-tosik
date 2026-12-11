import os, sys
from faster_whisper import WhisperModel

def fmt_srt(t):
    h, r = divmod(t, 3600)
    m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int((s % 1) * 1000):03d}"

video_path = os.path.abspath(sys.argv[1])
out_dir = os.path.dirname(video_path)
txt_path = os.path.join(out_dir, "timeline.txt")
srt_path = os.path.join(out_dir, "subtitles.srt")

# Модель small + 4 потока под Ryzen 5 3500U — не забивает 4 ГБ ОЗУ
model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4)
segments, _ = model.transcribe(video_path, language="kk", word_timestamps=True)

with open(txt_path, "w", encoding="utf-8") as ft, open(srt_path, "w", encoding="utf-8") as fs:
    for i, seg in enumerate(segments, 1):
        line = f"[{seg.start:.1f}s - {seg.end:.1f}s] {seg.text.strip()}"
        print(line, flush=True)  # Сразу печатает каждую фразу на экран!
        words = " ".join([f"{w.word.strip()}[{w.start:.1f}]" for w in seg.words])
        ft.write(f"[{seg.start:.1f}s - {seg.end:.1f}s] {words}\n")
        fs.write(f"{i}\n{fmt_srt(seg.start)} --> {fmt_srt(seg.end)}\n{seg.text.strip()}\n\n")

print(f"\nГОТОВО! Файлы здесь:\n{txt_path}\n{srt_path}")
