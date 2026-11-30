# Sources & licences

Third-party media is **not committed**; `bash scripts/fetch-assets.sh` downloads it.

| Asset | Source | Licence | Used for |
|---|---|---|---|
| "Driving Ambition" (Arulo) | mixkit.co/free-stock-music | Mixkit Stock Music Free License (site states no attribution required; full terms not independently verified) | placeholder track |
| Boxing-gym clips 40253, 40255, 40256, 40264, 40265, 40270, 40276, 40948, 40957, 40961, 40962, 40964, 40967, 40968, 40969, 45874 | mixkit.co/free-stock-video | Mixkit Stock Video Free License (same caveat) | footage, graded B/W + 1-bit dither |
| Pretendard | github.com/orioncactus/pretendard | SIL OFL 1.1 (`public/fonts/OFL-Pretendard.txt`) | Korean/Latin display |
| Nanum Myeongjo | google/fonts | SIL OFL 1.1 | breath scenes |
| Archivo, Instrument Serif, JetBrains Mono | google/fonts | SIL OFL 1.1 | meta layer, glosses |
| Film grain, paper plate | generated with ffmpeg | n/a | texture |

Status: the lyrics in `public/songs/driving-ambition/words.json` are beat-timed **placeholders** written for design review, not real song lyrics.

## Song 02 lyric edit (src/song02)

| Asset | Source | Licence | Used for |
|---|---|---|---|
| Oswald | google/fonts | SIL OFL 1.1 (`public/fonts/OFL-Oswald.txt`) | Russian caps layer, chant stamps |
| Noto Serif Display Italic | Noto Project, via the lyric-fieldbook bundle | SIL OFL 1.1 (`public/fonts/Noto-NOTICES.txt`) | Russian line in the plea section |
| grain.png | generated for the lyric-fieldbook bundle | free to use per the bundle | film grain overlay |
| Song audio (24 s clip) and lyrics/translation | supplied by the project owner | not redistributed: `public/songs/song-02/audio.*` is git-ignored | soundtrack |

Pretendard, Nanum Myeongjo and JetBrains Mono are listed above. Only Cyrillic-capable fonts are used for Russian text
(Archivo, Anton and Instrument Serif have no Cyrillic glyphs).
