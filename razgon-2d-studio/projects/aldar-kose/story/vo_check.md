# Voiceover check: АЛДАР КӨСЕ

**Source:** `input/aldar-kose/aldar_kose_FULL.mp3`, 644.14 s.
**Method:**
- Whisper large-v3 (Kazakh, word timestamps), compared word by word with the script (`script_doc.txt`, 102 rows) by fuzzy alignment.
- Pauses: silencedetect and the speech envelope.
- Non-speech events: earshot describe/match.
- Each finding was confirmed by re-transcribing the clip and looking at the spectrogram.

**Result:**
- 835 script words. 751 (90 %) were matched directly with Whisper similarity ≥ 0.6, and 16 were interpolated between neighbours.
- The low-similarity words are Kazakh ASR spelling noise (e.g. «тоқтатпаса» heard as «тоқтатпаса,», «тірі» heard as «түрі»), not reading errors. The larger mismatches were re-transcribed clip by clip to confirm.

## Fixed in the audio (no words changed, dropped or invented)

| # | Problem | Original time | Fix |
|---|---|---|---|
| 1 | The narrator read the stage direction **«Ұзақ пауза»** aloud | 83.32–85.05 | Replaced with the recording's own wind bed |
| 2 | Same | 602.22–603.27 | Replaced with the wind bed |
| 3 | Same | 617.50–619.06 | Silenced (inside the final silence) |
| 4 | Same | 627.50–628.95 | Silenced |
| 5 | **«Екеуі де дұрыс.»** (end of row 35) was recorded after row 37 | 211.04–212.22 | Moved to after «Көсе деңіз.» (now 193.85–195.0) |
| 6 | **«Тоқта!»** (row 50) was recorded after row 51's «Тек тоқтады» | 305.56–305.99 | Moved to before «Алдар бұрылмады.» (now 297.95–298.35) |
| 7 | Dead gap left by the moved «Тоқта!» | 303.0–308.5 | Trimmed |
| 8 | 11.5 s of wind only (earshot: "wind blowing" 92 %) | 437.4–446.6 | Trimmed to 2.3 s |
| 9 | Over-long silence before the CTA | 628.75–630.35 | Trimmed, 2.3 s pause kept |
| 10 | 42 hard noise-gate dropouts (digital zeros in the middle of the baked-in wind bed) causing bed holes and clicks | throughout | Filled with level-matched bed (60 ms crossfades), then `adeclick`. Click candidates went from 63 to 49; the remaining ones are plosives. |

**Edited voiceover:**
- `input/voiceover_clean.wav`, 628.441 s.
- Rebuild it with `python3 timeline/vo_edit.py && python3 timeline/vo_clean.py`.
- The time map is in `timeline/vo_edits.json`. Word timings in edited time are in `timeline/words.json`.

## Kept on purpose

These are performance, not errors:

| What | Original time | Evidence |
|---|---|---|
| Sung phrase | 127–134 | earshot "singing vocals", z +3.0 |
| Aldar's humming «-ай ой ай» | 394.5–409.5 | earshot z +3.7 |
| Soft laugh | 184–188 | earshot z +3.3 |
| [ҮЗІЛІС]/[ТЫНЫШТЫҚ] silences | see `story/timing_map.md` | 22 marks tied to the real gaps |

## Needs re-recording (cannot be fixed by editing)

1. **«Пікірге жаз.»** (the end of row 101, the CTA) is **missing** from the recording.
   - At that point (≈ 639–641 s in the original) there is only a non-speech sound; Whisper hallucinated «ҚАЗАХСТАН» there.
   - The video shows the CTA as an on-screen card «ПІКІРГЕ ЖАЗ» instead.
   - Please record this phrase in the same voice and send it; it will slot in at 621.9 s.
2. **Optional:** re-read rows 35–37 and 49–51 in order.
   - The moved clips are spliced cleanly, but the reordering is audible as a slight change of intonation at «Екеуі де дұрыс» and «Тоқта!».

## Script issues

- Row 1: «Көктемде қар **ерідті**» is a typo for «**еріді**». The narrator reads it correctly.
- Row 37 and row 50 were read out of order (fixed above). The script order is correct.

## Level and noise

- Speech level by row: median −14.8 dBFS RMS.
  - No row deviates more than 4 dB, so there are no level jumps (`timeline/row_levels.json`).
- The recording has a baked-in ambience bed:
  - wind/drone at ≈ −20 dBFS below 2.5 kHz, a hiss, and a 58 Hz tone.
  - It is left in, because removing it would make the voice sound processed.
  - The mix sits it under the designed wind.
- Integrated loudness of the raw VO: −16.6 LUFS. The mix targets −14 LUFS / −1.5 dBTP.
