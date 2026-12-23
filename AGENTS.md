# AGENTS.md

Studio hoạt hình What If. Kịch bản truyện người dùng đưa → phụ đề SRT word-level do agent tự tạo bằng Whisper trên Colab GPU (MCP `colab-api`) → một tập hoạt hình hoàn chỉnh
(Remotion + SVG, giọng Gemini TTS, hiệu ứng âm thanh ElevenLabs). **Đọc `.devin/skills/what-if-animation/SKILL.md` trước. File này là bản đồ và bảng lệnh nhanh; `references/` chứa chi tiết từng bước.

## Bố cục

- Skill — `.devin/skills/what-if-animation/SKILL.md` (quy trình: chia trang kịch bản → lồng tiếng → phụ đề Whisper
  trên Colab → plan_srt → shots → storyboard trên CI (nhiều luồng, lặp đến khi duyệt) → âm thanh → render trên CI;
  bắt buộc phải có lượt storyboard trước video cuối) và luồng render trên GitHub Actions. Làm theo đúng thứ tự.
- `references/` — look.md, kit.md, sound.md, voice.md, traps.md (bước nào gọi thì đọc file đó).
- `scripts/` — các script của quy trình (Python 3.9+, numpy+Pillow; **Whisper chỉ chạy trên Colab, không ở máy** —
  thời gian lấy từ SRT word-level do `whisper_colab.py` tải về): `voice_story.py` (truyện nhiều trang),
  `plan_srt.py` (lập kế hoạch từ SRT — trình lập kế hoạch duy nhất; tự gộp cue từng-từ thành cụm câu, giữ
  timestamp từng từ trong `cues[].words`), `whisper_colab.py` (prep/push/fetch audio ↔ Colab runtime qua
  Jupyter contents API), `voice.py`, `plan_story.py`+`plan.py` (luồng truyện ngắn cũ), `sfx.py`, `mixcheck.py`,
  `camaudit.py`+`bordercheck.py` (kiểm tra camera/lề đen), `ci_fetch.py` (tải artifact),
  `BipBipBip.py` (tiếng chuông khi xong việc — `ci_wait.py` gọi nó khi bản render về),
  `master.py`, `wi.py` (hàm dùng chung). Chạy các script phụ thuộc studio **từ thư mục `studio/`**.
- `studio/` — dự án Remotion (Node 18+): `src/engine/` (rig, kit, sets, ui), `src/episodes/<slug>/`
  (episode.json, plan.json, shots.tsx, index.tsx, shots/*.tsx, timeline.json), `public/<slug>/` (âm thanh
  được tạo ra, bị gitignore), `out/<slug>/` (bản render, costs.json, report.json), `library/sfx/` (bộ đệm SFX,
  được commit).
- `script/<slug>/` — `script/scriptNN.txt` (kịch bản gốc chia theo chương, giữ nguyên văn), `page/pageN.txt`
  (các trang lồng tiếng), `audio/pageN.wav` (bản ghi âm Gemini TTS gốc — canonical, copy từ
  `studio/public/<slug>/voice_pN.wav`), `caption/pageN.srt` (phụ đề word-level từ Whisper Colab)
  + `speakers.json` (định dạng truyện dài) + `shortdesign/shortdesignP{n}S{k}.txt` (thiết kế đạo diễn
  từng cảnh — viết TRƯỚC khi code shots, code bám sát; `script.txt` ở thư mục gốc là văn bản gốc).
- `.github/workflows/render-what-if.yml` — render trên CI, chỉ làm video.

## Lệnh

```bash
cd studio
npx tsc --noEmit                                  # kiểm tra kiểu (luôn chạy sau khi sửa shots)
python ../scripts/camaudit.py <slug>             # kiểm tra biên camT so với vùng set vẽ (chạy trước khi push)
python ../scripts/sfx.py <slug> --dry             # liệt kê clip, xem cái nào đã có sẵn (không tốn API)
python ../scripts/master.py <slug>                # cũ: render tại máy + loudnorm — KHÔNG dùng cho sản phẩm giao (render đi CI)
python ../scripts/master.py <slug> --skip-render  # loudnorm/sao chép file <slug>-raw.mp4 đã render sẵn
python ../scripts/ci_fetch.py <slug>              # tải artifact video mới nhất trên CI (aria2 x16, dự phòng curl)
python ../scripts/ci_wait.py <slug>               # chờ đến khi bản render của HEAD xong, rồi tự tải về
```

## Quy ước

- Mỗi tập nằm ở `studio/src/episodes/<slug>/`, đăng ký trong `src/episodes/index.ts`; âm thanh ở
  `studio/public/<slug>/`, kết quả ở `studio/out/<slug>/`.
- Thành phần shot là hàm thuần của đồng hồ shot `t` (frame); camera qua `camT(cx, cy, zoom)` ánh xạ
  tọa độ thế giới → màn hình 1920×1080. Thứ gì không được theo camera (bong bóng thoại, viền đen,
  giao diện toàn khung) vẽ thành phần tử anh em **sau** nhóm `camT` — xem `Say` trong
  `src/episodes/drawings/shots/common.tsx`.
- Bộ xương nhân vật (`src/engine/rig.tsx`) dùng chung cho mọi tập — thay đổi API ảnh hưởng tất cả;
  xem lại bảng nhân vật (`npx remotion still src/index.ts Cast out/cast.png`) sau khi đổi ngoại hình.
- Tập truyện dài chia kịch bản thành `script/<slug>/page/pageN.txt`, lồng tiếng từng trang bằng
  `voice_story.py`, rồi **tự tạo phụ đề** — đây là luồng truyện duy nhất (`plan_story.py`+`plan.py` là luồng cũ).
  Phụ đề do agent tạo bằng Whisper trên Colab GPU qua MCP `colab-api` (xem SKILL.md → "Phụ đề qua Colab Whisper"):
  `whisper_colab.py <slug> prep` → runtime T4 → `push` (opus + page text) → `execute_code` transcribe
  (`faster-whisper`, `word_timestamps=True`, `initial_prompt`=text trang) → `fetch` về
  `script/<slug>/caption/pageN.srt` (một cue mỗi từ; audio gốc ở `script/<slug>/audio/pageN.wav`). Sau đó lập kế hoạch bằng
  `python scripts/plan_srt.py <slug> --srt-dir script/<slug>/caption` — script tự gộp cue từng-từ thành cụm câu
  và giữ timestamp từng từ trong `plan.json → cues[].words`; không sửa timestamp, chỉ sửa text SRT nếu Whisper
  nghe sai từ; các bẫy của lần chạy thermos ở `references/traps.md` → "Captioned-story run".
  Khi dựng cảnh (`P{n}S{k}` → `script0n.txt`) và viết `sound`, luôn tham khảo `script/<slug>/script/scriptNN.txt`
  tương ứng — trong đó có gợi ý `[setting]`/`[VISUAL]`/`[SFX]/[BGM]` của người dùng.
- **Bắt buộc có lượt storyboard trên CI.** Sau khi viết shots, kích hoạt render storyboard trên GitHub Actions
  với `render_type=storyboard` (ảnh tĩnh nhiều luồng, không bao giờ làm ở máy). Tải về bằng
  `python scripts/ci_fetch.py <slug>` và xem ảnh trong `studio/out/<slug>/ci/storyboard/`. Lặp lại:
  sửa shots → commit/push → render storyboard → tải về → xem cho đến khi đạt chất lượng. Rồi dừng lại và cho
  người dùng xem storyboard. Chờ họ duyệt: nếu OK thì chuyển sang âm thanh; nếu họ yêu cầu sửa thì làm theo
  phản hồi và lặp lại vòng storyboard.
- **Đổi góc máy liên tục.** Đừng để góc máy đứng yên quá lâu. Thay đổi camera liên tục cho video hấp dẫn —
  đổi góc, mức zoom hoặc phối cảnh vài giây một lần. Ưu tiên chuyển động camera có lý do (zoom/pan tới chủ thể),
  nhưng tránh shot đứng yên (trên 5 giây).
- Bong bóng thoại cho lời nói trong ngoặc kép: kiểu truyện tranh, canh theo khoảng chữ, đuôi chỉ vào người nói — mẫu ở
  `references/look.md` → On-screen text. Mọi viền/hộp/đám mây quanh chữ phải tự vừa chữ qua `wrapWords` +
  `textW` (`src/engine/ui.tsx`) — không bao giờ đặt cứng kích thước hộp cho chữ thay đổi được.
- **Lỗi → thêm vào traps, luôn luôn.** Mỗi lỗi phát hiện và đã sửa — qua tự kiểm tra, kiểm tra chuyển động, hay
  người dùng báo ở bất kỳ vòng duyệt nào — được ghi một dòng vào `references/traps.md` (đúng mục, hoặc mục mới
  "<episode> review round N") TRƯỚC KHI việc sửa được tính là xong. Định dạng: triệu chứng → nguyên nhân gốc → cách phòng.
  Bắt buộc, không phải tùy chọn.

## Git & CI

- **Mọi bản render — video VÀ ảnh/ảnh tĩnh — chạy trên GitHub Actions, không bao giờ ở máy.** Push lên `main` hoặc
  `workflow_dispatch` với slug; đừng giao bất cứ thứ gì do `remotion render`/`still` tại máy tạo ra.
  (Kiểm tra nhanh tạm thời như ảnh bảng nhân vật thì làm ở máy được — đó không phải sản phẩm giao.)
  Workflow chỉ làm video/không tiếng — không tốn API. Nó tự tìm slug từ diff của lần push (nếu không có thì lấy tập
  được sửa gần nhất), chia `timeline.json` thành các mảnh ~320 frame (tối đa 20), render song song, ghép
  lại, và đăng artifact `what-if-<slug>-video` + `what-if-<slug>`. Nhóm concurrency hủy các lần chạy cũ.
- Phải commit mới render được: `episode.json`, `shots.tsx`, `index.tsx`, `timeline.json`, `plan.json` trong
  thư mục tập (`words.json` là file cũ — tập truyện không tạo file này). Âm thanh `public/` và `out/` bị
  gitignore; `library/sfx/` THÌ được commit (bộ đệm SFX).
- Tải artifact cần token GitHub dù kho công khai — `scripts/ci_fetch.py` tự tìm token
  (git credential), tìm artifact `what-if-<slug>-video` của lần chạy thành công mới nhất, và tải bằng
  aria2c 16 kết nối (`winget install aria2.aria2`; dự phòng curl). Xong phần âm thanh ở máy sau đó —
  công thức ffmpeg amix ở skill → Rendering on GitHub Actions.
- Push chỉ sửa tài liệu trong `scripts/`, `references/`, `.devin/skills/` vẫn kích hoạt render tập mới nhất; nhớ
  điều đó trước khi push tài liệu giữa lúc đang render.

## Chi phí

- Giọng nói: Gemini TTS bậc miễn phí (~15 request/ngày, mỗi tập/lô trang một request). Chỉ dùng tên biến môi trường:
  `GEMINI_API_KEY`, `_2`, `_3`.
- SFX: tốn tín dụng ElevenLabs, ghi vào `out/<slug>/costs.json`; dùng lại nguyên vẹn clip trong `library/sfx/` để tốn $0.
  Tên khóa: `ELEVENLABS_API_KEY`, `_2`. Không bao giờ in ra hay ghi cứng khóa.
