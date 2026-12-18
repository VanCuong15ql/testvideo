// Seamstress cast as lit flat sprites (same sprite machinery as ../cast.ts, re-pointed at our story).
// Characters are yaw-only billboards shaded by cardShade(); standing ones get a soft multiply contact blob.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxContact, fxShadow, fxStars, Outfit, Expr, FrontOpts, SideOpts } from "../toon";
import { FPS, SHOTS, smooth, clamp01 } from "./story";
import { LIGHTS, LightName } from "../lights";
import { NOINK } from "../ink";
import { cardShade, blobMaterial, CARD_K } from "../cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number]; visible?: boolean;
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
/** drawing resolution by distance (sized for the 1080p frame) */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: LightName = "night";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks ----------------
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = who.i + 1;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

// ---------------- contact shadow ----------------
const CONTACT: Record<LightName, [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.16, 0.18, 0.34] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- the cast ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

// outfits match the approved cast sheet (seamstressCast.tsx)
export const JUNE: Outfit = {
  jacket: "#7D6A55", pants: "#4F4238", boots: "#4A3426", hair: "#4A3226", hat: "hair", dress: "#6E5B48", skin: "#F0D3B4", build: "adult",
};
export const VIVIAN: Outfit = {
  jacket: "#F0E4DC", pants: "#B76E86", boots: "#8E5570", hair: "#E8C88F", hat: "hair", dress: "#C988B0", skin: "#FBE3CE", build: "adult",
};
export const WILLA: Outfit = {
  jacket: "#C4AE98", pants: "#B7A88E", boots: "#F0C9A8", hair: "#6B4A32", hat: "hair", dress: "#D8C7B2", skin: "#FBE3CE", build: "kid",
};
export const OWEN: Outfit = {
  jacket: "#3A3A3A", pants: "#2D2D2D", boots: "#1F1F1F", hair: "#4A4A4A", hat: "hair", dress: "#252525", skin: "#E8D4BC", build: "adult",
};

const WHO = {
  june: { i: 11, o: JUNE, okey: "june" },
  vivian: { i: 23, o: VIVIAN, okey: "vivian" },
  willa: { i: 37, o: WILLA, okey: "willa" },
  owen: { i: 41, o: OWEN, okey: "owen" },
} satisfies Record<string, Who>;

type ActorState = {
  who: keyof typeof WHO; x: number; y: number; z: number;
  dx: number; dz: number; mode: FrontOpts["mode"]; expr: Expr; look?: number; tilt?: number; scale?: number;
  visible?: boolean; side?: SideOpts["mode"]; phase?: number; stride?: number;
};

const put = (out: Stage, cam: CamInfo, t: number, st: ActorState) => {
  if (st.visible === false) return;
  const who = WHO[st.who];
  const view = viewOf(cam, st.x, st.z, st.dx, st.dz);
  const fo: FrontOpts = { mode: st.mode ?? "stand", expr: st.expr, look: st.look ?? 0, blink: lidAt(t, who.i), tilt: st.tilt ?? 0, phase: st.phase ?? 0 };
  const so: SideOpts = { mode: st.side ?? "stand", expr: st.expr, blink: lidAt(t, who.i), phase: st.phase ?? 0, stride: st.stride ?? 1 };
  const p = person(cam, who, st.x, st.y, st.z, view, fo, so, st.scale ?? 1);
  out.places.push(p);
  blob(out, st.x, st.y, st.z, st.scale ?? 1);
};

// ---------------- scene blocking ----------------
// Workshop anchors
const M_MACHINE: [number, number, number] = [-1.4, 0, -2.05];   // June behind the machine, facing +z
const M_FLOOR: [number, number, number] = [-0.3, 0, -0.9];       // where she collapses
// Bedroom anchors
const B_BED: [number, number, number] = [-1.7, 0.45, -1.75];     // Vivian sits on the bed edge
const B_MIRROR: [number, number, number] = [2.55, 0, -2.62];     // her "reflection" card in front of the mirror
const B_DOOR: [number, number, number] = [-4.15, 0, 0.6];        // Willa at the bedroom door
const B_WALK: [number, number, number][] = [[-1.7, 0.45, -1.75], [-2.6, 0, -0.6], [-3.6, 0, 0.3], [-4.1, 0, 0.55]];
// Hallway anchors
const H_WILLA: [number, number, number] = [-1.95, 0, -0.85];     // Willa curled by the bedroom door
const H_DOOR_IN: [number, number, number] = [-1.7, 0, -0.4];     // Vivian just inside the hall

const lerp3 = (a: [number, number, number], b: [number, number, number], k: number): [number, number, number] =>
  [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------------- per-scene staging ----------------
const stageWorkshop = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const s = SHOTS[id - 1], lt = (t - s.a / FPS) * 1; // local seconds
  const sewing = [1, 2, 3, 4, 5, 6, 7, 8].includes(id);
  const expr: Expr = id === 8 ? "nervous" : id === 9 ? "pained" : "neutral";
  if (id === 10) {
    // collapse beat: stand -> stumble -> fall beside the table; scissors drop, phone lights up
    const fall = smooth((lt - 1.1) / 0.7);
    if (fall < 0.98) {
      put(out, cam, t, { who: "june", x: lerp3(M_MACHINE, M_FLOOR, fall)[0], y: 0, z: lerp3(M_MACHINE, M_FLOOR, fall)[2],
        dx: 0.4, dz: 1, mode: fall > 0.4 ? "fall" : "stand", expr: fall > 0.4 ? "dazed" : "pained", tilt: 10 * fall, look: 1 });
    } else {
      put(out, cam, t, { who: "june", x: M_FLOOR[0], y: 0, z: M_FLOOR[2], dx: 0.6, dz: 1, mode: "fall", expr: "dazed", look: 1 });
    }
    // fallen scissors + glowing phone on the floor
    const sc = lt > 1.6 ? Math.min(1, (lt - 1.6) / 0.3) : 0;
    out.fx.push({ key: `scissors${q(sc, 20)}`, cw: 256, ch: 128,
      draw: (p) => { p.poly([[60, 60], [196, 60], [210, 74], [70, 74]], "#c9ccd4", 4); p.poly([[84, 74], [150, 74], [140, 108], [96, 108]], "#8d949c", 3); p.ell(196, 60, 8, 8, null, 4); p.ell(196, 74, 8, 8, null, 4); },
      x: M_FLOOR[0] + 0.55, y: 0.03, z: M_FLOOR[2] + 0.35, w: 0.34, h: 0.17, flat: true, rot: 0.6 });
    const glow = 0.55 + 0.45 * Math.sin(t * 2.2);
    out.fx.push({ key: `phoneglow${q(glow, 20)}`, cw: 128, ch: 160,
      draw: (p) => { p.ell(64, 84, 40, 56, `rgba(190,225,255,${0.35 + 0.4 * glow})`, 0); p.poly([[48, 30], [80, 30], [84, 120], [44, 120]], "#20242e", 4); p.poly([[54, 42], [74, 42], [76, 104], [52, 104]], "#9fd0ff", 2); },
      x: M_FLOOR[0] - 0.4, y: 0.03, z: M_FLOOR[2] + 0.15, w: 0.2, h: 0.3, flat: true, rot: -0.4 });
    return;
  }
  // standing / working beats
  const moved = id >= 9 ? smooth((lt - 0.2) / 0.8) : 0; // S9: she rises from the machine
  const px = lerp3(M_MACHINE, [-0.5, 0, -0.7], moved), pz = lerp3(M_MACHINE, [-0.5, 0, -0.7], moved);
  put(out, cam, t, {
    who: "june", x: px[0], y: 0, z: pz[2], dx: 0, dz: 1,
    mode: id === 9 && moved > 0.5 ? "stroll" : "stand", phase: lt * 0.8,
    expr, look: id === 7 ? -1 : 0, tilt: id === 9 ? 8 * moved : 0,
  });
  // phone buzz glow on the table during S8
  if (id === 8) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 9);
    out.fx.push({ key: `buzz${q(pulse, 20)}`, cw: 128, ch: 160,
      draw: (p) => { p.ell(64, 84, 44, 58, `rgba(190,225,255,${0.25 + 0.45 * pulse})`, 0); p.poly([[48, 30], [80, 30], [84, 120], [44, 120]], "#20242e", 4); p.poly([[54, 42], [74, 42], [76, 104], [52, 104]], "#9fd0ff", 2); },
      x: 1.35, y: 0.78, z: -1.55, w: 0.22, h: 0.28 });
  }
};

const stageBedroom = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const s = SHOTS[id - 1], lt = t - s.a / FPS;
  // Willa whispering outside the door (S14, and a faint presence in S15-17)
  const willaThere = id === 14 ? 1 : id >= 15 && id <= 17 ? smooth((lt - 0.4) / 0.5) : 0;
  if (willaThere > 0.02) {
    put(out, cam, t, { who: "willa", x: B_DOOR[0], y: 0, z: B_DOOR[2], dx: 1, dz: 0, mode: "stand", expr: "nervous", scale: 0.96, visible: willaThere > 0.5 });
  }
  // Vivian's blocking per shot
  const walkK = (a: number, b: number) => smooth((lt - a) / (b - a));
  let vpos: [number, number, number] = B_BED, vmode: FrontOpts["mode"] = "sit", vexpr: Expr = "neutral", vlook = 0, vtilt = 0;
  if (id === 12) { vpos = B_BED; vmode = "sit"; vexpr = "nervous"; vlook = 0.6; }
  else if (id === 13) { vpos = B_BED; vmode = "sit"; vexpr = "shock"; vlook = -0.7; }
  else if (id === 14) { vpos = B_BED; vmode = "sit"; vexpr = "shock"; vlook = -1; }
  else if (id === 15) { const k = walkK(0.3, 1.4); vpos = lerp3(B_BED, B_WALK[1], k); vmode = k < 0.95 ? "stroll" : "stand"; vexpr = "nervous"; }
  else if (id === 16) { const k = walkK(0.2, 1.3); vpos = lerp3(B_WALK[1], B_MIRROR, k); vmode = "stroll"; vexpr = "nervous"; vlook = 1; }
  else if (id === 17) { const k = walkK(0.2, 1.5); vpos = lerp3(B_MIRROR, B_WALK[3], k); vmode = "stroll"; vexpr = "nervous"; vtilt = 0; }
  put(out, cam, t, { who: "vivian", x: vpos[0], y: vpos[1], z: vpos[2], dx: 0, dz: 1, mode: vmode, expr: vexpr, look: vlook, tilt: vtilt, phase: lt * 0.9 });
  // mirror reflection: a second Vivian card floating in front of the mirror glass
  if (id === 13 || id === 16) {
    put(out, cam, t, { who: "vivian", x: B_MIRROR[0], y: 0.55, z: B_MIRROR[2], dx: 0, dz: 1, mode: "sit", expr: id === 13 ? "shock" : "nervous", look: id === 13 ? -0.7 : 0.4, scale: 0.9 });
  }
};

const stageHall = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const s = SHOTS[id - 1], lt = t - s.a / FPS;
  // Willa: curled -> sits up -> stands -> huddles under the jacket
  let wpos: [number, number, number] = H_WILLA, wmode: FrontOpts["mode"] = "sit", wexpr: Expr = "nervous", wlook = 0, wscale = 0.92;
  if (id >= 25) { // stands when June drapes the jacket
    const k = smooth((lt - 0.5) / 0.7);
    wpos = lerp3(H_WILLA, [-1.7, 0, -0.55], k); wmode = k < 0.9 ? "stroll" : "stand";
  }
  if (id === 23) wexpr = "pained";
  if (id >= 26) wexpr = "nervous";
  // add nervous expression for long shots
  if (id >= 18 && id <= 22) wexpr = "nervous";
  put(out, cam, t, { who: "willa", x: wpos[0], y: wpos[1], z: wpos[2], dx: 0.3, dz: 1, mode: wmode, expr: wexpr, look: wlook, scale: wscale, phase: lt * 1.1 });

  // Vivian(June) blocking
  let vpos: [number, number, number] = H_DOOR_IN, vmode: FrontOpts["mode"] = "stand", vexpr: Expr = "neutral", vlook = 0, vtilt = 0, vscale = 1;
  const walkK = (a: number, b: number) => smooth((lt - a) / (b - a));
  if (id <= 21) { vpos = H_DOOR_IN; vexpr = id === 21 ? "shock" : "neutral"; vlook = -0.6; }
  else if (id === 22) { vpos = [-1.35, 0, -0.35]; vexpr = "neutral"; vlook = -0.8; }
  else if (id === 23) { vpos = [-1.4, 0, -0.4]; vexpr = "nervous"; vlook = -0.9; }
  else if (id === 24) { const k = walkK(0.2, 0.9); vpos = lerp3([-1.4, 0, -0.4], [-1.35, 0, -0.15], k); vmode = k < 0.95 ? "stroll" : "sit"; vexpr = "neutral"; vlook = -0.8; vtilt = 4; }
  else if (id === 25) { vpos = [-1.35, 0, -0.15]; vmode = "sit"; vexpr = "relief"; vlook = -0.8; }
  else if (id === 26) { const k = walkK(0.2, 1.0); vpos = lerp3([-1.35, 0, -0.15], [-1.5, 0, -0.5], k); vmode = k < 0.95 ? "stroll" : "stand"; vexpr = "nervous"; vlook = -0.6; }
  else if (id === 29) { vpos = [-1.5, 0, -0.5]; vexpr = "dazed"; vlook = -0.5; }
  else if (id === 30) { vpos = [-1.5, 0, -0.5]; vexpr = "nervous"; vlook = -0.5; }
  else { vpos = [-1.5, 0, -0.5]; vexpr = "nervous"; vlook = -0.5; } // S27-28 memory: she stands frozen
  if (id === 27 || id === 28) { vpos = [-1.5, 0, -0.5]; vmode = "stand"; vexpr = "shock"; vscale = 0.85; }
  put(out, cam, t, { who: "vivian", x: vpos[0], y: vpos[1], z: vpos[2], dx: 0.2, dz: 1, mode: vmode, expr: vexpr, look: vlook, tilt: vtilt, scale: vscale, phase: lt * 0.9 });

  // memory insert: Owen yelling at child (S27), door slamming (S27)
  if (id === 27) {
    put(out, cam, t, { who: "owen", x: -0.3, y: 0, z: -1.8, dx: 0, dz: 1, mode: "stand", expr: "stern", look: 0.5, scale: 1, visible: true });
  }
  // memory insert: tiny Willa curled inside the dark child's-room doorway (S28)
  if (id === 28) {
    put(out, cam, t, { who: "willa", x: 0.3, y: 0, z: -5.6, dx: 0, dz: 1, mode: "sit", expr: "nervous", scale: 0.7, visible: true });
  }
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  if (s.scene === "workshop") stageWorkshop(id, t, cam, out);
  else if (s.scene === "bedroom") stageBedroom(id, t, cam, out);
  else stageHall(id, t, cam, out);
  return out;
};
export { FPS, LIGHTS };
