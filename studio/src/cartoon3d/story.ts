// Timeline + camera grammar for the Route 99 gas-station handover scene (450 f @ 30 fps = 15 s, 4 shots).
// Same camera language as the bridge short: hard cuts on big reframes, symmetric smootherstep glides,
// push-in creep on holds, 7-frame sign-flipping impact kicks, per-shot DOF. All times in frames.
import { V } from "./geo";

export const FPS = 30;
export const TOTAL = 450;
export type V3 = [number, number, number];
export { V };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 120, light: "night" },     // wide: counter, Caleb behind, Arthur pushing the ledger
  { id: 2, a: 120, b: 255, light: "night" },   // closer two-shot: ledger push -> warning -> Arthur turns
  { id: 3, a: 255, b: 360, light: "night" },   // Arthur crosses to the door, neon + truck through the glass
  { id: 4, a: 360, b: TOTAL, light: "night" }, // Caleb alone with the ledger, slump
];
/** crossfades (frames) at place/time changes — none for this single-set scene */
export const XFADE: Record<number, number> = {};
export const FLASH_AT = -1;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a crossfade */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** zoom push (camera stays put): tan(fov/2) shrinks by k */
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

// ---- framings (f -> camera), ported from the Route993D blocking, dressed in the bridge grammar ----
// shot 1 (0-4 s): wide of the counter — Caleb behind it, Arthur at the customer side
const S1a = (f: number) => dolly([2.7, 1.75, 2.5], [-0.4, 1.1, -1.3], pushK(f, 0, 0.0022), { fov: 44 });
// shot 2 (4-8.5 s): closer two-shot on the ledger push + warning
const S2a = (f: number) => dolly([-1.5, 1.55, -0.6], [-0.3, 1.1, -1.2], pushK(f, 120, 0.0024), { fov: 40 });
// shot 3 (8.5-12 s): Arthur walks to the door on the right wall — camera pans with him
const S3a = (f: number) => {
  const u = glide((f - 285) / 45); // pan kicks in as he reaches the door (~9.5 s)
  return {
    pos: [lerpN(-1.2, 2.1, u), 1.5 - 0.1 * u, lerpN(-0.9, 1.4, u)] as V3,
    look: [lerpN(-0.2, 2.6, u), 1.05, lerpN(-1.4, -0.3, u)] as V3,
    fov: 40, roll: 0.03 * u,
  };
};
// shot 4 (12-15 s): Caleb alone, ledger in hand, slow push on the slump
const S4a = (f: number) => dolly([-1.5, 1.5, 0.6], [-0.4, 1.0, -1.9], pushK(f, 360, 0.002), { fov: 38 });
const lerpN = (a: number, b: number, k: number) => a + (b - a) * k;

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 120, s: S2a }],
  3: [{ f: 255, s: S3a }],
  4: [{ f: 360, s: rolled(S4a, -0.03) }, { f: 400, dur: 22, s: rolled(S4a, 0.02) }], // slow roll settle on the slump
};

// impact kicks: ledger contact (~1.1 s), door handle reach (~8.0 s), door open (~8.3 s), Arthur gone (~9 s)
const KICKS: [number, number][] = [[33, 0.7], [240, 0.4], [249, 0.5], [262, 0.6]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f / FPS);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** frame at which the current key's move has finished */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const calebEyes = () => (f: number): V3 => [-0.3, 1.45, -2.1];
const arthurEyes = () => (f: number): V3 => [-0.3, 1.5, -0.9];
export const DOF: Dof[] = [
  { f: 0, cInf: 8, focus: arthurEyes() },   // wide: mild, Arthur sharp, shelves/neon soft
  { f: 120, cInf: 12, focus: arthurEyes() },// two-shot MS: faces sharp, counter edge soft
  { f: 255, cInf: 10 },                     // Arthur walk: focus = look (he + door)
  { f: 360, cInf: 14, focus: calebEyes() }, // Caleb CU-ish: ledger + face sharp, room falls away
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

// ---------------- foreground framing props (empty for the pilot) ----------------
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
