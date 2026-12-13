# ӘПКЕМ ЕМЕС — ҮРЕЙ

Full film 578.71 s (1920×1080, 24 fps, −14 LUFS), split into 7 parts under 95 MB.

Join (no re-encode):

```bash
printf "file '%s'\n" apkem_emes_part*.mp4 > list.txt
ffmpeg -f concat -safe 0 -i list.txt -c copy apkem_emes_full.mp4
```

Also here: `contact_sheet.jpg` (1 frame / 10 s), `thumb_*.jpg` (1280×720), `short_*.mp4` (1080×1920).

Loudness (ffmpeg ebur128):

```
Summary:

  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.5 LUFS

  Loudness range:
    LRA:         5.0 LU
    Threshold: -34.5 LUFS
    LRA low:   -17.5 LUFS
    LRA high:  -12.5 LUFS

  True peak:
    Peak:       -1.7 dBFS
```
