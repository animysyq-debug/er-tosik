# ZHUMBAQ — келесі видео (жаңа видео осы репода жасалады)

Тұрақты (әр видеоға қайта қолданылады):
- `input/style_text.txt`, `input/style_photos.pdf` — арна стилі (3 режим).
- `input/thumb_refs/` — превью форматы мен құбыжықтардың үрей деңгейі.
- `razgon-2d-studio/` — ZHUMBAQ стильдері бар студия (`engine/styles.js`, `audio/zh_mix.py`, `tools/deliver.sh`);
  `projects/er-tostik/` — дайын сахналар үлгісі (силуэттер, юрта, петроглиф, гравюра).
- `skill/` — Razgon 2D пайплайн нұсқаулары.
- `sfx_library/` — Pixabay қорқынышты SFX (Pixabay Content License), `manifest.json` + `pick.json`.

Жаңа видео: `input/<slug>/` ішіне озвучка + сценарий салынады, жоба `razgon-2d-studio/projects/<slug>/`.
Нәтиже: `out/<slug>_partNN.mp4` (< 95 МБ), превьюлер `out/thumbs/`.
Үйренгендер (Ер Төстік): бір профиль-басты қайталама; қара бос кадр болмасын;
құбыжықтар thumb_refs-тегідей егжей-тегжейлі және жиіркенішті болсын; минутына 30+ кадр, 1–2 мин хук.

Ескі видео: `archive/er-tostik/` (озвучка, сценарий, шот-лист, превьюлер). Дайын MP4 — пайдаланушының Загрузки папкасында.
