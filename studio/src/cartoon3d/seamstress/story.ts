// Seamstress page1 (Chuong 1:Nguoi me trong guong) — 3 sets, 30 shots, ~99 s @ 30 fps.
// Same camera grammar as the bridge/route99 shorts: hard cuts between shots, slow push-in creep
// on holds (push = exp decay per frame), per-shot DOF. All times in frames.
import { V } from "../geo";

export const FPS = 30;
export type V3 = [number, number, number];
export { V };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

export type Scene = "workshop" | "bedroom" | "hall";
export type Light = "day" | "golden" | "night";

export type ShotDef = {
  id: number; a: number; b: number; scene: Scene; light: Light;
  /** short beat label, mirrored into plan.json cues */
  cue: string;
  pos: V3; look: V3; fov: number; roll?: number;
  /** push-in rate: camera dollies toward look by exp(-push * localFrame) */
  push?: number;
  /** depth of field: cInf blur radius; focus defaults to look, override with focus */
  dof?: number; focus?: V3;
  /** camera tilt (degrees up/down) for disorienting memory shots */
  tilt?: number;
};

// ---------------- shot list ----------------
// Scene 1.1 — xuong may (workshop), June alone at the machine.
// Scene 1.2 — phong ngu sang trong (bedroom), June wakes in Vivian's body.
// Scene 1.3 — hanh lang (hall), Willa waiting outside the door.
export const SHOTS: ShotDef[] = [
  // ---- 1.1 XUONG MAY ----
  { id: 1, a: 0, b: 110, scene: "workshop", light: "golden", cue: "wide: xuong may nua dem, June may vay cuoi",
    pos: [2.7, 1.9, 3.5], look: [-0.7, 1.05, -1.7], fov: 46, push: 0.0016, dof: 9 },
  { id: 2, a: 110, b: 210, scene: "workshop", light: "golden", cue: "MS: June khau duong chi cuoi",
    pos: [-0.7, 1.5, 0.7], look: [-1.35, 1.15, -2.0], fov: 42, push: 0.0018, dof: 10 },
  { id: 3, a: 210, b: 300, scene: "workshop", light: "golden", cue: "CU: kim may, ngon tay vet kim dam",
    pos: [-1.3, 1.1, -0.1], look: [-1.38, 1.0, -1.5], fov: 34, dof: 7, focus: [-1.35, 1.0, -1.5] },
  { id: 4, a: 300, b: 400, scene: "workshop", light: "golden", cue: "pan qua tuong anh cam on cua khach",
    pos: [-1.4, 1.6, 0.6], look: [-2.7, 1.7, -2.95], fov: 40, push: 0.0012, dof: 8 },
  { id: 5, a: 400, b: 480, scene: "workshop", light: "golden", cue: "insert: anh nho June thoi tre",
    pos: [-2.75, 1.55, 1.1], look: [-3.15, 1.6, -2.95], fov: 30, dof: 6, focus: [-3.15, 1.6, -2.95] },
  { id: 6, a: 480, b: 580, scene: "workshop", light: "golden", cue: "MS: June doc thoai ve vay cuoi hoan hao",
    pos: [-0.2, 1.5, 1.5], look: [-1.35, 1.2, -2.0], fov: 40, push: 0.0015, dof: 10 },
  { id: 7, a: 580, b: 680, scene: "workshop", light: "golden", cue: "June nhin chiec vay tren ma-noc",
    pos: [1.4, 1.5, 0.9], look: [1.2, 1.25, -2.3], fov: 42, push: 0.0015, dof: 9 },
  { id: 8, a: 680, b: 780, scene: "workshop", light: "golden", cue: "dien thoai rung, June nhin dong ho",
    pos: [-0.9, 1.45, 1.0], look: [-1.3, 1.2, -1.9], fov: 40, dof: 9 },
  { id: 9, a: 780, b: 880, scene: "workshop", light: "golden", cue: "June dung day, om nguc dot ngot",
    pos: [-0.6, 1.55, 1.8], look: [-1.0, 1.0, -1.5], fov: 44, push: 0.002, dof: 10 },
  { id: 10, a: 880, b: 1000, scene: "workshop", light: "golden", cue: "June nga, keo roi, dien thoai sang cuoc goi",
    pos: [0.8, 1.35, 2.4], look: [-0.5, 0.6, -1.3], fov: 46, push: 0.0015, dof: 11 },
  // ---- 1.2 PHONG NGU ----
  { id: 11, a: 1000, b: 1100, scene: "bedroom", light: "night", cue: "WS: phong ngu sang trong, dong ho 3:17",
    pos: [0.4, 1.8, 3.3], look: [-0.8, 1.1, -1.5], fov: 48, push: 0.0016, dof: 10 },
  { id: 12, a: 1100, b: 1200, scene: "bedroom", light: "night", cue: "CU: ban tay bam chan vao mep giuong",
    pos: [-1.5, 1.25, 0.4], look: [-1.75, 0.85, -2.1], fov: 36, dof: 6, focus: [-1.75, 0.9, -2.0] },
  { id: 13, a: 1200, b: 1300, scene: "bedroom", light: "night", cue: "guong lon phan chieu Vivian, mat mo to",
    pos: [2.0, 1.55, 1.3], look: [2.6, 1.5, -2.9], fov: 40, push: 0.0018, dof: 8 },
  { id: 14, a: 1300, b: 1400, scene: "bedroom", light: "night", cue: "canh cua rung nhe, Willa thi tham ngoai cua",
    pos: [-3.0, 1.5, 2.0], look: [-4.35, 1.2, 0.6], fov: 42, push: 0.0015, dof: 10 },
  { id: 15, a: 1400, b: 1500, scene: "bedroom", light: "night", cue: "June bat day khoi giuong",
    pos: [-0.4, 1.5, 1.1], look: [-2.2, 0.9, -1.3], fov: 44, push: 0.0018, dof: 10 },
  { id: 16, a: 1500, b: 1600, scene: "bedroom", light: "night", cue: "June cham vao mat minh trong guong",
    pos: [1.9, 1.5, 0.9], look: [2.6, 1.55, -2.9], fov: 38, push: 0.0018, dof: 8 },
  { id: 17, a: 1600, b: 1700, scene: "bedroom", light: "night", cue: "June tien ve phia cua phong ngu",
    pos: [-2.4, 1.5, 2.5], look: [-4.2, 1.1, 0.5], fov: 44, push: 0.002, dof: 10 },
  // ---- 1.3 HANH LANG ----
  { id: 18, a: 1700, b: 1800, scene: "hall", light: "night", cue: "LS goc thap: Willa co ro canh cua",
    pos: [0.7, 0.95, 2.7], look: [-1.7, 0.8, -2.2], fov: 46, push: 0.0018, dof: 10 },
  { id: 19, a: 1800, b: 1880, scene: "hall", light: "night", cue: "CU: ban chan do lanh cua Willa",
    pos: [-1.3, 0.4, 0.7], look: [-1.95, 0.18, -0.9], fov: 34, dof: 6, focus: [-1.95, 0.2, -0.9] },
  { id: 20, a: 1880, b: 1960, scene: "hall", light: "night", cue: "CU: chiec khan bep mong lam chan",
    pos: [-1.55, 0.75, 0.15], look: [-1.92, 0.45, -0.85], fov: 32, dof: 6, focus: [-1.92, 0.45, -0.85] },
  { id: 21, a: 1960, b: 2060, scene: "hall", light: "night", cue: "guong mat June/Vivian thay doi tu boi roi sang dau xot",
    pos: [-0.5, 1.45, 1.0], look: [-1.7, 1.25, -0.6], fov: 38, push: 0.002, dof: 8 },
  { id: 22, a: 2060, b: 2160, scene: "hall", light: "night", cue: "two-shot: June hoi, Willa thi tham",
    pos: [0.3, 1.45, 1.7], look: [-1.8, 0.9, -0.8], fov: 46, push: 0.0015, dof: 12 },
  { id: 23, a: 2160, b: 2260, scene: "hall", light: "night", cue: "Willa gan: Mommy lai quen ten con roi",
    pos: [-1.0, 1.05, 0.8], look: [-1.95, 0.95, -0.85], fov: 36, dof: 7, focus: [-1.95, 0.9, -0.85] },
  { id: 24, a: 2260, b: 2360, scene: "hall", light: "night", cue: "June quy xuong hoi ten con",
    pos: [-0.8, 1.15, 1.0], look: [-1.6, 0.8, -0.7], fov: 40, push: 0.0018, dof: 9 },
  { id: 25, a: 2360, b: 2460, scene: "hall", light: "night", cue: "June coi ao khoac phu len vai Willa",
    pos: [0.5, 1.4, 1.9], look: [-1.9, 0.9, -0.8], fov: 46, push: 0.0015, dof: 9 },
  { id: 26, a: 2460, b: 2560, scene: "hall", light: "night", cue: "June dinh om Willa — ky uc bat dau",
    pos: [-0.2, 1.3, 1.3], look: [-1.75, 0.9, -0.75], fov: 42, push: 0.0022, dof: 10 },
  { id: 27, a: 2560, b: 2660, scene: "hall", light: "night", cue: "ky uc: tieng quat, cua phong tre khoa",
    pos: [0.9, 1.3, -3.2], look: [0, 1.2, -5.9], fov: 40, push: 0.002, dof: 8, tilt: 3 },
  { id: 28, a: 2660, b: 2760, scene: "hall", light: "night", cue: "ky uc: bong Willa trong phong tre toi",
    pos: [0.5, 1.05, -3.4], look: [0.3, 0.85, -5.75], fov: 38, dof: 7, focus: [0.3, 0.85, -5.75] },
  { id: 29, a: 2760, b: 2860, scene: "hall", light: "night", cue: "June nham mat, thi tham",
    pos: [-0.8, 1.5, 0.9], look: [-1.55, 1.45, -0.65], fov: 36, push: 0.002, dof: 8, focus: [-1.55, 1.45, -0.65] },
  { id: 30, a: 2860, b: 2960, scene: "hall", light: "night", cue: "keo: hai me con trong hanh lang",
    pos: [1.4, 1.7, 3.1], look: [-1.6, 0.9, -1.6], fov: 50, push: 0.0018, dof: 12 },
];

export const TOTAL = SHOTS[SHOTS.length - 1].b;
export const XFADE: Record<number, number> = {};
export const FLASH_AT = 2530; // flash frame for memory onset (shot 27 start)

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f — one shot per frame (hard cuts between scenes and shots) */
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1], u = f - s.a;
  const k = s.push ? Math.exp(-s.push * u) : 1;
  const pos = s.pos.map((v, i) => s.look[i] + (v - s.look[i]) * k) as V3;
  // apply tilt to look point (vertical offset based on tilt degrees)
  const tiltRad = (s.tilt ?? 0) * (Math.PI / 180);
  const lookY = s.look[1] + Math.sin(tiltRad) * 0.5;
  const look: V3 = [s.look[0], lookY, s.look[2]];
  return { pos, look, fov: s.fov, roll: s.roll ?? 0 };
};

// ---------------- lens: depth of field ----------------
export const dofAt = (f: number) => {
  const s = shotAt(f);
  return { cInf: s.dof ?? 10, focus: s.focus ?? s.look };
};
