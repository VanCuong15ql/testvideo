# Traps

Every one of these cost real time on the proof clip or the copy-paste run. Check the list before building a set, a
shot or a character.

## Drawing

- **Dark limbs vanish on dark sets.** Navy limbs on a navy wall disappeared. Limbs are light with a dark outline, or
  the body is dark and catches a rim light (look B, the hoodie) with the head the brightest thing.
- **Stair sides are one continuous piece:** a sawtooth top and a stringer board along the underside. Alternating
  fills per step read as stacked boxes.
- **Wall texture stays faint.** The `g3wall` filter at its set strength; stronger reads as mould.
- **Furniture needs legs and contact shadows.** Desks without legs floated; every standing thing gets an ellipse of
  shadow where it meets the floor.
- **Mid-ground characters must sit inside the crop** of every shot that uses the set, not just the wide.
- **LightVeil strength:** about 0.28 in a wide that must show the floor, 0.42 to 0.5 elsewhere. At 0.52 the first
  wide went so dark the floor vanished.
- **The raised hand is the near one.** With `yaw < 0` the far arm hides behind the hood: raise `armL`.
- **Over-the-shoulder needs a big foreground figure,** about a third of the frame, dark and blurred (`blur16`). A
  small one reads as a mistake.
- **Characters must stay ours.** Mo's first hat (a teal beanie with a yellow pom-pom) drifted toward a famous
  cartoon's; it became curly hair and headphones. Check every new look's silhouette on the cast sheet.
- **Props near a hand get read as the hand.** In copy-paste's top-down desk shot a ruler sat where the arm came in
  and read as a thin beige arm. Keep a clear space round hands, and scale an arm that enters an insert up hard (a
  sleeve 100 to 130 wide, the mitten at 4.5 to 5).
- **A prop in a hand is hand-sized.** Check it against the body *at that shot's camera zoom*: the sandglass run's
  S48 held an hourglass at `s=1.6` under a 1.75x zoom and it read nearly body-height. Held objects should be a
  fraction of the body (the rig is ~380 units tall at scale 1); bench-top hero props can be bigger because the
  camera is tighter or they are the subject.
- **Hands come from where the character is.** In an insert, the arm enters from the side of frame where that
  character stands in the neighbouring shots (the far side of the desk is the top of a top-down frame).
- **A big room's light holes must be small.** A LightVeil hole the size of the back wall lights it evenly and the
  room goes flat and grey; keep each hole about the size of its pool of light (the kitchen window: 430, not 720).
- **Nothing bright competes with the face.** A light-grey fridge was as bright as Pip's head; props sit a step
  darker than the character.
- **A blackout needs lights to switch off.** The rooftop's city has few lit windows by default; raise `cityLit`
  (about 2.5) or the sweep is invisible.
- **Long titles:** line 2 over about 20 characters needs `size` 88 to 100 to keep margins (more if you set a
  wider title face than the default).
- **Things that count must match the night.** A calendar's crosses, a clock, a pile that grows: the first demo of
  "skip sleep" showed nine crossed days on night one. Set the count per shot (`crossed={0}`).
- **Front-on sitting doesn't read.** Legs swing in the facing direction, so a seated figure facing camera looks like
  it's standing in front of the furniture. Seat characters in profile: thighs forward (`a` about 80), shins back
  down (`b` about -80), hips on the edge.
- **Focus rings scale with the camera.** At zoom 2 they fill the frame; wrap them in a `scale(0.4)` about the head.
- **Unique ids.** A set that draws gradients, masks or clip paths takes an `id` prop; give each shot its own (`sh4`),
  and a different one again if the same set renders twice in one frame (a blurred copy behind a close-up).
- **A hand can't touch the head.** The head is drawn after the arms, so a mitten raised to a temple or a mouth
  disappears behind it, and an arm raised beside the head reads as a wave. In a close-up, leave the rig's arms down
  and draw the arm yourself after the character: a sleeve path from off frame and a mitten at the prop, as the inserts
  in `episodes/copy-paste/shots.tsx` do (that's how the preview run fed Mo a slice and put a phone to Pip's ear). In a
  medium, act it with the head and a jolt instead.
- **A grade on a whole shot needs a screen-sized filter box.** Filter the outer group with `filterUnits="userSpaceOnUse"`
  and a 0..1920 x 0..1080 region: the default box is the content's, and sets draw far past the frame.
- **A colour grade lifts black.** The preview look's matrix turned a black screen navy; draw true black outside the
  graded group.

## Motion

- **Everything derives from the shot's clock `t`.** No `Math.random`, no state, no global frame inside a shot: a
  reversed or held segment must draw the same frame for the same `t`. Scatter with `rnd(seed, i)`.
- **Faces swap, they don't morph.** Use `faceAt` keys; `poseAt` holds the earlier face until its key lands.
- **A walk on stairs uses `hipGround`,** not `stepTop`, or the hips jump step by step.
- **Lands and catches** need the prop to follow the hand exactly: compute the hand with `toWorld(pose,
  joints(pose).armR.end)` and attach the prop there (the proof clip's catch).

## Sound

- **A pop on a word covers the word.** Land illustrative hits in the pause after their word (see `sound.md`).
- **Beds bury facts.** A rising hum under the science line masked it; beds under key lines stay low (0.1 to 0.15).
- **A hit's tail runs into the next word.** A 0.6 s beep after "Midnight" still sounded under "Skip": give short
  hits an `until` cue at the next shot. Time the picture's action into the pause too (the skip episode snaps awake
  about 10 frames into each skip shot, after the word).
- **Levelling is per stem.** `sfx.py` levels the whole effects stem, so lowering one event raises the rest.
- **mixcheck's windows are 0.4 s,** longer than most pauses, so a hit placed correctly in the 0.3 s after a word
  still gets flagged with it. When a flag sits on a word's last syllable, check that word in 0.1 s windows before
  moving anything: a fricative tail ("face", "catch") under a bed or a hit that follows it is not a covered word.

## Pipeline

- **No image passes.** `stills.mjs`, `board.py` and `motiongrid.py` were removed — stills cost render time and
  couldn't be reviewed anyway. The pre-push checks are `tsc --noEmit` + `camaudit.py <slug>`; everything visual
  is reviewed on the CI-rendered video.
- **Never cut to an empty frame.** Whatever a shot builds, something is already on at its first frame (start a pop at
  `t + 3`, not `t - 1`).
- **plan.py lists only audio that exists:** a missing `staticFile` fails the render.
- **Cue words can't contain a hyphen or a plus:** cue the next word, or use `s:` / `f:`.
- **Google Fonts need a connection** at render time. Set a local title face in `studio.config.ts` to work offline.
- **Windows:** `master.py` calls `npx.cmd`; Remotion downloads its own headless Chrome on the first render (about
  110 MB, once).
- **Costs:** the voice is Gemini TTS free tier (quota, not credits — one request per episode, ~15/day); sound
  clips move only the ElevenLabs account counter, which can lag. Re-read it before reporting.
- **Remotion Studio can't drag these shots around:** they're computed from the timeline, so retime in
  `episode.json` and re-run `plan.py`.
- **master.py's loudnorm pass needs an audio stream.** On a silent render it crashed parsing empty ffmpeg JSON;
  it now detects missing audio and copy-throughs to `-final.mp4` with `"silent": true` in the report. For a silent
  CI pass use `master.py <slug> --skip-render` after concatenating the chunks yourself.
- **setup-python 3.9 is gone from the current Ubuntu runner image** ("version '3.9' was not found for Ubuntu
  26.04"). Pin `python-version: '3.12'` in workflows.
- **Render time scales with frames, not story length.** A 15-25 s episode is ~700 frames; the sandglass story ran
  ~6 minutes / 11,422 frames and took ~100 min on one runner. The CI workflow splits `timeline.json`'s `total` into
  up to 32 `--frames` chunks on parallel jobs and ffmpeg-concatenates them — keep that structure for long episodes
  (30-60 minute videos need the full 32).
- **Concat chunks with `-c copy`,** not re-encode: same renderer settings mean identical streams, and re-encoding
  1080p for minutes costs more than the render saved.
- **ci_wait.py only fetched the video artifact,** so a successful storyboard run "failed" at the fetch step
  (`what-if-<slug>-video` not in run). Symptom → root cause → prevention: ci_wait now falls back to
  `ci_fetch.py <slug> --type storyboard` when the video artifact is absent.

## Captioned-story run (thermos, ~300 s, 83 shots)

Everything the first long captioned episode taught. Most of these only show up at video-review time, not in
code review — check them deliberately.

- **Never wrap `Hero` in a transform `<g>`.** `pose.x/y/scale` already IS the world transform; a
  `<g transform="translate(X Y) scale(S)">` around it draws the character at ~2x position and ~2x size —
  off-screen or giant. This hid Minh Anh for three whole shots and broke ~15 shots across the episode before
  anyone noticed (stills "passed" because we only checked for black frames). If you need opacity or a beat,
  use `<g opacity>` with NO transform, or fold the motion into the pose (`x`, `y`, `scale` are all animatable).
  Grep for it before shipping: `grep -n -B3 "Hero look" shots/*.tsx` and check every `translate(` above a Hero.
- **Held props must touch the hand.** A thermos placed at a hand-*ish* offset always reads as floating. Anchor
  it to the rig's own joints: `joints(pose)` → arm `.end` is the wrist; see `handWorld`/`HeldThermos` in
  `episodes/thermos/shots/common.tsx`. Animate the arm pose, not the prop's position, when the character lifts
  or drinks — the prop follows for free.
- **Draw order hides desks.** A desk drawn before the character is covered by their body — "đặt phịch xuống
  bàn" showed nothing because the desk was behind the torso AND the thermos fell 100+ px above the desktop.
  Draw set dressing that sits in front of a seated character AFTER the Hero, and land props on the surface
  (y = tabletop - half prop height), then confirm the camera's bottom edge actually frames it.
- **Speech bubbles: measure wider than you think.** Vietnamese glyphs are wide; `cw = fs * 0.52` let text spill
  out of the rounded rect. Use `fs * 0.62` per char and ~`fs * 1.5` horizontal padding in `Say` — and check a
  long line on the video, not just short ones.
- **Chat/log UI across shots:** each shot's `t` restarts at 0, so a `spring(t - m.at)` replays every old message.
  `ChatScreen` takes `live={n}` = how many trailing messages animate this shot; everything before renders
  instantly. Same rule for any accumulating UI (inventory, score, subtitles).
- **Expression callouts are icons, not text.** "tinh nghịch!" / "cau mày!" read as lazy — use `IconTag`
  (react-icons badge) for mood cues; keep `Tag`/text only for information (names, signs, units).
- **Leaning pose arm order:** rig default now puts the same-side arm behind the body when `yaw > 0` (lean right).
  When adding a lean via raw `yaw` (not `turnPose`), check which arm should hide and set `armBack` explicitly.
- **"Focus on X" means remove everyone else.** A script beat like "Khải nheo mắt nhìn bạn rồi nhìn sang Minh
  Anh" wants a tight `camT` on Khải alone — don't leave the other two in frame "for context".
- **SFX level:** ~25 event gains summed loud enough to fight the voice even after mixcheck's 3 dB flags were
  accepted. For long episodes start lower (`sfx_lu` ≈ -7, event gains ≈ 0.6x) — you can always raise, never
  un-clip a delivered mix.
- **Review flow:** user watches the final video and lists fixes → fix → push to CI → mux audio → user reviews
  the new video. The CI render is cheap; the review loop is the gate.

## Rig & set changes from the thermos review round 2

- **Limb thickness is global now.** `Look.bulk` defaults to 1.15 for every character (present and future) — only
  override in a look when someone should be thinner/thicker than the house style. Don't hardcode bulk in shots.
- **`bust: true` = female silhouette, and the narrow shoulder is BODY geometry, not joints.** `Hero` draws
  `TORSO_BUST_D` (shoulder line ±36 vs male ±46, hourglass bust, pinched waist) plus a narrower collar. Arm joints
  use `SHOULDER_BUST_X` (`SHOULDER.x (same as male)`) — do NOT confuse joint `shX` with the visible shoulder line; narrowing
  `shX` only moves where arms attach. `handWorld`/prop helpers take `shX` — pass `SHOULDER_BUST_X` for bust
  characters. To slim shoulders further, edit `TORSO_BUST_D` top edge, not the constant.
- **Time of day is a set prop, not a grade.** `Classroom` accepts `time: 'dusk' | 'morning' | 'day' | 'night'`
  — it swaps the window-sky gradient, sun-pool colour/opacity and ceiling-panel glow. A "morning" scene graded
  dusk reads as a mistake; pick the prop that matches the script's stated time BEFORE judging brightness.
  Same rule for any new set: give it a `time`/`light` prop instead of one baked look.
- **Shared UI lives in `engine/ui.tsx`:** `Say` (comic bubble, sized for Vietnamese — `fs * 0.62`/char),
  `ChatScreen` + `ChatMsg` (`live={n}` = trailing messages that animate; older ones render instantly because
  shot `t` restarts), `IconTag` + `IC` (expression icons from react-icons, not text). `handWorld` is in `rig.tsx`.
  Reuse these — don't copy them into an episode's `common.tsx`.
- **Set dressing order:** anything a character sits behind/inside (desks, sills) draws AFTER the Hero or it is
  hidden by the body; land props on surfaces (top - half height) and confirm the camera frame includes them.
- **Text inside frames must auto-fit — never hand-size a pill to a string.** `FONT.ui` is monospace
  (Fragment Mono, ~0.6em per glyph), so `Tag`, `HudChip`, `Toast`, `FloatLabel`, chat bubbles etc. must measure
  `len * fontSize * ~0.6` (monospace) or `~0.58-0.62` (proportional 'Segoe Print') and derive the frame width from
  it; a `w` prop is a MINIMUM, not the size. Vietnamese diacritics are wide — measure `chars`, not `bytes`.
  If text would clip the screen edge, shrink `fontSize` instead of widening past the frame.

## rules episode review round 1 (camera black margins)

- **Zoom below 1.0 or a `cx`/`cy` pushed past the world edge shows the episode bg as black bars.** Sets draw
  inside the 1920×1080 world only; `camT(cx, cy, s)` shows world `cx ± 960/s` × `cy ± 540/s`, so any part of
  that rect outside `[0,1920]×[0,1080]` is bare `#0E0C1E`. ~15 shots shipped with `s` floors of 0.8–0.98 or pans
  leading action past the edge (P4S10, P4S14–16, P4S18, P4S23, P4S28…). Stills passed because the check only
  looked for fully-black frames. Rule: keep `s ≥ ~1.0` for wides and clamp `cx ∈ [960/s, 1920-960/s]`,
  `cy ∈ [540/s, 1080-540/s]`; if the action genuinely travels further, the set or the blocking is wrong, not
  the camera. Verify by rendering the shot's FIRST and LAST frame at the extreme `t`, not just mid-shot.

## rules episode review round 2 (elbow direction)

- **`facing: -1` used to leave arm angles unmirrored — elbows bent backward.** In `joints()`, legs took
  `dir = pose.facing` but arms took `dir = s` (side only), so every `facing: -1` pose (40 in rules: walk-left
  and turned shots) had forearm flexion pointing away from the walk direction. Fixed: arm dir is now
  `s * pose.facing` — `facing: 1` is bit-identical, `-1` mirrors arm kinematics like the legs/shoes already did.
  `handWorld`/held props follow automatically since they read `joints()`. When authoring arm poses, think in
  the character's facing space (positive `a`/`b` = toward `facing`), same convention as legs.

## Emotion-props run (~663 s, 191 shots, 6 pages)

- **`camT` args must be literal numbers for camaudit.** Expressions like `L.x - 60`, `cam.cx`, `ex + 40`
  make the audit report "nonliteral cam" and skip the shot entirely — black margins then ship unseen.
  Either inline the numbers in the `camT(...)` call or accept the shot is unaudited; prefer inlining.
- **Mass-generated scene files share one typo class.** Writing ~20 files in one pass produced 60+ copies of
  `s: kf(t, [[...]]) };` with an extra `)` — one `sed`-style pass (`]])) };` → `]]) };`) fixed all of them.
  When a syntax error repeats at the same column across many files, grep the pattern once and fix globally
  before reading them one by one.
- **Component helpers defined AFTER first use still work** (function-body evaluation), but `const` position
  tables used in the same component must be declared before the pose that reads them — `COACH_P` used before
  its `const` is a TDZ error tsc catches; keep position consts at file top.
- **`walkPose(x, phase, ground, scale, extra, facing)`** — ground is a y-coordinate (feet baseline ~1000–1100
  on these sets), not a pose field; passing `(t, x, y, s, 'right')` type-errors immediately.

## cartoon3d port (route993dtoon pilot)

- **`@remotion/three` `<ThreeCanvas>` + `@react-three/postprocessing` `<EffectComposer>` renders a fully
  transparent canvas under `remotion still`/`render` — uniform page background, no error.** ThreeCanvas sets
  `frameloop="never"` while rendering and advances frames manually; the composer's effect chain never got a
  tick, so nothing reached the screen (bare scene without composer rendered fine — that is how it was
  isolated). Fix: use plain R3F `<Canvas>` (default `frameloop="always"`) inside the composition, exactly like
  `Route993D.tsx` does; the composer then renders every rAF and stills come out correct. If a future Remotion
  bump fixes ThreeCanvas+composer, re-test before switching back — verify with one `remotion still`, not
  just typecheck.
- **CI renders by episode slug, not composition id.** `render-what-if.yml` reads
  `studio/src/episodes/<slug>/episode.json → id` and `timeline.json → total`; a composition registered only
  in `Root.tsx` never renders on CI. Every renderable scene needs an episode dir stub even if it has no
  audio/shots (see `route993dtoon/`).

## Motion engine (life layer + travel)

- **Characters read as statues/slides when poses are authored sparse.** `poseAt`/`idle` only
  interpolate keyed limb angles — `blink` fired only at `faceAt` expression changes, `sway`/`headTilt`
  defaulted to 0, and "walks" were either `kf`-slides of a standing pose (moonwalk) or `walkPose`
  driven by `t * speed` while `x` ran on `kf` ease (foot sliding). Fixes shipped: `<Hero>` now applies
  `life(pose, t, seed)` automatically from the `ShotClock` context (breathing, weight shift, seeded
  blinks; `pose.life: 0` or `|spin|>0.01` opts out), and `travel(t, x0, x1, {f0,f1,ground,...})`
  returns a full walk-then-stand Pose with gait phase derived from distance. Rule: horizontal moves
  > ~40 px go through `travel()`, never bare `kf` on `x`. When reviewing, check feet vs ground speed
  on any walking shot — phase must come from distance, not time.
- **The slide came back in interstate99.** The fake-3D port copied highway99's
  `walkPose(kf(t, [[0,x0],[len,x1]], ease), t * k, ...)` calls verbatim — eased `x` + linear-time
  phase = foot sliding. When porting or converting scenes, `grep walkPose(` and convert every
  horizontal mover to `travel(t, x0, x1, {f0, f1, ground, scale, facing, extra})`.
- **Repo-wide sweep done; `walkPhase` covers hand-driven x.** Every episode's `walkPose` call was
  audited: movers now use `travel()` or `walkPhase(x, xStart, scale)` (phase = distance/stride·π,
  exported from the rig). Ellipse/orbit walkers (`stepback` dancers, loop demos) integrate arc
  length numerically (`ellArc` in `stepback/shots/p1c4.tsx`) — same rule: phase ∝ distance, never t.
  Legit exceptions: `walkPose` with constant `x` (in-place stepping, frozen mid-step beats) and
  phases already derived from position (`mx * k`, `|x - x0| / stride * π`).

## fake3d review round 1

- **Characters jitter constantly while walking (`travel`/`walkPose`).** `<Hero>` seeded `life()`
  from `pose.x/y` — but a walking pose changes x (and y via the gait bounce) every frame, so the
  breathing/blink seed re-rolled per frame and the "life" layer became noise. Fix: seed from the
  component instance (`useId` hash) — stable per character, still decorrelated between characters.
  Rule: never derive per-frame animation seeds from pose position; poses move, seeds must not.
- **Walk-cycle elbows bent forward, idle elbows angled inward.** `walkPose` gave both arms a
  positive `b` — forearms pumped forward every step. And `basePose`/`turnPose` used `b: -8/-10`,
  so hanging arms kept `a2 = a+b ≈ +2` (forearm still slightly forward/inward). The genre
  convention is joints bend BACKWARD like knees (`b` negative, large enough that `a2 < 0`):
  `basePose`/`turnPose` now `b: -20` (forearm ~10° behind vertical), `walkPose` `b: -(20+14|s|)`.
  Rule: for a relaxed arm, `a2 = a + b` should land near 0 or negative — check elbow direction
  on every walk/idle review, `b` sign AND magnitude both matter.
- **Elbows look inward only on `facing: -1` characters.** `armRBack` (which arm draws in front
  of the torso) defaulted to `pose.yaw > 0` and ignored `facing` — limb angles mirror via
  `dir = s·facing` but draw order didn't, so the near arm stayed on the wrong side. Fix:
  default is now `(yaw > 0) !== (facing < 0)` — bit-identical for facing:1, mirrored for -1.
  Rule: anything in Hero keyed off facing/yaw must be checked for mirror symmetry — geometry
  mirroring without draw-order mirroring reads as broken elbows.
- **Walk cycle: rear arm's elbow bends the wrong way.** `walkPose` gave BOTH arms the same
  negative `b`, but `b` is applied before the per-side mirror (`dir = s*facing` in `joints()`),
  so one sign flexes the two elbows opposite ways in world space — armL looked right, armR
  (the rear arm) hyperextended. Fix: `armR.b` is now POSITIVE `+(20+14|s|)` while `armL.b` stays
  negative — mirrored bend, same anatomical flexion. Rule: any pose field consumed through a
  mirrored `dir` must be checked per-side — a shared sign is only correct for ONE side.
- **Rear arm must draw behind the legs, not just the torso.** During a stride the back arm
  swings past the legs; drawing it between legs and torso left it overlapping the shins/feet.
  Draw order is now rear arm → legs → torso → front arm. Rule: "behind body" means behind ALL
  body parts on that depth layer, including limbs.

## interstate99 review round 2 (blocking continuity + cine effects)

- **Characters vanished on close-ups.** Shot/reverse-shot convention dropped the off-screen
  party from `chars` entirely, so Caleb/cops "disappeared" mid-scene. Fix: every character
  physically present stays in `chars` — the camera zoom does the singling-out, not deletion.
  Prevention: when writing a tight shot, copy the room's full cast and let `charZ`/frame edge
  handle visibility.
- **Rainman popped into frame mid-store.** He spawned at x≈1180 already inside instead of
  entering through the storefront door (world x≈1180–1320). Fix: `travel` starts AT the door
  and walks in. Prevention: any character first appearing in a room needs an entrance beat —
  door/window/edge + walk cycle — never a mid-frame materialize.
- **Imagined rule vignettes read as real scenes.** The Rule 1–3 vignettes (incl. Rainman) looked
  identical to present-time footage, so the yellow stranger seemed to appear out of nowhere.
  Fix: wrap imagined/memory beats in `Flashback` (sepia + weave + vignette). Prevention: any
  "what the rule looks like" or flashback insert MUST carry the imagined treatment.
- **Char occlusion depended on array order.** `charFeet.map` drew in caller order, so a nearer
  character listed first got covered by a farther one. Fix: stacks now sort by `charZ`
  ascending (far → near) before drawing. Caller `mid`/`air`/`counter` nodes are still manual —
  place them far→near in JSX order.

## mirror-mother review round 1 (leg poses, storyboard size)

- **Seated / kneeling legs folded upward and floated.** `leg.a/b` is measured from straight down
  with `a+b = 180` pointing up, so `a: 82, b: 104` put Willa's shin in the air and June's
  `a: 66, b: 118` stuck a bent leg out sideways. Hips also sat at standing height, and `Hero`
  draws its shadow at `y + 140*scale + 10`. Fix: sitting on the floor = thigh forward-up
  (`a≈112-118`) + shin down-forward (`a+b≈24`), hip lowered to the floor, `shadow={0}` and a
  manual ground ellipse; kneeling = thigh forward-down (`a≈24-36`) + shin folded flat backward
  (`a+b≈-90`), hip raised to knee height. Prevention: compute `mid`/`end` from
  `a` and `a+b` before choosing leg keys; check the storyboard still for feet touching the floor.
- **Storyboard had one image per shot (128 images), too many to review.** Fix: the storyboard
  job renders one middle frame per scene when `src/episodes/<slug>/scenes.json` exists
  (`{scenes:[{id,file,from,to,key}]}`, `key` = representative shot id) — `scene-<id>.png`;
  per-shot fallback kept for episodes without the file. Prevention: every new episode with
  many shots gets `scenes.json` alongside `plan.json`.
- **Storyboard still hung forever on scene 1.3.** A bulk regex replaced `<Hero look={K.WILLA} ...>`
  everywhere, including inside the new `Willa` wrapper, so `Willa` rendered itself — infinite
  recursion, Remotion waited until timeout (33 s, then 123 s). Fix: restore `<Hero ...>` inside
  the helper. Prevention: after a bulk replace, `grep -n` the helper definitions for self-calls;
  tsc does not catch JSX recursion.
