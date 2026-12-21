# Process — what-if-animation

## Trạng thái hiện tại: story001 — bước 1 XONG, chờ bước 2 (lồng tiếng)

- `process.md` trước đó là "new" → user đưa `script.txt` mới (truyện "bà nội bí mật huấn luyện cháu", Leo/Evelyn/Barnaby/Stormpoint, 5 chương, ~10–12 phút).
- Cấu trúc theo skill mới — **6 phần, page khớp 1:1 với script**:
  - `script/story001/script/script01..06.txt` = bản gốc chia theo phần (Ch1→script01 … Ch4→script04,
    Ch5 tách ở ranh giới phân cảnh: script05 = 5.1+5.2, script06 = 5.3). Giữ nguyên văn toàn bộ.
  - `script/story001/page/page1..6.txt` = trang lồng tiếng tương ứng 1:1 (mỗi trang = phần [context]
    của các phân cảnh trong phần đó, giữ nguyên văn, quote `*"..."*` → `"..."`):
  - page1 = cảnh 1.1+1.2+1.3 (Chương 1), page2 = 2.1+2.2+2.3 (Chương 2), page3 = 3.1+3.2 (Chương 3),
    page4 = 4.1+4.2 (Chương 4), page5 = 5.1+5.2, page6 = 5.3.
  - Lưu ý: page4 có cụm `"việc vặt"` trong văn tường thuật (không phải thoại) — đã đổi thành `«việc vặt»` để không bị parser đếm nhầm.
- `script/story001/speakers.json` đã viết: 47 quotes, `female: ["evelyn"]`, tags you/evelyn/marcus/noah/other + styles từng câu. Đã kiểm tra khớp 47/47.
- Slug tập = `story001` (theo quy ước mới: slug luôn = storyNN, đã thêm vào SKILL.md).
- Các mục [setting]/[SFX]/[BGM]/[VISUAL] trong script.txt KHÔNG đưa vào page (chỉ là ghi chú dựng hình/âm thanh, không lồng tiếng).

## Bước tiếp theo (bước 2 — giọng nói)

1. `python scripts/voice_story.py story001` (6 requests Gemini TTS).
2. Kiểm tra `studio/out/story001/turns_pN.json`.
3. Dọn `I:\My Drive\audiovideo\audio\` (xóa sạch file cũ), chép `studio/public/story001/voice_pN.wav` → `pageN.wav`, báo user làm SRT vào `I:\My Drive\audiovideo\caption\pageN.srt` rồi DỪNG chờ.
