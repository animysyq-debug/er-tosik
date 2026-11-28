# ЕР ТӨСТІК — финалдық видео (ZHUMBAQ)

**Параметрлер:** 1920×1080, 24 fps, H.264 + AAC, 9:14,75 (554,75 с — дауыспен бірдей).
**Дыбыс:** −14,4 LUFS (integrated), true peak −1,7 dBTP, ffmpeg ebur128-пен тексерілді.

## Бөліктерді біріктіру (Windows, ffmpeg)
`out` папкасында:

```bat
(for %f in (er_tostik_part*.mp4) do @echo file '%f') > list.txt
ffmpeg -f concat -safe 0 -i list.txt -c copy er_tostik_FINAL.mp4
```

Linux / macOS:

```bash
for f in er_tostik_part*.mp4; do echo "file '$f'"; done > list.txt && ffmpeg -f concat -safe 0 -i list.txt -c copy er_tostik_FINAL.mp4
```

## Не бар
- `er_tostik_part00…06.mp4` — видео (әрқайсысы < 95 МБ).
- `contact_sheet.jpg` — әр 10 секундтан бір кадр.
- `thumbs/thumb_01…05.jpg` — 1280×720 обложкалар.

## Ескертпелер
- **SFX:** Pixabay-дан келген 49 cue (әрқайсысында 2 нұсқа, лицензия — Pixabay Content License, `sfx/manifest.json`). Құлақпен тыңдалған жоқ: нұсқалар автоматты түрде таңдалды — үнсіздік, ұзақтық, спектр және «әуен бар ма» тексерісі (бір нотаны ұстап, биіктігі өзгеретін тонды дыбыстар). Таңдау мен кесу шекаралары `sfx/pick.json` ішінде. 45 файл микске кірді.
  - Сай нұсқа табылмағандар → кит ішіндегі синтезбен толтырылды: **wind_storm** (екі нұсқада да әуен тәрізді ысқырық бар).
  - `kobyz_drone` пен `sub_drone` әдейі синтезделген (әуенсіз бір нота), Pixabay файлдары қолданылмады.
- **Мәтін:** Whisper (medium, kk) + сценариймен әріп деңгейінде туралау — сөздердің 95%-ы сәйкес келді. Сценарийдің сөздері өзгертілмеді.
- Соңғы кадрда «ҮРЕЙ» — дауыстағы сөзге сай (сіздің шешіміңіз).
