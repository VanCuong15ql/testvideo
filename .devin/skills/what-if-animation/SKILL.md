---
name: what-if-animation
description: Make a "What If" animated story episode in the dusk-lit stick-figure style of the What If channels. The person supplies the story script and the captions; the pipeline voices the pages with Gemini TTS (two speakers, per-line emotion), copies the takes to a folder the person captions into SRT, plans shots from those cue timings, draws every frame in code (Remotion and SVG, original cast on one rig, rooms in perspective), generates and syncs sound (ElevenLabs SFX), and renders on GitHub Actions. Use when someone asks for a What If episode, animation or cartoon, "make a what if video", a stick-figure story, or to run the What If skill.
---

# What If animation

One story script in, a finished animated episode out. **The script and the captions are the person's** — the
pipeline voices the script, hands the audio over for captioning, then builds the episode from the SRT cue
timings. Every frame is SVG drawn in code (Remotion); the voice is Gemini TTS (one request per page, two
speakers, emotion per line) and the sound effects are ElevenLabs. Two story episodes ship ready to render in
`studio/src/episodes/`: `thermos` and `crush` — read the one closest to the topic before writing a new one.

**Project root** is the folder containing `references/`, `scripts/`, `studio/` and `script/` (three levels up
from this file). All paths below are relative to it. The studio is already installed at `studio/` — do **not**
copy it again and do not create `what-if-studio/`; every episode lives in `studio/src/episodes/<slug>/`.

| File | What's in it |
|---|---|
| `references/look.md` | The measured look, pace and shot vocabulary |
| `references/kit.md` | The building blocks: engine, cast, sets, room kit, light, UI, looks, and how to add each |
| `references/sound.md` | Writing sound events, prompts, levels, costs |
| `references/voice.md` | The Gemini TTS voice for stories: pages, speakers.json, per-line emotion, one request per page |
| `references/traps.md` | Everything that cost time on the example episodes — read before inventing a fix |
| `scripts/` | voice_story, plan_srt, sfx, mixcheck, camaudit, ci_fetch, ci_wait, master |
| `studio/` | The Remotion project the episodes live in |

## Rules

- **The script is the user's.** They provide the story text; split it into pages by hand and never rewrite the
  content — flag factual or continuity problems instead. Every number in it should still be real: check it and
  say so if something looks wrong.
- **The captions are the user's.** Once the voice is generated the pipeline stops: they listen, write the SRT,
  and drop it in the caption folder. `plan_srt.py` consumes their timings **as-is — never "correct" them**.
- **Original characters only.** Pip (the hero) and Mo are ours, and so are the sister, mum and the suit on the
  rig. Never a channel's hero and nothing that resembles a famous cartoon character: check every new look on
  the cast sheet.
- **Original stories.** Search YouTube for the premise first; don't remake a channel's title.
- **Keys by name only.** `GEMINI_API_KEY`, `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3` (voice, tried in order) and
  `ELEVENLABS_API_KEY`, `ELEVENLABS_API_KEY_2` (sound), from the environment or a `.env` above the studio.
  Never print, paste or hardcode a key.
- **Report the costs** of every run: Gemini TTS spends free-tier quota (~15 requests/day, one per page) and
  ElevenLabs credits are logged to `out/<slug>/costs.json` and `report.json` — read the account counter fresh
  at hand-over time, it can lag.
- **No Whisper, no word timestamps.** Timing comes from the user's SRT only. Shots cue on shot ids, frames and
  seconds (`P1S3+2`, `f:46`, `s:1.5`) — there is no `words.json` anymore.
- **Storyboard pass on GitHub Actions.** After writing shots, create a storyboard render on GitHub Actions
  (multi-threaded parallel splits, never local — local machines are too weak). Download and review it. Repeat
  the loop (adjust shots → render storyboard → download → review) until the storyboard meets quality standards.
  Then pause and show the storyboard to the user. Wait for user approval: if they say OK, continue to video render;
  if they request changes, apply their feedback and repeat the storyboard loop.
- **Continuous camera angle changes.** Never keep the camera angle fixed for long periods. Vary the camera
  continuously to keep the video engaging — change angles, zoom levels, or perspective every few seconds.
  Motivated camera moves (zoom/pan toward the subject) are preferred, but avoid static shots.
- **Design before code, per scene.** Before writing a scene's shots, write its design note (in the scene file's
  header comment or the brief): the set's object inventory, the depth layers (foreground/midground/background),
  where each character blocks, and the keyframe budget — every shot gets ≥3 independently moving elements
  (pose keys, motivated camera moves, prop motion, particles). Camera moves must be motivated: zoom or pan only
  toward the thing the shot is focusing on. See `episodes/crush/shots/common.tsx` (`Hallway`,
  `Question5Board`, `HallForeground`) for the pattern. Scenes are the unit of parallel work — each scene file
  `shots/p{n}c{m}.tsx` exports `{mod}Shots: ShotMap`, and `shots.tsx` merges them all.
- **Bookends are dark, not text.** No title card ("WHAT IF…") and no end-card text — the video opens on a
  fade-from-black and closes on a fade-to-dark. Opening: in the first shot, a full-frame black rect as a
  screen-space sibling (outside `camT`), `opacity={1 - clamp(t / 14)}`. Closing: keep the dim overlay but drop
  the words, e.g. `<rect x={0} y={0} width={1920} height={1080} fill="#14101E" opacity={endK * 0.85} />` in the
  final shot.
- **Sets are shared.** A background/room built for one episode is saved into `src/engine/sets/` so later
  episodes reuse it — never left inline in a scene file.
- **Script splitting.** If the script is too long, split it into pages (`script/<slug>/pageN.txt`) manually at
  content boundaries — do NOT use code for splitting. Each page should be a coherent section (~300-450 words).
- **All renders — video AND images/stills — run on GitHub Actions, never locally.** Nothing produced by a
  local `remotion render`/`still` is handed over; throwaway dev sanity checks (e.g. the cast sheet) are fine.
  See "Rendering on GitHub Actions" below: commit the timing and shot files, keep generated audio out of git,
  expect a silent MP4 you mux audio onto yourself.

## Setup (once per machine)

Needs Node 18+, ffmpeg and ffprobe on PATH, Python 3.9+ with `numpy` and `Pillow`, and Gemini
(`GEMINI_API_KEY` + fallbacks) and ElevenLabs (`ELEVENLABS_API_KEY`) keys in a `.env` at the project root.
The studio is already installed — run `cd studio && npm install` once if it isn't.

## The pipeline

Work through the steps in order. Steps 2–3 are a hand-over to the person: voice first, captions second.

### 1. Script pages

The person supplies the story text (a `script.txt` or pages directly). Create `script/<slug>/` and split the
text **manually** into `pageN.txt` at content boundaries — each page a coherent section, no code splitting.
Then write `script/<slug>/speakers.json`:

```json
{
 "quotes": ["you", "emma", "other", ...],   // one tag per "..." quoted line, in order across all pages
 "female": ["emma"],                          // tags spoken by the female voice (default: emma)
 "styles": {"0": "teasing, playful", ...},    // optional per-quote-index delivery overrides
 "base_styles": {"you": "casual, friendly"},  // optional per-tag default styles
 "narration": "warm, clear, engaging storyteller"  // optional narrator style
}
```

Quoted `"..."` spans become dialogue turns; everything else is narration. Only tags in `female` get the second
voice (`Emma`/Leda) — every other tag is a delivery style on the narrator voice (`Charon`). `styles` keys are
the **global quote index** (0-based across all pages). Count the quotes carefully: extract every `"..."` span
in order and make `quotes` match — the run fails otherwise. See `script/thermos/speakers.json` for a real
example.

### 2. Voice

```bash
python scripts/voice_story.py <slug>            # all pages; or: voice_story.py <slug> 2 3  for a subset
```

One Gemini TTS request per page → `studio/public/<slug>/voice_pN.wav` (44.1 kHz mono) plus the concatenated
`voice.wav`. Cached per page by a hash of (text, voices, model, spec): unchanged pages never re-call the API.
Check `studio/out/<slug>/turns_pN.json` — it holds the exact turns sent, for review before spending quota.

Then **hand the audio to the person**:

1. Clean `I:\My Drive\audiovideo\audio\` first — **delete** every stale `pageN.wav`/old take outright (no
   backups, no archive folders); the folder must contain only this run's files before copying.
2. Copy each `studio/public/<slug>/voice_pN.wav` there as `pageN.wav`.
3. Tell them the pages are ready and **stop**. They caption and write `pageN.srt` into
   `I:\My Drive\audiovideo\caption\`, then reply.

### 3. Plan from the captions

```bash
python scripts/plan_srt.py <slug> --srt-dir "I:/My Drive/audiovideo/caption"
```

Reads `pageN.srt` + the real `voice_pN.wav` durations and writes `studio/src/episodes/<slug>/plan.json`,
`timeline.json` and `episode.json`. Shots are `P{n}S{k}`, grouped at SRT cue boundaries (~3 s target). Page
offsets come from the wav durations so timings are exact. **Do not correct the user's cue timings.**

### 4. Shots

Read `references/kit.md` (and `references/traps.md` → "Captioned-story run" before the first one). Write one
component per scene in `studio/src/episodes/<slug>/shots/p{n}c{m}.tsx`, each exporting `{mod}Shots: ShotMap`
whose entries are pure functions of the shot clock `t`; merge them in `shots.tsx` and register the episode in
`src/episodes/index.ts`. `plan.json` gives each shot's cue text and frame bounds — time the acting (bubbles,
reactions, camera pushes) to those cues. New sets go in `src/engine/sets/`; new looks get a cast-sheet check
(`npx remotion still src/index.ts Cast out/cast.png`).

Walking characters: horizontal moves > ~40 px must use `travel(t, x0, x1, {f0, f1, ground, scale,
facing, extra})` from the rig — its gait phase derives from distance travelled, so feet never slide.
When `x` is computed by hand (kf keys, orbits, piecewise moves), pass
`walkPhase(x, xStartX, scale)` as the phase instead of `t * k`. Never pass a hand-computed phase
(`t * k`) into `walkPose` for a moving character (see `references/traps.md` → Motion engine).
`<Hero>` already applies procedural `life()` (breathing, blinks) automatically — don't bake idle
motion into poses.

```bash
cd studio && npx tsc --noEmit
python scripts/camaudit.py <slug>     # camera frames must stay inside set bounds or they render black
```

Set backgrounds must overscan the canvas like the engine sets (`[-400,2400]×[-400,1500]` or more) — see
`references/traps.md` → camera black margins.

**Fake-3D multiplane style** (see `studio/src/episodes/fake3d/` and `interstate99/shots/layers.tsx` +
`common.tsx` `StoreStack`/`LotStack`/`HallStack`): instead of one flat `camT` group per shot, stack several
planes that share the same camera anchor but each has its own zoom `z`, via `depthT(cx, cy, s, z)`
(`engine/anim.ts`). Nearest planes get the largest `z` so they slide fastest on camera moves — that
parallax is what sells depth. Convention:

- **Plane order**: set shell/far dressing (z ≈ 0.85–0.95) → haze/midground (≈ 0.9–1.1) → characters
  (auto) → foreground occluders/dressing (≈ 1.2–1.5).
- **Auto depth**: never hand-pick `z` per shot. `layers.tsx` exports `zAt(worldY)` — converts a pose's
  ground-y to a plane zoom (far ≈ 0.9, near ≈ 1.45, clamped) — and `charZ(feetY(pose))` for character
  size/depth, calibrated so a character at the counter line lands at z ≈ 1.0. Pass `charFeet` to the
  stack components so each character can sit on its own plane.
- **Scene conversion pattern**: wrap the shot camera as `{cx, cy, s}` kf object; use `StoreStack` /
  `LotStack` / `HallStack` (or manual `DG` planes for one-offs) instead of a bare `camT` group; keep
  screen-space siblings (Say bubbles, Tag, NoteCard, DreadPulse) **outside** the camera groups —
  `scrZ` (not `scr`) computes their tail-tip projection on the speaker's plane.
- **Occlusion is automatic per character**: the stacks sort `charFeet` by `charZ` before drawing, so a
  nearer character always overlaps a farther one regardless of array order. Caller-supplied `mid` /
  `air` / `counter` nodes are NOT sorted — place them in far→near JSX order yourself.
- **DOF blur is automatic**: `dofBlur(z, focusZ)` blurs planes away from the focus plane (engine
  `blur3/6/10` filters); stacks default `focusZ` to the character plane and `dof={false}` disables it.
  Characters on their own `charZ` planes blur too when they stand well behind/ahead of the focus.
- **Documents/inserts** (contract pages, ledger cards, memory vignettes) stay flat — they are meant to
  read as flat paper. Characters inside them still get `charZ`.

**Blocking continuity rules** (user-report traps — see `references/traps.md`):

- **Everyone present stays rendered.** A close-up is a camera move, not a cut to an empty room: keep
  every character who is physically in the scene in `chars`, even if they land at the frame edge or
  partially out of frame. Never drop a present character just because the shot focuses someone else.
- **Characters must enter through a door.** Nobody pops into frame mid-scene — entrances/exits go
  through a door, window, or edge of frame with a walk cycle (`travel`), then settle into position.
- **Imagined/memory beats get the `Flashback` wrapper** (sepia + desaturate + vignette + film weave,
  in `common.tsx`) so the viewer reads them as "in their head", not real time — otherwise imagined
  characters look like continuity errors.
- **Cinematic accents** (all screen/world-space, keep Say/Tag outside): `FocusDim` (radial edge dim,
  draw after stacks), `shake(t, from, len, amp)` added to `cam.cx/cy` on impact beats, `DreadPulse` for
  dread. Use sparingly — one accent per beat.
- **Camera angle variety.** Every shot must have camera motion or angle changes. Avoid static shots —
  pan, zoom, or change perspective every few seconds to keep viewers engaged. Long static shots are
  a trap; if a shot lasts >5 seconds, it must have some camera movement (dolly, push, pull, or orbit).

### 5. Storyboard render on GitHub Actions

Commit the shot files (`episode.json`, `shots.tsx`, `index.tsx`, `timeline.json`, `plan.json`) and push to
trigger a storyboard render on GitHub Actions. The workflow splits the timeline into chunks and renders
still frames in parallel (multi-threaded) to generate a storyboard. This runs on CI — never locally,
as local machines are too weak for this workload. Storyboard is **one image per scene**: add
`scenes.json` (`{scenes:[{id, file, from, to, key}]}`, `key` = representative shot id) to the episode
dir; each scene renders the middle frame of its key shot (`scene-<id>.png`). Without `scenes.json`
the workflow falls back to one image per shot.

**Agent must wait for render automatically** — after pushing, run `ci_wait.py <slug>` to poll until the
GitHub Actions render completes, then auto-fetch the artifact. Do not ask the user to wait or manually check the render status.

```bash
cd studio && python ../scripts/ci_wait.py <slug>   # poll until render completes, then auto-fetch
```

The script will wait for the render to complete and automatically download the storyboard artifact to
`studio/out/<slug>/ci/storyboard/`.

Review the storyboard images in `studio/out/<slug>/ci/storyboard/`. Check:
- Camera angle variety (continuous changes, no long static shots)
- Character blocking and continuity
- Scene composition and depth
- Overall visual quality

If the storyboard needs fixes:
1. Adjust the shots code (`shots/p{n}c{m}.tsx`)
2. Commit and push again
3. Run `ci_wait.py <slug>` to wait for the new render
4. Review the downloaded storyboard again

Repeat this loop until the storyboard meets quality standards. Then **pause and show the storyboard to the
user**. Wait for their approval:
- If they say OK → proceed to Step 6 (Sound)
- If they request changes → apply their feedback and repeat the storyboard loop

### 6. Sound

Read `references/sound.md`. Add `sound` to `episode.json`: clips (prompt and length), one event per visible
action cued to its shot, ambiences, music bed, levels. Reuse `library/sfx/` clips verbatim (same name + prompt +
seconds) to spend $0 — check first:

```bash
cd studio && python ../scripts/sfx.py <slug> --dry
python ../scripts/sfx.py <slug>
python ../scripts/mixcheck.py <slug>   # no sound event within 3 dB of a spoken line
```

Cues are shot ids (`P1S3`, `P1S3+2`), frames (`f:46`) and seconds (`s:1.5`) — there is no `words.json`, so cue
on shot boundaries or fixed offsets, not on individual words.

### 7. Final video render on GitHub Actions and hand over

After storyboard approval and sound design, render the final video on CI — push to `main` or dispatch
`.github/workflows/render-what-if.yml` with the slug. Commit `episode.json`, `shots.tsx`, `index.tsx`,
`timeline.json` and `plan.json` under the episode dir; `public/` audio stays gitignored. The workflow
renders silent chunks in parallel and uploads `what-if-<slug>-video` + `what-if-<slug>` artifacts — see
"Rendering on GitHub Actions" below for the fetch + audio-mux recipe.

**After pushing, stop.** The render takes tens of minutes — end the turn and wait for the user to say the
GitHub render is done before fetching artifacts or muxing audio.

## Rendering on GitHub Actions

**All renders — video and stills/images — happen here, never on the local machine.** `.github/workflows/render-what-if.yml` renders the video on GitHub-hosted runners; push to `main` or dispatch
it with a slug. The workflow is **video-only**: it never calls the voice or sound APIs, so it costs no quota or
credits. It produces a **silent** `<slug>-final.mp4` plus `report.json` as artifacts; mux the voice/sfx/music
stems onto it locally afterwards.

How it works: a `plan` job reads `timeline.json`'s `total` frames and splits into ~320-frame chunks (cap 20);
a `render` matrix job runs `npx remotion render --frames=start-end` per chunk in parallel; a `join` job
concatenates the parts with ffmpeg and runs `master.py <slug> --skip-render` (silent renders skip loudnorm). A
concurrency group cancels stale runs on re-push. Use Python 3.12 in CI — 3.9 is unavailable on current Ubuntu
runner images.

Fetch the artifacts with `python scripts/ci_fetch.py <slug>` (or `ci_wait.py <slug>` to poll until the HEAD
render finishes, then auto-fetch). `what-if-<slug>-video` holds the silent `<slug>-final.mp4`;
`what-if-<slug>` holds `report.json`. The artifact API needs a token even on public repos — `ci_fetch.py`
handles that with aria2 multi-connection ranges (fast) or curl.

**Finishing the audio locally — one command, no loudnorm iteration** (the summed stems can clip, so the
limiter is required):

```bash
cd studio
ffmpeg -i out/<slug>/ci/video/<slug>-final.mp4 \
  -i public/<slug>/voice.wav -i public/<slug>/sfx.wav -i public/<slug>/music.wav \
  -filter_complex "[1:a]volume=<voiceVol>[v];[2:a]volume=<sfxVol>[s];[3:a]volume=<musicVol>[m];[v][s][m]amix=inputs=3:duration=longest:normalize=0,alimiter=limit=0.7[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -movflags +faststart \
  out/<slug>/<slug>-final.mp4
```

(`<voiceVol>`/`<sfxVol>`/`<musicVol>` are `audio.*Vol` in `timeline.json`.) Skip stems that don't exist.
Do **not** use `-shortest`. Result lands around -15 to -16 LUFS; only run `master.py <slug> --skip-render`
for a true -14 LUFS pass if asked.

## Where an episode lives

| Path | What |
|---|---|
| `script/<slug>/pageN.txt`, `speakers.json` | The user's script, split into pages, plus the quote/style spec |
| `studio/src/episodes/<slug>/plan.json` | Shot list with cue text per shot (written by plan_srt.py) |
| `studio/src/episodes/<slug>/episode.json`, `timeline.json` | Episode metadata and shot timing (written by plan_srt.py; `sound` added by hand) |
| `studio/src/episodes/<slug>/shots/p{n}c{m}.tsx`, `shots.tsx`, `index.tsx` | The drawing: one component per scene, merged shot map |
| `studio/public/<slug>/voice_pN.wav`, `voice.wav`, `sfx.wav`, `music.wav` | Generated audio (gitignored) |
| `studio/out/<slug>/` | renders, costs.json, report.json, turns_pN.json |
| `I:\My Drive\audiovideo\audio\pageN.wav`, `caption\pageN.srt` | The hand-over folders: voice out, captions in |
| `studio/library/sfx/` | Every generated sound clip, shared by all episodes |
