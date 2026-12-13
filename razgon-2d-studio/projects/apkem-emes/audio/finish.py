#!/usr/bin/env python3
"""Final assembly: mux, loudness check, parts <95 MB, contact sheet, thumbnails, 9:16 shorts."""
import json, os, sys, subprocess as sp, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cut import newt   # times below are in the uncut timeline
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.abspath(os.path.join(P, '../../..'))
OUT = os.path.join(ROOT, 'out/apkem-emes'); os.makedirs(OUT, exist_ok=True)
B = os.path.join(P, 'build'); FULL = os.path.join(B, 'apkem_emes_full.mp4')
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def run(*a): print(' '.join(a)[:160]); return sp.run(a, check=True, capture_output=True, text=True)

# 1. mux
run('ffmpeg', '-y', '-i', f'{B}/video_cut.mp4', '-i', f'{B}/mix_cut.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
    '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', FULL)
dur = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', FULL).stdout)
lo = sp.run(['ffmpeg', '-i', FULL, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
summ = lo[lo.rfind('Summary:'):]
print('duration', dur); print(summ)

# 2. parts < 95 MB
pk = run('ffprobe', '-v', 'error', '-show_entries', 'packet=pts_time,size,flags', '-of', 'csv=p=0', FULL).stdout.split('\n')
cuts, acc, LIM = [], 0, 86 * 2**20  # cut at video keyframes so every part stays under 95 MB
for ln in pk:
    f = ln.split(',')
    if len(f) < 3 or f[0] in ('', 'N/A'): continue
    t, sz, fl = float(f[0]), int(f[1]), f[2]
    if 'K' in fl and acc > LIM * 0.8 and t > (cuts[-1] if cuts else 0) + 5: cuts.append(t); acc = 0
    acc += sz
for f in glob.glob(f'{OUT}/apkem_emes_part*.mp4'): os.remove(f)
run('ffmpeg', '-y', '-i', FULL, '-c', 'copy', '-map', '0', '-f', 'segment', '-segment_times', ','.join(f'{c:.3f}' for c in cuts),
    '-reset_timestamps', '1', f'{OUT}/apkem_emes_part%02d.mp4')
parts = sorted(glob.glob(f'{OUT}/apkem_emes_part*.mp4'))
assert all(os.path.getsize(f) < 95 * 2**20 for f in parts), 'part too big'
with open(f'{OUT}/README.md', 'w') as fh:
    fh.write(f"# ӘПКЕМ ЕМЕС — ҮРЕЙ\n\nFull film {dur:.2f} s (spoken stage directions cut out) (1920×1080, 24 fps, −14 LUFS), split into {len(parts)} parts under 95 MB.\n\n"
             "Join (no re-encode):\n\n```bash\n" + "printf \"file '%s'\\n\" apkem_emes_part*.mp4 > list.txt\n"
             "ffmpeg -f concat -safe 0 -i list.txt -c copy apkem_emes_full.mp4\n```\n\n"
             "Also here: `contact_sheet.jpg` (1 frame / 10 s), `thumb_*.jpg` (1280×720), `short_*.mp4` (1080×1920).\n\n"
             f"Loudness (ffmpeg ebur128):\n\n```\n{summ.strip()}\n```\n")

# 3. contact sheet 1 frame / 10 s
cols = 8; rows = int(dur // 10 / cols) + 1
run('ffmpeg', '-y', '-i', FULL, '-vf', f'fps=1/10,scale=320:-1,tile={cols}x{rows}', '-frames:v', '1', '-q:v', '3', f'{OUT}/contact_sheet.jpg')

# 4. thumbnails
def frame(t, path): run('ffmpeg', '-y', '-ss', str(t), '-i', FULL, '-frames:v', '1', path); return Image.open(path).convert('RGB')
TH = [(39.5, 'ӘПКЕМ', 'ЕМЕС'), (432.9, 'ЕСІКТІ', 'АШПА'), (314.5, 'СЕН', 'КІМСІҢ?'),
      (269.5, 'БҰРҚАСЫНДАҒЫ', 'ДАУЫС'), (561.6, 'КЕСЕ', 'БОС ЕКЕН')]
for i, (t, l1, l2) in enumerate(TH, 1):
    src = frame(newt(t), f'{B}/th{i}.png').resize((1280, 720)); im = Image.new('RGB', (1280, 720)); im.paste(src.resize((1280, 720)), (300 if i > 1 else 0, 0))
    im = ImageEnhance.Contrast(im).enhance(1.35); im = ImageEnhance.Brightness(im).enhance(1.15)
    # backlight glow behind the subject + left dark gradient for text
    glow = Image.new('L', (1280, 720), 0); ImageDraw.Draw(glow).ellipse((700, 40, 1260, 700), fill=150)
    im = Image.composite(Image.new('RGB', im.size, (255, 120, 60)), im, glow.filter(ImageFilter.GaussianBlur(120)).point(lambda v: v // 3))
    grad = Image.linear_gradient('L').rotate(90).resize((1280, 720)).point(lambda v: int(v * 0.85))
    im = Image.composite(Image.new('RGB', im.size, 0), im, grad)
    d = ImageDraw.Draw(im)
    for k, (txt, col, y) in enumerate([(l1, (255, 255, 255), 150), (l2, (230, 20, 20), 330)]):
        s = 150
        while ImageFont.truetype(BOLD, s).getlength(txt) > 700: s -= 4
        f = ImageFont.truetype(BOLD, s)
        d.text((48, y), txt, font=f, fill=col, stroke_width=8, stroke_fill=(0, 0, 0))
    sf = ImageFont.truetype(BOLD, 44); d.rounded_rectangle((40, 40, 230, 110), 14, fill=(220, 10, 10))
    d.text((64, 50), 'ҮРЕЙ', font=sf, fill='white')
    im.save(f'{OUT}/thumb_{i}.jpg', quality=92)

# 5. two 9:16 shorts with end card
def short(a, b, name, title):
    card = f'{B}/endcard_{name}.mp4'
    run('ffmpeg', '-y', '-f', 'lavfi', '-i', 'color=c=black:s=1080x1920:r=30:d=3', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
        '-vf', f"drawtext=fontfile={BOLD}:text='ҮРЕЙ':fontcolor=red:fontsize=190:x=(w-tw)/2:y=760,"
               f"drawtext=fontfile={BOLD}:text='Толық видео — арнада':fontcolor=white:fontsize=62:x=(w-tw)/2:y=1010,"
               f"drawtext=fontfile={BOLD}:text='Жазыл ▶':fontcolor=white:fontsize=70:x=(w-tw)/2:y=1130",
        '-t', '3', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', card)
    body = f'{B}/short_{name}_body.mp4'
    vf = ("[0:v]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:3,eq=brightness=-0.25[bg];"
          "[b]crop=ih*0.78:ih,scale=1080:-2[fg];[bg][fg]overlay=0:(H-h)/2-80,"
          f"drawtext=fontfile={BOLD}:text='{title}':fontcolor=white:fontsize=84:borderw=6:x=(w-tw)/2:y=300,"
          f"drawtext=fontfile={BOLD}:text='ҮРЕЙ':fontcolor=red:fontsize=64:borderw=4:x=(w-tw)/2:y=1600")
    a, b = newt(a), newt(b); run('ffmpeg', '-y', '-ss', str(a), '-t', str(b - a), '-i', FULL, '-filter_complex', vf, '-c:v', 'libx264', '-crf', '20',
        '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-ar', '48000', '-ac', '2', body)
    run('ffmpeg', '-y', '-i', body, '-i', card, '-filter_complex', '[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]',
        '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '20', '-c:a', 'aac', '-movflags', '+faststart', f'{OUT}/short_{name}.mp4')
short(0, 52.0, 'hook', 'ӘПКЕМ ЕМЕС')
short(396.4, 440.0, 'scare', 'ЕСІКТІ АШПА')
print('done', len(parts), 'parts')
