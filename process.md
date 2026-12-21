# Process — what-if-animation

## Trạng thái hiện tại: story001 — PREVIEW page 1 đã push, CI đang render video

- `script/story001/`: 6 phần — `script/script01..06.txt` (bản gốc, Ch5 tách ở 5.2/5.3) +
  `page/page1..6.txt` (lồng tiếng, khớp 1:1) + `speakers.json` (47 quotes, female=["evelyn"]).
- Đã chạy thử pipeline với **chỉ page 1**: voice_story (page1.wav 132.6s) → user làm `page1.srt`
  → `plan_srt.py story001` (timeline chỉ gồm P1S1–P1S31) → shots → sound → push.
- **Sets mới** trong `studio/src/engine/sets/`: `hospital.tsx` (export `HOSP_WINDOW`, `hospBedSit`,
  `HOSPITAL`, `cribSide`, `cribTop`, `CLOCK`), `parlor.tsx` (`PARLOR_WINDOW`, `PARLOR`, `standAt`,
  `rugAt`, `YarnBall`, `RUG`), `gardenwell.tsx` (`GARDEN`, `GardenWell`, prop `bucketY`/`bucketRot`).
  Đã đổi tên export tránh trùng `WINDOW`/`bedSit` của sets/bedroom.
- **Shots**: `episodes/story001/shots/{common,p1c1,p1c2,p1c3}.tsx` + `shots.tsx` + `index.tsx`;
  `common.tsx` có `EVELYN` Look (grey bob, sage cardigan), `Baby`, `PinkyGrip`, `PocketWatch`,
  `idle`, `scr`, `Bubble` (Say screen-space). LEON = LOOKS.pip.
- **Âm thanh**: `episode.json.sound` — 23 clips (14 mới trong `library/sfx/`), nhạc `music_story`
  loop từ P1S1, levels sfx_lu=-11 / music_lu=-15.5. mixcheck còn 7 flag cố ý (title_boom,
  baby_cry, camcorder_beep, yarn_pop, 1 music) — chấp nhận.
- **Verify đã chạy**: `npx tsc --noEmit` sạch, `camaudit.py story001` = 0 flagged.
- **Commit `5b989b0` đã push main** → workflow render video story001 (âmless). Chờ render xong
  (`ci_wait.py story001`) rồi mux âm thanh local theo công thức trong SKILL.md.
- **Lưu ý**: working tree còn nhiều thay đổi KHÔNG liên quan của user (xóa script cũ, mirror-mother
  p1c4/p1c5, .agents/, dump txt) — chưa commit, để nguyên.

## Bước tiếp theo

1. Đợi CI render xong → `cd studio && python ../scripts/ci_wait.py story001` → tải artifact.
2. Mux: ffmpeg amix voice/sfx/music vào `out/story001/ci/video/story001-final.mp4` (voiceVol/
   sfxVol/musicVol trong timeline.json).
3. Cho user xem preview page 1 → duyệt → mới làm tiếp page 2–6 (lặp lại: voice → user SRT →
   plan_srt → shots → sound) rồi render full.
