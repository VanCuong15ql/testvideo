# Voice — Gemini TTS (story pipeline)

The voice is **Gemini TTS** (`gemini-3.8-flash-tts` in `voice_story.py`), not ElevenLabs. **One API request per
page** produces that page's whole audio: two speakers (male narrator `Charon` and female `Leda` by default)
interleaved, each turn with its own delivery style. ElevenLabs is kept for **sound effects only**
(`references/sound.md`).

## The script pages and speakers.json

The person supplies the story; you split it into `script/<slug>/pageN.txt` and write
`script/<slug>/speakers.json`:

```json
{
 "quotes": ["you", "emma", "other", ...],   // one tag per "..." quoted line, in order across ALL pages
 "female": ["emma"],                          // tags spoken by the female voice (default: ["emma"])
 "styles": {"0": "teasing, playful", ...},    // optional per-quote-index delivery overrides
 "base_styles": {"you": "casual, friendly"},  // optional per-tag default styles
 "narration": "warm, clear, engaging storyteller"  // optional narrator style
}
```

- `"..."` quoted spans become dialogue turns; the narration around them becomes Narrator turns.
- Only tags in `female` get the second voice — `you`/`other` are **delivery styles on the narrator voice**,
  not separate speakers. So the voice can't tell you which words are spoken lines; quote tags only steer the
  style.
- `styles` keys are the **global quote index** (0-based across all pages), not per page.
- Count the quotes: the run fails if the number of `"..."` spans doesn't match `quotes`.
- `text` is a verbatim transcript — never put stage directions in the script; emotion goes in `style` /
  `speakers.json`, momentary sounds inline as `<gasp>`, `<short pause>` etc.

## One request per page

`voice_story.py` builds one `generateContent` call per page: `contents` is a single user turn whose `parts`
are the page's lines in order, each with `speechMetadata` = `{"speaker": <Charon|Leda>, "style": <style>}`.
`multiSpeakerVoiceConfig` lists both voices. The response's inline audio **is the page's track** — one WAV,
no stitching. Pages are voiced independently, then concatenated into `voice.wav`.

- **Free tier is ~15 requests/day.** Budget it: one take per page. Get the pages and `speakers.json` right
  *before* running; a page whose wav exists with a matching signature is skipped for free.
- **Key fallback:** `GEMINI_API_KEY`, then `_2`, then `_3`, from the environment or `.env` above the studio.
  On failure move to the next key automatically. Never print or hardcode a key.
- Review `studio/out/<slug>/turns_pN.json` — the exact turns sent to the API — before spending quota.

## No word timestamps — the person captions

Gemini TTS returns audio only, and **Whisper is no longer run**: there is no `words.json`. After voicing,
copy each `studio/public/<slug>/voice_pN.wav` to `I:\My Drive\audiovideo\audio\pageN.wav` (clean that folder
of stale takes first) and stop. The person writes `pageN.srt` into `I:\My Drive\audiovideo\caption\`; timing
for every shot and sound cue comes from `scripts/plan_srt.py` + those SRT files. Cue sounds on shot ids,
frames and seconds (`P1S3+2`, `f:46`, `s:1.5`) — never on individual words.

## Costs

Gemini TTS on the free tier costs **no credits** — it spends daily quota instead (~1 request per page).
Report the quota used and the ElevenLabs credits for sound effects; `out/<slug>/costs.json` logs the latter.
