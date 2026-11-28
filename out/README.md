# ЕР ТӨСТІК — финалдық видео (ZHUMBAQ)

**Параметрлер:** 1920×1080, 24 fps, H.264 + AAC, 9:14,75 (554,75 с — дауыспен бірдей).
**Дыбыс:** −14,6 LUFS (integrated), true peak −1,9 dBTP, ffmpeg ebur128-пен тексерілді.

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
- **SFX:** `sfx/` папкасы репоға келмеді, сондықтан синтезделген дыбыстар қолданылды: жел, от, үңгір, дрондар, жүрек соғуы, соққы, стингер, тыныс және т.б. Нақты жазбасыз қалғандар: ит, жылқы, қой, қасқыр, бүркіт, бала, тұяқ, табақ шыжылы. Толық тізім `story/sfx_cues.json` ішінде.
  Дыбыстар `sfx/` + `sfx/manifest.json` болып келсе, қайта микс жасау: `python razgon-2d-studio/audio/zh_mix.py --project razgon-2d-studio/projects/er-tostik --sfxdir sfx`, сосын `razgon-2d-studio/tools/deliver.sh`.
- **Мәтін:** Whisper (medium, kk) + сценариймен әріп деңгейінде туралау — сөздердің 95%-ы сәйкес келді. Сценарийдің сөздері өзгертілмеді.
- Соңғы кадрда «ҮРЕЙ» — дауыстағы сөзге сай (сіздің шешіміңіз).
