---
name: what-if-animation
description: Kỹ năng này giúp người dùng tạo một tập phim hoạt hình "What If" theo phong cách stick-figure buổi hoàng hôn của các kênh What If. Người dùng cung cấp kịch bản câu chuyện; quy trình lồng tiếng cho các trang với Gemini TTS (hai diễn viên, cảm xúc từng dòng), tự tạo phụ đề SRT word-level bằng Whisper trên Colab GPU qua MCP, lên kế hoạch các cảnh từ thời gian đó, vẽ từng khung hình bằng code (Remotion và SVG, dàn diễn viên gốc trên một rig, phòng trong góc nhìn), nhân vật nhép miệng theo lời thoại (không dùng bong bóng hội thoại), tạo và đồng bộ hóa âm thanh (ElevenLabs SFX), và render trên GitHub Actions. Sử dụng khi ai đó yêu cầu một tập What If, hoạt hình hoặc phim hoạt hình, "make a what if video", câu chuyện stick-figure, hoặc để chạy kỹ năng What If. nếu user gọi kĩ năng kèm script mà không nói gì thêm thì mặc định không tạo storyboard, viết các short xong thì gửi lên render ở ci github action. Nếu người dùng có kèm theo lệnh "tạo  story board" thì lúc đó mới vần tạo story board.
---

# What If animation

Một kịch bản câu chuyện vào, một tập phim hoạt hình hoàn chỉnh ra. **Kịch bản là của người dùng** — quy trình lồng tiếng cho kịch bản, tự tạo phụ đề SRT word-level bằng Whisper trên Colab GPU (MCP `colab-api`), rồi xây dựng tập phim từ thời gian đó. Mỗi khung hình là SVG được vẽ bằng code (Remotion); giọng nói là Gemini TTS (một yêu cầu mỗi trang, hai diễn viên, cảm xúc từng dòng), nhân vật nhép miệng theo lời thoại (không dùng bong bóng hội thoại), và hiệu ứng âm thanh là ElevenLabs. Hai tập câu chuyện đã sẵn sàng để render trong `studio/src/episodes/`: `thermos` và `crush` — đọc cái gần chủ đề nhất trước khi viết cái mới.

Trước khi làm việc đọc process.md ở thư mực gốc của dự án.

**Thư mục gốc dự án** là thư mục chứa `references/`, `scripts/`, `studio/` và `script/` (ba cấp lên từ file này). Tất cả đường dẫn dưới đây là tương đối với nó. Studio đã được cài đặt tại `studio/` — **không** sao chép lại và không tạo `what-if-studio/`; mỗi tập sống trong `studio/src/episodes/<slug>/`.

| File | Nội dung |
|---|---|
| `references/look.md` | Phong cách, nhịp độ và từ vựng cảnh được đo lường |
| `references/kit.md` | Các khối xây dựng: engine, dàn diễn viên, bối cảnh, bộ phòng, ánh sáng, UI, phong cách, và cách thêm từng cái |
| `references/sound.md` | Viết sự kiện âm thanh, prompt, mức độ, chi phí |
| `references/voice.md` | Giọng nói Gemini TTS cho câu chuyện: trang, speakers.json, cảm xúc từng dòng, một yêu cầu mỗi trang |
| `references/traps.md` | Mọi thứ đã tốn thời gian trên các tập ví dụ — đọc trước khi sửa chữa |
| `scripts/` | voice_story, plan_srt, whisper_colab, sfx, mixcheck, camaudit, ci_fetch, ci_wait, master |
| `studio/` | Dự án Remotion nơi các tập sống |

## Quy tắc

- **Kịch bản là của người dùng.** Họ cung cấp văn bản câu chuyện; chia thành trang thủ công và không bao giờ viết lại nội dung — thay vào đó hãy gắn cờ các vấn đề về sự thật hoặc tính liên tục. Mọi số trong đó vẫn phải là thực: kiểm tra và nói nếu có gì trông sai.
- **Phụ đề do agent tạo bằng Whisper trên Colab.** Sau khi giọng nói xong, agent tự transcribe các `voice_pN.wav` trên một runtime Colab GPU qua MCP `colab-api` và lấy SRT từng-từ vào `script/<slug>/caption/pageN.srt` — không dừng lại chờ người dùng làm phụ đề (xem "Phụ đề qua Colab Whisper" ở bước 3). Người dùng vẫn có thể đưa SRT tự làm để ghi đè nếu muốn.
- **Chỉ nhân vật gốc.** Pip (người hùng) và Mo là của chúng ta, và cả chị gái, mẹ và bộ đồ trên rig. Không bao giờ là người hùng của kênh và không có gì giống một nhân vật hoạt hình nổi tiếng: kiểm tra mọi phong cách mới trên tờ dàn diễn viên.
- **Câu chuyện gốc.** Tìm kiếm YouTube cho tiền đề trước; không làm lại tiêu đề của kênh.
- **Khóa chỉ theo tên.** `GEMINI_API_KEY`, `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3` (giọng nói, thử theo thứ tự) và `ELEVENLABS_API_KEY`, `ELEVENLABS_API_KEY_2` (âm thanh), từ môi trường hoặc `.env` phía trên studio. Không bao giờ in, dán hoặc hardcode một khóa.
- **Báo cáo chi phí** của mỗi lần chạy: Gemini TTS tiêu thụ quota miễn phí (~15 yêu cầu/ngày, một mỗi trang) và tín dụng ElevenLabs được ghi vào `out/<slug>/costs.json` và `report.json` — đọc bộ đếm tài khoản mới vào thời điểm bàn giao, nó có thể bị trễ.
- **Không Whisper ở máy, không timestamp từ.** Whisper chỉ chạy trên Colab qua MCP `colab-api` — không cài/chạy Whisper local, không `words.json`. Thời gian đến từ SRT word-level do Whisper sinh ra; `plan_srt.py` tự gộp cue từng-từ thành cụm câu (timestamp từng từ được giữ trong `plan.json` → `cues[].words`). Các cảnh đánh dấu bằng shot id, khung hình và giây (`P1S3+2`, `f:46`, `s:1.5`).
- **Nhép miệng, không bong bóng hội thoại.** Lời thoại được thể hiện qua nhép miệng của nhân vật theo thời gian giọng nói, không hiển thị dạng bong bóng hội thoại. Sử dụng rig nhép miệng dựa trên thời gian audio để đồng bộ chuyển động miệng với lời nói.
- **Lượt storyboard trên GitHub Actions.** Sau khi viết cảnh, tạo render storyboard trên GitHub Actions (chia song song đa luồng, không bao giờ cục bộ — máy cục bộ quá yếu). Tải xuống và xem lại. Lặp lại vòng lặp (điều chỉnh cảnh → render storyboard → tải xuống → xem lại) cho đến khi storyboard đạt tiêu chuẩn chất lượng. Sau đó dừng và hiển thị storyboard cho người dùng. Đợi sự chấp thuận của người dùng: nếu họ nói OK, tiếp tục render video; nếu họ yêu cầu thay đổi, áp dụng phản hồi của họ và lặp lại vòng lặp storyboard.
- **Thay đổi góc máy liên tục.** Không bao giờ giữ góc máy cố định trong thời gian dài. Thay đổi máy liên tục để giữ video hấp dẫn — thay đổi góc, mức zoom hoặc góc nhìn mỗi vài giây. Các chuyển động máy có động cơ (zoom/pan về phía chủ thể) được ưu tiên, nhưng tránh các cảnh tĩnh.
- **Thiết kế đạo diễn trước code, mỗi cảnh.** Trước khi viết `shots/p{n}c{m}.tsx` cho một cảnh, đóng vai đạo diễn và viết file thiết kế `script/<slug>/shortdesign/shortdesignP{n}S{k}.txt` (xem Bước 4): từng short, từng frame, từng mốc thời gian — hành động, biểu cảm đa dạng, keyframe, bối cảnh, ánh sáng, đạo cụ, chuyển động máy có động cơ, nhịp SFX. Code phải bám sát file thiết kế; phát hiện thiết kế thiếu/sai thì sửa file trước. Bên cạnh đó mỗi cảnh vẫn cần: danh sách vật thể của bối cảnh, các lớp chiều sâu (nền trước/trung cảnh/nền), nơi mỗi nhân vật chặn, và ngân sách keyframe — mỗi cảnh có ≥3 yếu tố chuyển động độc lập (pose keys, chuyển động máy có động cơ, chuyển động đạo cụ, hạt). Chuyển động máy phải có động cơ: zoom hoặc pan chỉ về phía thứ mà cảnh đang tập trung. Xem `episodes/crush/shots/common.tsx` (`Hallway`, `Question5Board`, `HallForeground`) cho mẫu. Các cảnh là đơn vị công việc song song — mỗi file cảnh `shots/p{n}c{m}.tsx` xuất `{mod}Shots: ShotMap`, và `shots.tsx` hợp nhất tất cả.
- **Bookends tối, không phải văn bản.** Không có thẻ tiêu đề ("WHAT IF…") và không có văn bản thẻ kết thúc — video mở bằng fade-from-black và đóng bằng fade-to-dark. Mở đầu: trong cảnh đầu tiên, một hình chữ nhật đen toàn màn hình như anh chị em screen-space (ngoài `camT`), `opacity={1 - clamp(t / 14)}`. Kết thúc: giữ lớp phủ tối nhưng bỏ từ, ví dụ `<rect x={0} y={0} width={1920} height={1080} fill="#14101E" opacity={endK * 0.85} />` trong cảnh cuối cùng.
- **Bối cảnh được chia sẻ.** Một nền/phòng được xây dựng cho một tập được lưu vào `src/engine/sets/` để các tập sau tái sử dụng — không bao giờ để inline trong file cảnh.
- **Chia kịch bản.** Nếu kịch bản quá dài, chia thành trang (`script/<slug>/page/pageN.txt`) thủ công tại ranh giới nội dung — KHÔNG dùng code để chia. Mỗi trang nên là một phần mạch lạc (~300-450 từ).
- **Tất cả render — video VÀ ảnh/tĩnh — chạy trên GitHub Actions, không bao giờ cục bộ.** Không có gì được tạo bởi `remotion render`/`still` cục bộ được giao; các kiểm tra sanity phát thải (ví dụ tờ dàn diễn viên) thì ổn. Xem "Rendering on GitHub Actions" bên dưới: commit file thời gian và cảnh, giữ âm thanh được tạo ra khỏi git, mong đợi MP4 âmless mà bạn tự mux âm thanh vào.

## Thiết lập (một lần mỗi máy)

Cần Node 18+, ffmpeg và ffprobe trên PATH, Python 3.9+ với `numpy` và `Pillow`, và khóa Gemini (`GEMINI_API_KEY` + dự phòng) và ElevenLabs (`ELEVENLABS_API_KEY`) trong `.env` tại gốc dự án. Studio đã được cài đặt — chạy `cd studio && npm install` một lần nếu chưa.

## Quy trình

Làm việc qua các bước theo thứ tự. Các bước 2–3 chạy liền một mạch: giọng nói → phụ đề Whisper trên Colab → plan, không cần chờ người dùng.

TRước khi làm việc hãy vào "process.md" (ở thư mục gốc dự án):
  Nếu có "new" thì tức là user bắt đầu một script mới, bạn hãy vào đọc script.txt (ở thư mục gốc của dự án) để bắt đầu làm việc. hãy tạo một folder mới (tên folder story001, story002, story003,...) trong folder script để chia script ra thành các phần (script01, script02, script03,...) lưu trong folder story{numstory}/script. Khi chia script phải giữ nguyên nội dung của script.
Sau khi làm đến đâu thì hãy cập nhật process.md (ở thư mục gốc dự án) với múc đích cho chính bạn đọc để session sau này tiếp tục làm việc
Slug của tập phim luôn là `storyNN` — trùng tên thư mục story trong `script/` (ví dụ `script/story001/` → `studio/src/episodes/story001/`).
### 1. Trang kịch bản

Người dùng cung cấp văn bản câu chuyện (một `script.txt` hoặc trang trực tiếp). Tạo `script/<slug>/` và chia văn bản **thủ công** thành các phần `script/scriptNN.txt` (lưu trong folder "script" của storyNN, theo đúng các phần/chương người dùng cung cấp) và `pageN.txt` (lưu các file page.txt ở folder "page" nằm trong folder của storyNN) — **số page phải bằng số script, mỗi page tương ứng 1:1 một phần script** — tại ranh giới nội dung, không chia bằng code. Mỗi trang là một phần mạch lạc. Sau đó viết `script/<slug>/speakers.json`:

số script và số page phải tương đương nhau để dẽ dàng làm việc và đối chiếu. Nội dung của scriptNN và pageN phải có liên quan đén nhau
```json
{
 "quotes": ["you", "emma", "other", ...],   // một tag mỗi dòng "..." được trích dẫn, theo thứ tự qua tất cả các trang
 "female": ["emma"],                          // tags được nói bằng giọng nữ (mặc định: emma)
 "styles": {"0": "teasing, playful", ...},    // tùy chọn ghi đè phong cách delivery theo chỉ số trích dẫn
 "base_styles": {"you": "casual, friendly"},  // tùy chọn phong cách mặc định theo tag
 "narration": "warm, clear, engaging storyteller"  // tùy chọn phong cách người kể chuyện
}
```

Các đoạn được trích dẫn `"..."` trở thành lượt hội thoại; mọi thứ khác là tường thuật. Chỉ các tag trong `female` nhận giọng thứ hai (`Emma`/Leda) — mọi tag khác là phong cách delivery trên giọng người kể chuyện (`Charon`). Các khóa `styles` là **chỉ số trích dẫn toàn cầu** (0-based qua tất cả các trang). Đếm các trích dẫn cẩn thận: trích xuất mọi đoạn `"..."` theo thứ tự và làm cho `quotes` khớp — nếu không thì chạy thất bại. Xem `script/thermos/speakers.json` cho ví dụ thực.

### 2. Giọng nói

```bash
python scripts/voice_story.py <slug>            # tất cả các trang; hoặc: voice_story.py <slug> 2 3  cho một tập con
```

Một yêu cầu Gemini TTS mỗi trang → `studio/public/<slug>/voice_pN.wav` (44.1 kHz mono) cộng với `voice.wav` được nối. Được cache mỗi trang bằng hash của (văn bản, giọng nói, mô hình, thông số): các trang không đổi không bao giờ gọi lại API. Kiểm tra `studio/out/<slug>/turns_pN.json` — nó giữ các lượt chính xác được gửi, để xem lại trước khi tiêu thụ quota.

**Lưu audio gốc vào `script/<slug>/audio/`:** sao chép mỗi `voice_pN.wav` thành `script/<slug>/audio/pageN.wav` — đây là bản lưu trữ canonical của giọng đọc (cùng cấp với `caption/pageN.srt`), còn `public/` chỉ là file làm việc bị gitignore.

Không cần giao âm thanh cho người dùng nữa — đi thẳng sang **bước 3: phụ đề qua Colab Whisper**.

### 3. Phụ đề qua Colab Whisper + lập kế hoạch

Agent tự tạo SRT word-level trên GPU Colab qua MCP server `colab-api` (endpoint `https://colaboratory.googleapis.com/mcp`, đã cấu hình OAuth trong `%APPDATA%\devin\mcp_config.json`). Quy trình:

1. **Chuẩn bị audio:** `python scripts/whisper_colab.py <slug> prep` — encode từng `script/<slug>/audio/pageN.wav` thành opus 16 kHz mono trong `out/<slug>/whisper/`.
2. **Runtime:** gọi `list_runtime_specs` → chọn spec `eligible:true` ưu tiên `VARIANT_GPU`/`T4`/`SHAPE_STANDARD` → `create_runtime` (kèm `requestId` UUID mới) → `create_session` (ví dụ `sessionId: "whisper"`). Nếu `list_runtimes` còn runtime sống thì tái sử dụng; `connectionInfo.token` hết hạn thì gọi `list_runtimes` lại để lấy token mới.
3. **Setup một lần mỗi runtime** (session còn sống thì bỏ qua) bằng `execute_code`:

```python
import subprocess, glob, ctypes, os
subprocess.run(['pip','install','-q','faster-whisper','av==13.1.0','nvidia-cublas-cu12','nvidia-cudnn-cu12'],check=True)
os.makedirs('/content/whisper', exist_ok=True)
for pat in ['**/nvidia/cublas/lib/libcublas.so.12','**/nvidia/cublas/lib/libcublasLt.so.12','**/nvidia/cudnn/lib/*.so.9']:
    for p in glob.glob('/usr/local/lib/python3.13/dist-packages/'+pat, recursive=True):
        try: ctypes.CDLL(p)
        except Exception: pass
```

   (`av==13.1.0` bắt buộc — av mới hơn làm `decode_audio` lỗi; preload cuBLAS/cuDNN 12 vì ctranslate2 cần `libcublas.so.12` trong khi image Colab có torch cu13.)

4. **Upload:** `python scripts/whisper_colab.py <slug> push --server <connectionInfo.url> --token <connectionInfo.token>` — đẩy `pageN.opus` + `pageN.txt` (làm `initial_prompt` để Whisper bám đúng từ kịch bản) lên `/content/whisper/` qua Jupyter contents API.
5. **Transcribe** bằng `execute_code` trên session:

```python
from faster_whisper import WhisperModel
import glob, os
model = WhisperModel('base', device='cuda', compute_type='float16')
def fmt(t):
    h=int(t//3600); m=int((t%3600)//60); s=int(t%60); ms=int(round((t%1)*1000))
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'
for opus in sorted(glob.glob('/content/whisper/page*.opus')):
    n = os.path.basename(opus)[4:-5]
    prompt = ''
    pt = f'/content/whisper/page{n}.txt'
    if os.path.exists(pt): prompt = open(pt, encoding='utf-8').read()[:1500]
    segments, info = model.transcribe(opus, beam_size=5, word_timestamps=True,
                                    vad_filter=True, initial_prompt=prompt or None)
    cues = [(w.start, w.end, w.word.strip()) for s in segments for w in (s.words or []) if w.word.strip()]
    srt = ''.join(f'{i}\n{fmt(a)} --> {fmt(b)}\n{w}\n\n' for i,(a,b,w) in enumerate(cues,1))
    open(f'/content/whisper/page{n}.srt','w',encoding='utf-8').write(srt)
    print(n, info.language, len(cues), 'cues')
```

   Model `base` ~18s cho trang 132s trên T4; muốn chính xác hơn thì đổi `'small'`/`'medium'` (chậm hơn, vẫn ổn trên T4). SRT sinh ra **một cue mỗi từ** — đó là định dạng bắt buộc.
6. **Tải về:** `python scripts/whisper_colab.py <slug> fetch --server <url> --token <token>` → ghi `script/<slug>/caption/pageN.srt`. Xong thì `delete_session` + `delete_runtime` để trả quota.
7. **Lập kế hoạch:**

```bash
python scripts/plan_srt.py <slug> --srt-dir script/<slug>/caption
```

Đọc `pageN.srt` word-level + thời lượng `voice_pN.wav` thực và viết `plan.json`, `timeline.json`, `episode.json`. `plan_srt.py` tự gộp cue từng-từ thành cụm câu cho text cảnh và giữ timestamp từng từ trong `cues[].words`. Các cảnh là `P{n}S{k}`, nhóm tại ranh giới cụm (~3 s mục tiêu). **Không sửa timestamp của Whisper** — nếu transcript sai từ thì sửa text trong SRT trước khi plan, đừng sửa timestamp.

### 4. Cảnh

Đọc `references/kit.md` (và `references/traps.md` → "Captioned-story run" trước cái đầu tiên). **Tham khảo `script/<slug>/script/scriptNN.txt` tương ứng với trang của cảnh** (`P{n}S{k}` → `script0n.txt`): trong đó có các gợi ý `[setting]` (bối cảnh, ánh sáng), `[VISUAL]` (góc máy, hành động, chữ kinetic) và `[context]` để dựng cảnh sát ý đồ của người dùng.

**Bắt buộc: thiết kế đạo diễn TRƯỚC khi viết code — không được code trước.** Trước khi viết `shots/p{n}c{m}.tsx` cho một cảnh, đóng vai đạo diễn chuyên nghiệp và thiết kế toàn bộ cảnh đó: từng short, từng frame, từng mốc thời gian — hành động, biểu cảm đa dạng, keyframe, bối cảnh, ánh sáng, đạo cụ, chuyển động máy có động cơ, nhịp SFX. Thiết kế phải dựa trên `plan.json` (văn bản đánh dấu, khung hình, `cues[].words`) và `script/<slug>/script/scriptNN.txt` tương ứng của trang chứa cảnh.

Lưu mỗi thiết kế vào `script/<slug>/shortdesign/shortdesignP{n}S{k}.txt` — **một file mỗi cảnh** (`P{n}S{k}` là scene id trong plan.json; tạo thư mục `shortdesign/` nếu chưa có). Định dạng mỗi file:

```
shortdesignP{n}S{k} — "<đoạn text cảnh>" — {từ frame} đến {đến frame} (~{giây}s)
Trang: P{n} → script0n.txt | cues: <n> cụm, {danh sách mốc giây đáng chú ý>

BỐI CẢNH / ÁNH SÁNG: ...
NHÂN VẬT & CHẶN: ai ở đâu, ai đi vào/ra qua đâu, ai ngoài khung
KEYFRAME THEO MỐC THỜI GIAN (mỗi mốc ~1-3s, ghi frame/giây):
  f:X / s:Y — <ai> <hành động + biểu cảm cụ thể>, <đạo cụ>, camera <move có động cơ>
  ...
CAMERA: chuỗi chuyển động máy (zoom/pan/orbit, lý do từng cú)
SFX / NHỊP: sự kiện âm thanh đánh dấu theo mốc
NGÂN SÁCH KEYFRAME: ≥3 yếu tố chuyển động độc lập; mọi người hiện tại vẫn render
```

Sau khi viết xong file thiết kế, mới viết component cảnh trong `studio/src/episodes/<slug>/shots/p{n}c{m}.tsx`, mỗi cái xuất `{mod}Shots: ShotMap` có các mục là hàm thuần túy của đồng hồ cảnh `t`; **code phải bám sát thiết kế trong file shortdesign** — mọi keyframe, biểu cảm, chuyển động máy và hành động trong file phải xuất hiện trong code. Nếu khi code phát hiện thiết kế thiếu hoặc sai, sửa file shortdesign trước rồi mới sửa code. Hợp nhất các scene trong `shots.tsx` và đăng ký tập trong `src/episodes/index.ts`. `plan.json` cung cấp văn bản đánh dấu và giới hạn khung hình của mỗi cảnh — thời gian diễn xuất (nhép miệng, phản ứng, đẩy máy) theo các đánh dấu đó. Các bối cảnh mới đi vào `src/engine/sets/`; các phong cách mới được kiểm tra trên tờ dàn diễn viên (`npx remotion still src/index.ts Cast out/cast.png`).

Nhân vật đi bộ: các chuyển động ngang > ~40 px phải dùng `travel(t, x0, x1, {f0, f1, ground, scale, facing, extra})` từ rig — pha bước đi của nó dẫn xuất từ khoảng cách đã đi, nên chân không bao giờ trượt. Khi `x` được tính thủ công (kf keys, quỹ đạo, chuyển động từng phần), truyền `walkPhase(x, xStartX, scale)` làm pha thay vì `t * k`. Không bao giờ truyền một pha được tính thủ công (`t * k`) vào `walkPose` cho một nhân vật đang di chuyển (xem `references/traps.md` → Motion engine). `<Hero>` đã áp dụng `life()` thủ tục (thở, nháy mắt) tự động — không nén chuyển động idle vào poses.

```bash
cd studio && npx tsc --noEmit
python scripts/camaudit.py <slug>     # các khung máy phải nằm trong giới hạn bối cảnh hoặc chúng render đen
```

Nền bối cảnh phải overscan canvas như các bối cảnh engine (`[-400,2400]×[-400,1500]` hoặc nhiều hơn) — xem `references/traps.md` → lề đen máy ảnh.

**Phong cách giả 3D nhiều mặt** (xem `studio/src/episodes/fake3d/` và `interstate99/shots/layers.tsx` + `common.tsx` `StoreStack`/`LotStack`/`HallStack`): thay vì một nhóm `camT` phẳng mỗi cảnh, xếp chồng vài mặt phẳng chia sẻ cùng neo máy ảnh nhưng mỗi cái có zoom `z` riêng, qua `depthT(cx, cy, s, z)` (`engine/anim.ts`). Các mặt phẳng gần nhất nhận `z` lớn nhất nên chúng trượt nhanh nhất trên chuyển động máy — parallax đó là thứ bán chiều sâu. Quy ước:

- **Thứ tự mặt phẳng**: vỏ bối cảnh/trang trí xa (z ≈ 0.85–0.95) → sương/trung cảnh (≈ 0.9–1.1) → nhân vật (tự động) → vật che nền trước/trang trí (≈ 1.2–1.5).
- **Chiều sâu tự động**: không bao giờ chọn `z` thủ công mỗi cảnh. `layers.tsx` xuất `zAt(worldY)` — chuyển đổi ground-y của một pose thành zoom mặt phẳng (xa ≈ 0.9, gần ≈ 1.45, được giới hạn) — và `charZ(feetY(pose))` cho kích thước/chiều sâu nhân vật, được hiệu chuẩn để nhân vật tại đường tính tiền z ≈ 1.0. Truyền `charFeet` cho các component stack để mỗi nhân vật có thể ngồi trên mặt phẳng riêng của nó.
- **Mẫu chuyển đổi cảnh**: bọc máy ảnh cảnh như đối tượng kf `{cx, cy, s}`; dùng `StoreStack` / `LotStack` / `HallStack` (hoặc mặt phẳng `DG` thủ công cho cái một lần) thay vì nhóm `camT` trần; giữ anh chị em screen-space (Tag, NoteCard, DreadPulse) **ngoài** các nhóm máy ảnh — `scrZ` (không phải `scr`) tính chiếu đầu đuôi của chúng trên mặt phẳng người nói. Lời thoại được thể hiện qua nhép miệng của nhân vật, không dùng bong bóng hội thoại.
- **Che khuất tự động mỗi nhân vật**: các stack sắp xếp `charFeet` theo `charZ` trước khi vẽ, nên nhân vật gần hơn luôn đè lên nhân vật xa hơn bất kể thứ tự mảng. Các nút `mid` / `air` / `counter` do người gọi cung cấp KHÔNG được sắp xếp — đặt chúng theo thứ tự JSX xa→gần bạn.
- **Mờ DOF tự động**: `dofBlur(z, focusZ)` làm mờ các mặt phẳng xa khỏi mặt phẳng tiêu điểm (bộ lọc blur3/6/10 của engine); stack mặc định `focusZ` thành mặt phẳng nhân vật và `dof={false}` tắt nó. Nhân vật trên các mặt phẳng `charZ` riêng của chúng cũng bị mờ khi chúng đứng xa/phía trước tiêu điểm tốt.
- **Tài liệu/chèn** (trang hợp đồng, thẻ sổ cái, hồi ký vignette) giữ phẳng — chúng được định để đọc như giấy phẳng. Nhân vật bên trong chúng vẫn nhận `charZ`.

**Quy tắc liên tục chặn** (bẫy báo cáo người dùng — xem `references/traps.md`):

- **Mọi người hiện tại vẫn được render.** Một cận cảnh là chuyển động máy ảnh, không phải cắt sang phòng trống: giữ mọi nhân vật đang vật lý ở trong cảnh trong `chars`, ngay cả khi họ rơi vào cạnh khung hình hoặc một phần ra khỏi khung. Không bao giờ bỏ nhân vật hiện tại chỉ vì cảnh tập trung vào người khác.
- **Nhân vật phải đi vào qua cửa.** Không ai bật vào giữa khung giữa cảnh — lối vào/ra đi qua cửa, cửa sổ, hoặc cạnh khung hình với chu kỳ đi bộ (`travel`), sau đó vào vị trí.
- **Nhịp tưởng tượng/hồi ký nhận wrapper `Flashback`** (sepia + khử bão hòa + vignette + rung phim, trong `common.tsx`) để người xem đọc chúng như "trong đầu họ", không thời gian thực — nếu không nhân vật tưởng tượng trông như lỗi liên tục.
- **Nhấn mạnh điện ảnh** (tất cả screen/world-space, giữ Tag ngoài): `FocusDim` (mờ cạnh radial, vẽ sau stacks), `shake(t, from, len, amp)` thêm vào `cam.cx/cy` trên nhịp tác động, `DreadPulse` cho kinh sợ. Dùng hạn chế — một nhấn mỗi nhịp.
- **Đa dạng góc máy ảnh.** Mỗi cảnh phải có chuyển động máy ảnh hoặc thay đổi góc. Tránh các cảnh tĩnh — pan, zoom, hoặc thay đổi góc nhìn mỗi vài giây để giữ người xem tham gia. Các cảnh tĩnh dài là bẫy; nếu cảnh kéo dài >5 giây, nó phải có một số chuyển động máy ảnh (dolly, push, pull, hoặc quỹ đạo).

### 5. Render storyboard trên GitHub Actions (nếu user đề cập đến)

Commit các file cảnh (`episode.json`, `shots.tsx`, `index.tsx`, `timeline.json`, `plan.json`) và push để kích hoạt render storyboard trên GitHub Actions. Workflow chia timeline thành các phần và render các khung tĩnh song song (đa luồng) để tạo storyboard. Điều này chạy trên CI — không bao giờ cục bộ, vì máy cục bộ quá yếu cho khối lượng công việc này. Storyboard là **một ảnh mỗi cảnh**: thêm `scenes.json` (`{scenes:[{id, file, from, to, key}]}`, `key` = id cảnh đại diện) vào thư mục tập; mỗi cảnh render khung giữa của cảnh khóa của nó (`scene-<id>.png`). Không có `scenes.json` workflow trả lại một ảnh mỗi cảnh.

**Agent phải đợi render tự động** — sau khi push, chạy `ci_wait.py <slug>` để thăm dò cho đến khi render GitHub Actions hoàn thành, sau đó tự động tải xuống artifact. Không yêu cầu người dùng đợi hoặc kiểm tra thủ công trạng thái render.

```bash
cd studio && python ../scripts/ci_wait.py <slug>   # thăm dò cho đến khi render hoàn thành, sau đó tự động tải xuống
```

Script sẽ đợi render hoàn thành và tự động tải xuống artifact storyboard vào `studio/out/<slug>/ci/storyboard/`.

Xem lại các ảnh storyboard trong `studio/out/<slug>/ci/storyboard/`. Kiểm tra:
- Khớp thiết kế đạo diễn: từng keyframe/hành động/biểu cảm trong `script/<slug>/shortdesign/` có mặt trong ảnh
- Đa dạng góc máy ảnh (thay đổi liên tục, không có cảnh tĩnh dài)
- Chặn nhân vật và liên tục
- Thành phần cảnh và chiều sâu
- Chất lượng hình ảnh tổng thể

Nếu storyboard cần sửa:
1. Điều chỉnh code cảnh (`shots/p{n}c{m}.tsx`)
2. Commit và push lại
3. Chạy `ci_wait.py <slug>` để đợi render mới
4. Xem lại storyboard đã tải xuống lại

Lặp lại vòng lặp này cho đến khi storyboard đạt tiêu chuẩn chất lượng. Sau đó **dừng và hiển thị storyboard cho người dùng**. Đợi sự chấp thuận của họ:
- Nếu họ nói OK → tiếp tục Bước 6 (Âm thanh)
- Nếu họ yêu cầu thay đổi → áp dụng phản hồi của họ và lặp lại vòng lặp storyboard

### 6. Âm thanh

Đọc `references/sound.md`. **Tham khảo `script/<slug>/script/scriptNN.txt` tương ứng**: mỗi phân cảnh có gợi ý `[SFX]/[BGM]` (tên hiệu ứng, nhạc nền, chuyển trạng thái âm thanh) — dùng chúng làm cơ sở viết `sound` trong `episode.json`. Thêm `sound` vào `episode.json`: clips (prompt và độ dài), một sự kiện mỗi hành động nhìn thấy được đánh dấu theo cảnh của nó, âm thanh, nhạc nền, mức độ. Tái sử dụng các clip `library/sfx/` nguyên trạng (cùng tên + prompt + giây) để tiêu $0 — kiểm tra trước:

```bash
cd studio && python ../scripts/sfx.py <slug> --dry
python ../scripts/sfx.py <slug>
python ../scripts/mixcheck.py <slug>   # không có sự kiện âm thanh trong 3 dB của một dòng được nói
```

Các đánh dấu là shot id (`P1S3`, `P1S3+2`), khung hình (`f:46`) và giây (`s:1.5`) — không có `words.json`, nên đánh dấu trên ranh giới cảnh hoặc bù đắp cố định, không phải trên từng từ.

### 7. Render video cuối cùng trên GitHub Actions và bàn giao

Sau khi chấp thuận storyboard và thiết kế âm thanh, render video cuối cùng trên CI — push vào `main` hoặc dispatch `.github/workflows/render-what-if.yml` với slug. Commit `episode.json`, `shots.tsx`, `index.tsx`, `timeline.json` và `plan.json` dưới thư mục tập; âm thanh `public/` vẫn gitignored. Workflow render các phần âmless song song và tải lên artifacts `what-if-<slug>-video` + `what-if-<slug>` — xem "Rendering on GitHub Actions" bên dưới cho công thức tải xuống + mux âm thanh.

**Sau khi push, dừng.** Render mất hàng chục phút — kết thúc lượt và đợi người dùng nói render GitHub đã xong trước khi tải xuống artifacts hoặc mux âm thanh.

## Rendering trên GitHub Actions

**Tất cả render — video và ảnh/tĩnh — diễn ra ở đây, không bao giờ trên máy cục bộ.** `.github/workflows/render-what-if.yml` render video trên runners được lưu trữ GitHub; push vào `main` hoặc dispatch nó với slug. Workflow là **chỉ video**: nó không bao giờ gọi các API giọng nói hoặc âm thanh, nên không tốn quota hoặc tín dụng. Nó tạo ra một `<slug>-final.mp4` **âmless** cộng với `report.json` như artifacts; mux các stems giọng nói/sfx/nhạc vào nó cục bộ sau đó.

Cách nó hoạt động: một công việc `plan` đọc khung `total` của `timeline.json` và chia thành các phần ~320 khung (tối đa 20); một công việc ma trận `render` chạy `npx remotion render --frames=start-end` mỗi phần song song; một công việc `join` nối các phần với ffmpeg và chạy `master.py <slug> --skip-render` (render âmless bỏ qua loudnorm). Nhóm đồng thời hủy các chạy cũ khi re-push. Dùng Python 3.12 trong CI — 3.9 không có sẵn trên hình ảnh runner Ubuntu hiện tại.

Tải xuống các artifact với `python scripts/ci_fetch.py <slug>` (hoặc `ci_wait.py <slug>` để thăm dò cho đến khi render HEAD hoàn thành, sau đó tự động tải xuống). `what-if-<slug>-video` giữ `<slug>-final.mp4` âmless; `what-if-<slug>` giữ `report.json`. API artifact cần token ngay cả trên repos công khai — `ci_fetch.py` xử lý đó với các phạm vi kết nối nhiều aria2 (nhanh) hoặc curl.

**Hoàn thành âm thanh cục bộ — một lệnh, không lặp lại loudnorm** (các stems tổng có thể clip, nên bộ giới hạn là cần thiết):

```bash
cd studio
ffmpeg -i out/<slug>/ci/video/<slug>-final.mp4 \
  -i public/<slug>/voice.wav -i public/<slug>/sfx.wav -i public/<slug>/music.wav \
  -filter_complex "[1:a]volume=<voiceVol>[v];[2:a]volume=<sfxVol>[s];[3:a]volume=<musicVol>[m];[v][s][m]amix=inputs=3:duration=longest:normalize=0,alimiter=limit=0.7[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -movflags +faststart \
  out/<slug>/<slug>-final.mp4
```

(`<voiceVol>`/`<sfxVol>`/`<musicVol>` là `audio.*Vol` trong `timeline.json`.) Bỏ qua các stems không tồn tại. Không dùng `-shortest`. Kết quả khoảng -15 đến -16 LUFS; chỉ chạy `master.py <slug> --skip-render` cho một lần vượt qua -14 LUFS thực nếu được yêu cầu.

## Nơi một tập sống

| Đường dẫn | Cái gì |
|---|---|
| `script/<slug>/script/scriptNN.txt`, `page/pageN.txt`, `audio/pageN.wav`, `caption/pageN.srt`, `speakers.json` | Kịch bản của người dùng: bản gốc chia theo chương, các trang lồng tiếng, audio TTS + phụ đề word-level, và thông số trích dẫn/phong cách |
| `script/<slug>/shortdesign/shortdesignP{n}S{k}.txt` | Thiết kế đạo diễn từng cảnh (hành động, biểu cảm, keyframe theo mốc thời gian, bối cảnh, camera) — viết TRƯỚC khi code `shots/`, code bám sát file này |
| `studio/src/episodes/<slug>/plan.json` | Danh sách cảnh với văn bản đánh dấu mỗi cảnh (được viết bởi plan_srt.py) |
| `studio/src/episodes/<slug>/episode.json`, `timeline.json` | Metadata tập và thời gian cảnh (được viết bởi plan_srt.py; `sound` được thêm thủ công) |
| `studio/src/episodes/<slug>/shots/p{n}c{m}.tsx`, `shots.tsx`, `index.tsx` | Vẽ: một component mỗi cảnh, bản đồ cảnh hợp nhất |
| `studio/public/<slug>/voice_pN.wav`, `voice.wav`, `sfx.wav`, `music.wav` | Âm thanh được tạo (gitignored) |
| `studio/out/<slug>/` | renders, costs.json, report.json, turns_pN.json |
| `script/<slug>/audio/pageN.wav`, `caption/pageN.srt` | Audio TTS gốc + phụ đề word-level từ Whisper Colab |
| `studio/library/sfx/` | Mọi clip âm thanh được tạo, được chia sẻ bởi tất cả các tập
