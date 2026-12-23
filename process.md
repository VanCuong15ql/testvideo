# Process — what-if-animation

## Trạng thái hiện tại: story001 p1 — ĐÃ LÀM LẠI toàn bộ shots theo shortdesign, CI đang render

- **Quy trình mới (skill đã sửa)**: trước khi code shots phải viết `script/<slug>/shortdesign/
  shortdesignP{n}S{k}.txt` — thiết kế đạo diễn từng cảnh (hành động, biểu cảm, keyframe theo mốc
  thời gian, bối cảnh, camera, SFX). Code shots bám sát file đó.
- `script/story001/shortdesign/`: **31 file** shortdesignP1S1..P1S31 (page 1, đã commit).
- `studio/src/episodes/story001/shots/p1c1,p1c2,p1c3.tsx`: **viết lại hoàn toàn** theo shortdesign
  (commit `0dcffe4` đã push main → workflow render story001 âmless). tsc sạch, camaudit=0.
- Giữ nguyên: `shots/common.tsx` (EVELYN/Baby/PinkyGrip/PocketWatch/Bubble), sets hospital/parlor/
  gardenwell, `episode.json.sound` (SFX offsets khớp beat trong design), plan/timeline.
- Cải tiến so với bản cũ: camera đổi liên tục mọi shot, biểu cảm theo cue, bóng len bay liền mạch
  qua các cut (arc helpers cross-shot), inset "băng cũ" sepia, cửa sổ mở toang + silhouette Barnaby,
  cú giật giếng S24 đồng bộ knock_soft/rope_yank.

## Bước tiếp theo

1. Đợi CI render xong → `cd studio && python ../scripts/ci_wait.py story001` → tải artifact.
2. Mux: ffmpeg amix voice/sfx/music vào `out/story001/ci/video/story001-final.mp4`.
3. Cho user xem → duyệt → làm tiếp page 2–6 (lặp: voice → Whisper SRT → plan_srt → **shortdesign**
   → shots → sound). Nhớ viết shortdesign cho từng cảnh trước khi code.

---

## Lưu trữ: PREVIEW page 1 cũ (shots trước khi làm lại)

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

---

# Process — cartoon-3d-short cho story001 page1 (đang dở, cần tiếp tục)

## Mục tiêu
Render page1 story001 (132.5s, 31 shots) theo style **cartoon-3d-short** (2D sprite trong thế giới
3D, three.js + Remotion, post: ink→DOF→bloom→tone→grade) — comp **`Story0013D`**, KHÔNG phải bản
SVG preview ở trên.

## Đã xong (trong working tree, CHƯA commit)
- `studio/src/cartoon3d/story001/`: `story.ts` (31 shots, frame khớp plan.json, tổng 3976f),
  `sets.ts` (hospital/living/garden procedural), `cast.ts` (Evelyn/Mom/Kid — Kid scale 0.3→0.6
  theo tuổi), `world.ts`, `Story001.tsx`.
- `studio/src/episodes/story001-3d/`: `index.tsx` (episode shim: id `Story0013D`, Main=Story0013D,
  Board=slate text), `episode.json` (id `Story0013D`), `timeline.json` (total 3976, 31 shots).
- `episodes/index.ts` đã thêm `story001_3d`; `Root.tsx` đã BỎ comp lẻ Story0013D (episode lo rồi).
- `tsc --noEmit` pass; stills local ở `studio/out/stills/s1-*.png` (7 frames, đủ 3 set).

## Colab — kết quả thử nghiệm
- MCP `colab-api` đã fix: lỗi "client_secret is missing" khi refresh → chạy
  `"C:\Users\VanCuong\AppData\Local\Programs\Devin\resources\app\extensions\windsurf\devin\bin\devin.exe" mcp login colab-api`
  (mở browser approve). Token ở `%APPDATA%\devin\mcp\oauth\`.
- **Đã chứng minh T4 dùng được cho WebGL**: full `google-chrome` (deb 159) + `xvfb` + cờ
  `--use-gl=angle --use-angle=vulkan --enable-features=Vulkan` → renderer = "ANGLE (NVIDIA,
  Vulkan 1.4.312 (NVIDIA Tesla T4))". `chrome-headless-shell` của Remotion thì KHÔNG được
  (thiếu VK_EXT_headless_surface, build chỉ cho phép gl=egl-angle).
- Trên runtime mới nhất `runtimes/r-7deb6c2f-...` đã có: Xvfb, google-chrome, ICD jsons
  (`/usr/share/vulkan/icd.d/nvidia_icd.json` → `/usr/lib64-nvidia/libGLX_nvidia.so.0`,
  `/usr/share/glvnd/egl_vendor.d/10_nvidia.json` → libEGL_nvidia). Đã upload `studio.zip`
  (root repo: `out_colab_studio.zip`, rebuild bằng python zipfile gồm src/+package*.json+
  tsconfig+remotion.config.ts) lên `/content/studio.zip` — **chưa unzip/npm ci**.

## Việc tiếp theo (đúng thứ tự)
1. Trên runtime `r-7deb6c2f` (session `s-29e0ec86-...`, nếu chết thì tạo lại + lặp setup):
   unzip studio.zip → /content/studio; `npm ci`; `cd node_modules/esbuild && node install.js`
   (allowScripts chặn postinstall); KHÔNG cần `remotion browser ensure` (dùng system chrome).
2. Khởi động Xvfb: `Xvfb :99 &` rồi `export DISPLAY=:99` trong lệnh render.
3. Test still trước:
   `cd /content/studio && DISPLAY=:99 npx remotion still src/index.ts Story0013D out/t.png --frame=1200 --timeout=300000 --gl=vulkan --browser-executable=/usr/bin/google-chrome --chrome-mode=chrome-for-testing`
   (nếu flag gl=vulkan của Remotion không khớp cờ tay đã test, sửa remotion.config.ts thêm
   `Config.setChromiumOpenGlRenderer('vulkan')` hoặc chromiumOptions — xem
   node_modules/@remotion/renderer/dist/open-browser.js getOpenGlRenderer).
4. Nếu still nhanh (<30s) → render full nền:
   `DISPLAY=:99 npx remotion render src/index.ts Story0013D out/story001-p1.mp4 --codec=h264 --crf=18 --concurrency=2 --gl=vulkan --browser-executable=/usr/bin/google-chrome --chrome-mode=chrome-for-testing`
   Poll `/content/studio/render.log`; mp4 tải về qua contents API `content/studio/out/story001-p1.mp4`.
5. Mux audio: `ffmpeg -i video.mp4 -i script/story001/audio/page1.wav -c:v copy -c:a aac -shortest out.mp4`.
6. Dọn: `delete_runtime` khi xong.

## Phương án dự phòng nếu Vulkan hack thất bại
- GitHub Actions: workflow `render-what-if.yml` render theo slug → đã có shim `story001-3d`
  (slug=`story001-3d`, chunk_frames nhỏ cho 3D). Cần commit+push (hiện CHƯA commit gì của phần này).
- Lưu ý: workflow strip `timeline.json audio` — timeline shim không có audio nên OK.

## Bẫy đã gặp (bổ sung vào references/traps.md khi xong)
- colab-api OAuth: refresh fail "client_secret is missing" → fix bằng `devin.exe mcp login`.
- Runtime Colab bị reclaim giữa chừng (mất hết file) — upload lại mỗi lần, đừng để lâu.
- Remotion `--gl=vulkan` flags ≠ cờ test tay; `--use-vulkan=native` có thể cần thêm
  `--enable-features=Vulkan` — kiểm chứng bằng still trước khi render full.
- npm ci trên Colab chặn esbuild postinstall → `node install.js` thủ công.
- cdptest.js: value nằm ở `r.result.value` (không phải r.result.result.value).

## KẾT QUẢ: THÀNH CÔNG — video đã render xong trên Colab T4 qua Vulkan

- Full `google-chrome` 159 + Xvfb `:110` + `--gl=vulkan --browser-executable=/usr/bin/google-chrome
  --chrome-mode=chrome-for-testing` → WebGL chạy trên **T4 thật** (ANGLE Vulkan 1.4.312).
- Tốc độ: ~1.1 s/frame (concurrency=2, 2 vCPU) → 3976 frame ≈ **45 phút** (trước: ~4 phút/frame SwiftShader).
- Lệnh render đã dùng (cwd `/content/studio`):
  `DISPLAY=:110 npx remotion render src/index.ts Story0013D out/story001-p1.mp4 --codec=h264 --crf=16 --concurrency=2 --gl=vulkan --browser-executable=/usr/bin/google-chrome --chrome-mode=chrome-for-testing --timeout=300000`
  (chạy nền qua Popen + nohup-style, log `/content/studio/render.log`; KHÔNG `remotion browser ensure` là bắt buộc —
  chrome-headless-shell vẫn được tải nhưng không dùng.)
- Download mp4: contents API `GET /api/contents/content/studio/out/story001-p1.mp4?type=file&content=1`
  + header `X-Colab-Runtime-Proxy-Token` → JSON base64 → decode (34.6MB, ~7s).
- **Sản phẩm**: `studio/out/story001/story001-p1-3d.mp4` (video-only) và
  `story001-p1-3d-final.mp4` (đã mux `script/story001/audio/page1.wav` → AAC, 132.53s, 1920x1080@30).
- Runtime `r-7deb6c2f` đã DELETE. Lần sau: tạo runtime mới → cài Chrome 159 deb + ICD jsons + Xvfb
  (như process.md phần trên) → upload `out_colab_studio.zip` MỚI (zip cũ thiếu public/ → 404 .glb
  thermos3d; story001 không dùng nhưng lần sau nên thêm `public/` nếu cần) → npm ci → esbuild install.js
  → render.
- MCP `colab-api` hay rớt kết nối (OAuth refresh "client_secret is missing") → fix:
  `devin.exe mcp login colab-api`. `delete_runtime` dùng arg `name` (không phải `runtime`).
- `execute_code` bắt buộc `session` (format `runtimes/{id}/sessions/{id}`) hoặc `runtime`; có
  `executionId` UUID để reattach khi timeout 600s.
