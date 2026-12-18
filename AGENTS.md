# AGENTS.md

What If animation studio. A user-supplied story script + user-made SRT captions → a finished animated episode
(Remotion + SVG, Gemini TTS voice, ElevenLabs SFX). **Read `.devin/skills/what-if-animation/SKILL.md` first —
it is the pipeline and the rules** (mirrored at `.opencode/skills/what-if-animation/SKILL.md`; there is no
root `SKILL.md`). This file is the map and the command cheat-sheet; `references/` holds the per-step detail.

## Layout

- Skill — `.devin/skills/what-if-animation/SKILL.md` (pipeline: script pages → voice → user captions →
  plan_srt → shots → storyboard on CI (multi-threaded, loop until approved) → sound → CI render; storyboard
  pass required before final video) and the GitHub Actions render flow. Follow it in order.
- `references/` — look.md, kit.md, sound.md, voice.md, traps.md (read the one each step names).
- `scripts/` — pipeline scripts (Python 3.9+, numpy+Pillow; **no Whisper** — timing comes from the user's
  SRT): `voice_story.py` (multi-page stories), `plan_srt.py` (user-SRT planner — the only planner),
  `voice.py`, `plan_story.py`+`plan.py` (legacy short-episode flow), `sfx.py`, `mixcheck.py`,
  `camaudit.py`+`bordercheck.py` (camera/black-margin checks), `ci_fetch.py` (artifact download),
  `BipBipBip.py` (task-done chime — `ci_wait.py` rings it when the render lands),
  `master.py`, `wi.py` (shared helpers). Run studio-dependent scripts **from `studio/`**.
- `studio/` — the Remotion project (Node 18+): `src/engine/` (rig, kit, sets, ui), `src/episodes/<slug>/`
  (episode.json, plan.json, shots.tsx, index.tsx, shots/*.tsx, timeline.json), `public/<slug>/` (generated
  audio, gitignored), `out/<slug>/` (renders, costs.json, report.json), `library/sfx/` (SFX cache,
  committed).
- `script/<slug>/` — pageN.txt scripts + speakers.json (long-story format; `script.txt` at root is source text).
- `.github/workflows/render-what-if.yml` — CI render, video-only.

## Commands

```bash
cd studio
npx tsc --noEmit                                  # typecheck (always run after editing shots)
python ../scripts/camaudit.py <slug>             # audit camT bounds vs set coverage (run before push)
python ../scripts/sfx.py <slug> --dry             # list clips, show what's cached (no API spend)
python ../scripts/master.py <slug>                # legacy: local render + loudnorm — do NOT use for deliverables (renders go to CI)
python ../scripts/master.py <slug> --skip-render  # loudnorm/copy an already-rendered <slug>-raw.mp4
python ../scripts/ci_fetch.py <slug>              # download latest CI video artifact (aria2 x16, curl fallback)
python ../scripts/ci_wait.py <slug>               # poll until the HEAD render finishes, then auto-fetch it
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
  (`plan_story.py`+`plan.py` are legacy). **Delete everything in `I:\My Drive\audiovideo\audio\` first** —
  stale takes are removed outright, no backups; the folder must hold only this run's files. Then copy each
  `studio/public/<slug>/voice_pN.wav` to `I:\My Drive\audiovideo\audio\pageN.wav` and hand
  over. The user makes the SRT into `I:\My Drive\audiovideo\caption\` and replies; no word
  timestamps are produced at all (`voice_story.py` does not run Whisper).
  Once the SRT arrives, plan with `python scripts/plan_srt.py <slug> --srt-dir "I:/My Drive/audiovideo/caption"`
  (writes plan.json/timeline.json/episode.json from cue timings — do not correct user timings); thermos-run
  traps are in `references/traps.md` → "Captioned-story run".
- **Storyboard pass on CI is mandatory.** After writing shots, trigger a storyboard render on GitHub Actions
  with `render_type=storyboard` (multi-threaded still images, never local). Download with
  `python scripts/ci_fetch.py <slug>` and review the images in `studio/out/<slug>/ci/storyboard/`. Loop:
  adjust shots → commit/push → render storyboard → download → review until quality is met. Then pause and show
  the storyboard to the user. Wait for their approval: if OK, continue to sound; if changes requested, apply
  feedback and repeat the storyboard loop.
- **Continuous camera angle changes.** Never keep the camera angle fixed for long periods. Vary the camera
  continuously to keep the video engaging — change angles, zoom levels, or perspective every few seconds.
  Motivated camera moves (zoom/pan toward the subject) are preferred, but avoid static shots (>5 seconds).
- Speech bubbles for quoted dialogue: comic style, timed to word spans, tail on the speaker — pattern in
  `references/look.md` → On-screen text. Any border/box/cloud around text must auto-fit it via `wrapWords` +
  `textW` (`src/engine/ui.tsx`) — never hardcode box size for variable text.
- **Bug → trap, always.** Every defect found and fixed — by self-check, motion check, or user report at any
  review stage — gets one line in `references/traps.md` (matching section, or a new "<episode> review round N"
  section) BEFORE the fix counts as done. Format: symptom → root cause → prevention. Mandatory, not
  nice-to-have.

## Git & CI

- **All renders — video AND images/stills — run on GitHub Actions, never locally.** Push to `main` or
  `workflow_dispatch` with a slug; do not hand over anything produced by a local `remotion render`/`still`.
  (Throwaway dev sanity checks like the cast-sheet still are fine locally — they are not deliverables.)
  The workflow is video-only/silent — no API spend. It resolves the slug from the push diff (falls back to the most recently
  touched episode), splits `timeline.json` into ~320-frame jobs (cap 20), renders chunks in parallel, joins
  them, and uploads `what-if-<slug>-video` + `what-if-<slug>` artifacts. Concurrency group cancels stale runs.
- Must be committed for a render: `episode.json`, `shots.tsx`, `index.tsx`, `timeline.json`, `plan.json` under
  the episode dir (`words.json` is legacy — story episodes don't produce one). `public/` audio and `out/` are
  gitignored; `library/sfx/` IS committed (SFX cache).
- Artifact download needs a GitHub token even on public repos — `scripts/ci_fetch.py` handles token lookup
  (git credential), finds the latest successful run's `what-if-<slug>-video` artifact, and downloads it with
  aria2c 16-connection ranges (`winget install aria2.aria2`; falls back to curl). Finish audio locally afterwards —
  the ffmpeg amix recipe is in the skill → Rendering on GitHub Actions.
- `scripts/`, `references/`, `.devin/skills/` doc-only pushes still trigger a render of the latest episode; keep
  that in mind before pushing docs mid-render.

## Costs

- Voice: Gemini TTS free tier (~15 requests/day, one per episode/page batch). Keys by env name only:
  `GEMINI_API_KEY`, `_2`, `_3`.
- SFX: ElevenLabs credits, logged to `out/<slug>/costs.json`; reuse `library/sfx/` clips verbatim to spend $0.
  Keys: `ELEVENLABS_API_KEY`, `_2`. Never print or hardcode keys.
