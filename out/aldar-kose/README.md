# АЛДАР КӨСЕ — ҮРЕЙ

Full film 628.44 s (1920×1080, 30 fps, −14 LUFS), split into 13 parts under 95 MB.

Join (no re-encode):

```bash
printf "file '%s'\n" aldar_kose_part*.mp4 > list.txt
ffmpeg -f concat -safe 0 -i list.txt -c copy aldar_kose_full.mp4
```

Also here: `contact_sheet.jpg` (1 frame / 10 s), `thumb_*.jpg` (1280×720), `short_*.mp4` (1080×1920).

Loudness (ffmpeg ebur128):

```
Summary:

  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS

  Loudness range:
    LRA:         5.2 LU
    Threshold: -34.1 LUFS
    LRA low:   -17.1 LUFS
    LRA high:  -11.9 LUFS

  True peak:
    Peak:       -1.6 dBFS
```
