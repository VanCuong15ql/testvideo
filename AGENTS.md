# AGENTS.md

What If animation studio. One topic line → a finished animated episode (Remotion + SVG, Gemini TTS voice,
ElevenLabs SFX). **Read `SKILL.md` first — it is the pipeline and the rules.** This file is the map and the
command cheat-sheet; `references/` holds the per-step detail.

## Layout

- `SKILL.md` — the pipeline (script → voice → shot list → shots → animate → sound → master; stills are a
  spot-check tool, not a gate) and the GitHub Actions render flow. Follow it in order.
- `references/` — formula.md, look.md, kit.md, sound.md, voice.md, traps.md (read the one each step names).
- `scripts/` — pipeline scripts (Python 3.9+, numpy+Pillow, Whisper for word times): `voice.py`, `voice_story.py`
  (multi-page stories), `plan_srt.py` (user-SRT planner — the story pipeline), `plan_story.py`+`plan.py` (legacy), `stills.mjs`, `board.py`, `sfx.py`, `mixcheck.py`,
  `camaudit.py`+`bordercheck.py` (camera/black-margin checks), `ci_fetch.py` (artifact download),
  `motiongrid.py`, `master.py`, `wi.py` (shared helpers). Run studio-dependent scripts **from `studio/`**.
- `studio/` — the Remotion project (Node 18+): `src/engine/` (rig, kit, sets, ui), `src/episodes/<slug>/`
  (episode.json, shots.tsx, index.tsx, shots/*.tsx, timeline.json, words.json), `public/<slug>/` (generated
  audio, gitignored), `out/<slug>/` (stills, storyboard.jpg, renders, report.json), `library/sfx/` (SFX cache,
  committed).
- `script/<slug>/` — pageN.txt scripts + speakers.json (long-story format; `script.txt` at root is source text).
- `.github/workflows/render-what-if.yml` — CI render, video-only.

## Commands

```bash
cd studio
npx tsc --noEmit                                  # typecheck (always run after editing shots)
node ../scripts/stills.mjs <slug> <shot ids>     # spot-check stills -> out/<slug>/board/ (optional)
node ../scripts/stills.mjs <slug> --frames 700 745 # arbitrary frames of the main comp -> out/<slug>/frames/
python ../scripts/camaudit.py rules              # audit camT bounds vs set coverage (run before push)
python ../scripts/sfx.py <slug> --dry             # list clips, show what's cached (no API spend)
python ../scripts/master.py <slug>                # local render + loudnorm to -14 LUFS
python ../scripts/master.py <slug> --skip-render  # loudnorm/copy an already-rendered <slug>-raw.mp4
python ../scripts/ci_fetch.py <slug>              # download latest CI video artifact (aria2 x16, curl fallback)
```

## Conventions

- Episodes are `studio/src/episodes/<slug>/`, registered in `src/episodes/index.ts`; audio in
  `studio/public/<slug>/`, output in `studio/out/<slug>/`.
- Shot components are pure functions of shot-clock `t` (frames); camera via `camT(cx, cy, zoom)` maps
  world → 1920×1080 screen space. Anything that must not inherit the camera (speech bubbles, letterbox,
  full-frame UI) renders as a sibling **after** the `camT` group — see `Say` in
  `src/episodes/drawings/shots/common.tsx`.
- The character rig (`src/engine/rig.tsx`) is shared by every episode — API changes affect all of them;
  check the cast sheet (`npx remotion still src/index.ts Cast out/cast.png`) after look changes.
- Long-story episodes split the script into `script/<slug>/pageN.txt`, voice per page with
  `voice_story.py`, then **stop for the user's own captions** — this is the only story flow
  (`plan_story.py`+`plan.py` are legacy). **Clean `I:\My Drive\audiovideo\audio\` first** (remove stale
  takes), copy each `studio/public/<slug>/voice_pN.wav` to `I:\My Drive\audiovideo\audio\pageN.wav` and hand
  over. The user makes the SRT into `I:\My Drive\audiovideo\caption\` and replies; word
  timestamps/`plan_story.py` are not needed for that flow. `voice_story.py` accepts `"language"` in
  `speakers.json` for Whisper (e.g. `"vi"`).
  Once the SRT arrives, plan with `python scripts/plan_srt.py <slug> --srt-dir "I:/My Drive/audiovideo/caption"`
  (writes plan.json/timeline.json/episode.json from cue timings — do not correct user timings); thermos-run
  traps are in `references/traps.md` → "Captioned-story run".
  **No full-board pass:** stills are spot-checks for risky shots only — long episodes go straight to the CI
  render and get reviewed on the video. `board.py` still writes `storyboard_p{n}.jpg` per page + combined
  `storyboard.jpg` if you do build one. Before pushing, run `scripts/camaudit.py <slug>` — camera frames that
  exceed set bounds render as black margins (see `references/traps.md` → rules review round 1).
- Speech bubbles for quoted dialogue: comic style, timed to word spans, tail on the speaker — pattern in
  `references/look.md` → On-screen text. Any border/box/cloud around text must auto-fit it via `wrapWords` +
  `textW` (`src/engine/ui.tsx`) — never hardcode box size for variable text.
- **Bug → trap, always.** Every defect found and fixed — by self-check, motion check, or user report at any
  review stage — gets one line in `references/traps.md` (matching section, or a new "<episode> review round N"
  section) BEFORE the fix counts as done. Format: symptom → root cause → prevention. Mandatory, not
  nice-to-have.

## Git & CI

- Video renders on GitHub Actions only (push to `main` or `workflow_dispatch` with a slug). The workflow is
  video-only/silent — no API spend. It resolves the slug from the push diff (falls back to the most recently
  touched episode), splits `timeline.json` into ~320-frame jobs (cap 20), renders chunks in parallel, joins
  them, and uploads `what-if-<slug>-video` + `what-if-<slug>` artifacts. Concurrency group cancels stale runs.
- Must be committed for a render: `episode.json`, `shots.tsx`, `index.tsx`, `timeline.json`, `words.json` under
  the episode dir. `public/` audio and `out/` are gitignored; `library/sfx/` IS committed (SFX cache).
- Artifact download needs a GitHub token even on public repos — `scripts/ci_fetch.py` handles token lookup
  (git credential), finds the latest successful run's `what-if-<slug>-video` artifact, and downloads it with
  aria2c 16-connection ranges (`winget install aria2.aria2`; falls back to curl). Finish audio locally afterwards —
  the ffmpeg amix recipe is in SKILL.md → Rendering on GitHub Actions.
- `scripts/`, `references/`, `SKILL.md` doc-only pushes still trigger a render of the latest episode; keep
  that in mind before pushing docs mid-render.

## Costs

- Voice: Gemini TTS free tier (~15 requests/day, one per episode/page batch). Keys by env name only:
  `GEMINI_API_KEY`, `_2`, `_3`.
- SFX: ElevenLabs credits, logged to `out/<slug>/costs.json`; reuse `library/sfx/` clips verbatim to spend $0.
  Keys: `ELEVENLABS_API_KEY`, `_2`. Never print or hardcode keys.
