// The Route 99 gas station: a small night interior (sales room + counter) with a window onto a snowy forecourt,
// two pumps, a parked truck and a neon sign. Static pieces are merged into Batch meshes; the door, ledger,
// neon and falling snow are updated per frame by update(t). Everything uses the two-tone lam() materials.
import * as THREE from "three";
import { Batch, lam, boxGeo, quadUp, wallQuad, V, inTheWay } from "./geo";
import { ctex, rep } from "./paint";
import { NOINK } from "./ink";
import { SHOTS, camAt, smooth } from "./story";

// room shell
const X0 = -4.5, X1 = 4.5, Z0 = -3, Z1 = 3, H = 3.2;
const COUNTER_Z = -1.55; // counter front face
const DOOR_Z0 = -0.5, DOOR_Z1 = 0.5;

// ---------------- painted textures ----------------
const wallTex = () => ctex("gsWall", 512, 512, (g, r) => {
  g.fillStyle = "#b9c4ad"; g.fillRect(0, 0, 512, 512); // pale institutional green
  for (let i = 0; i < 2600; i++) { const v = r(); g.fillStyle = `rgba(${40 + v * 60 | 0},${60 + v * 60 | 0},${40 + v * 50 | 0},0.05)`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); }
  g.strokeStyle = "rgba(70,80,66,0.35)"; g.lineWidth = 2;
  for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 40; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  // grime near the floor
  const gr = g.createLinearGradient(0, 400, 0, 512); gr.addColorStop(0, "rgba(40,50,40,0)"); gr.addColorStop(1, "rgba(40,50,40,0.28)");
  g.fillStyle = gr; g.fillRect(0, 400, 512, 112);
});
const floorTex = () => ctex("gsFloor", 512, 512, (g, r) => {
  g.fillStyle = "#8a6f52"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { // plank rows
    g.fillStyle = `rgba(${60 + r() * 40 | 0},${45 + r() * 30 | 0},${30 + r() * 20 | 0},0.5)`; g.fillRect(0, y, 512, 62);
    g.strokeStyle = "rgba(30,22,16,0.7)"; g.lineWidth = 3; g.strokeRect(-2, y, 516, 64);
    for (let i = 0; i < 4; i++) { g.strokeStyle = "rgba(50,36,24,0.35)"; g.lineWidth = 1.5; const gy = y + 8 + r() * 46; g.beginPath(); g.moveTo(0, gy); g.bezierCurveTo(170, gy + r() * 6 - 3, 340, gy + r() * 6 - 3, 512, gy); g.stroke(); }
  }
});
const counterTex = () => ctex("gsCounter", 512, 256, (g, r) => {
  g.fillStyle = "#6d4a30"; g.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 86) { g.fillStyle = `rgba(${80 + r() * 30 | 0},${55 + r() * 20 | 0},${34 + r() * 14 | 0},0.8)`; g.fillRect(x, 0, 84, 256); g.strokeStyle = "rgba(30,20,12,0.8)"; g.lineWidth = 3; g.strokeRect(x, -2, 86, 260); }
});
const shelfTex = () => ctex("gsShelf", 512, 256, (g, r) => {
  g.fillStyle = "#7a5c3e"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${60 + r() * 60 | 0},${45 + r() * 40 | 0},${30 + r() * 25 | 0},0.12)`; g.fillRect(r() * 512, r() * 256, 3, 3); }
});
const snowTex = () => ctex("gsSnow", 512, 512, (g, r) => {
  g.fillStyle = "#dfe8f4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3200; i++) { const v = r(); g.fillStyle = `rgba(${190 + v * 60 | 0},${205 + v * 45 | 0},${225 + v * 30 | 0},${0.25 + r() * 0.4})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3); }
  for (let i = 0; i < 60; i++) { g.strokeStyle = "rgba(160,180,210,0.25)"; g.lineWidth = 1 + r() * 2; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8 + r() * 20, y + 2); g.stroke(); }
});
const neonTex = () => ctex("gsNeon", 512, 256, (g) => {
  g.fillStyle = "#101018"; g.fillRect(0, 0, 512, 256);
  g.font = "bold 150px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = "#ff4fa0"; g.shadowBlur = 34; g.fillStyle = "#ffd7ec"; g.fillText("OPEN", 256, 118);
  g.shadowColor = "#4fd8ff"; g.shadowBlur = 22; g.fillStyle = "#dff8ff"; g.font = "bold 44px Arial"; g.fillText("24 HRS", 256, 216);
});
const posterTex = (key: string, top: string, bot: string, bg: string) => ctex(key, 256, 384, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 256, 384);
  g.strokeStyle = "#3a3428"; g.lineWidth = 10; g.strokeRect(8, 8, 240, 368);
  g.fillStyle = "#3a3428"; g.textAlign = "center";
  g.font = "bold 34px Arial"; g.fillText(top, 128, 90);
  g.font = "22px Arial";
  for (let i = 0; i < 6; i++) g.fillText(bot, 128, 160 + i * 32);
});

// ---------------- the set ----------------
export type GasSet = {
  root: THREE.Group;
  update: (t: number, cam: THREE.PerspectiveCamera) => void;
};

export function buildGasStation(parent: THREE.Object3D): GasSet {
  const root = new THREE.Group();
  parent.add(root);
  const b = new Batch();
  const M: Record<string, THREE.Material> = {};
  M.wall = lam("gsWall", () => ({ map: wallTex() }));
  M.floor = lam("gsFloor", () => ({ map: floorTex() }));
  M.ceil = lam("gsCeil", () => ({ color: "#cfc9bb", side: THREE.DoubleSide }));
  M.base = lam("gsBase", () => ({ color: "#4a4238" }));
  M.counter = lam("gsCounter", () => ({ map: counterTex() }));
  M.shelf = lam("gsShelf", () => ({ map: shelfTex() }));
  M.woodD = lam("gsWoodD", () => ({ map: rep(floorTex(), 1, 1), color: "#9a8468" }));
  M.paintW = lam("gsPaintW", () => ({ color: "#d8d2c2" }));
  M.paintB = lam("gsPaintB", () => ({ color: "#3d4a52" })); // pump blue-grey
  M.paintR = lam("gsPaintR", () => ({ color: "#8a3a34" })); // pump red band
  M.metal = lam("gsMetal", () => ({ color: "#9aa2ac" }));
  M.dark = lam("gsDark", () => ({ color: "#2e3238" }));
  M.truck = lam("gsTruck", () => ({ color: "#7a4a3a" }));
  M.truckCab = lam("gsTruckCab", () => ({ color: "#5a6470" }));
  M.tire = lam("gsTire", () => ({ color: "#1c1e22" }));
  M.glass = new THREE.MeshLambertMaterial({ color: "#9fc4d8", transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });

  // ---- interior shell ----
  b.add(quadUp(X0, X1, Z0, Z1, 9, 6), M.floor);                                  // floor
  b.add(quadUp(X0, X1, Z0, Z1, 9, 6, H), M.ceil);                                // ceiling (DoubleSide: seen from below)
  b.add(wallQuad(X0, X1, Z0, 1, 0, H), M.wall);                                  // back wall faces +z
  b.add(wallQuad(X1, X0, Z1, -1, 0, H), M.wall);                                 // front wall faces -z
  // left wall x=X0 with a real window opening (WIN_Z0..WIN_Z1, WIN_Y0..WIN_Y1)
  const WIN_Z0 = -1.5, WIN_Z1 = 1.5, WIN_Y0 = 0.9, WIN_Y1 = 2.3;
  const lw = (z0: number, z1: number, y0: number, y1: number) =>
    b.add(boxGeo(V(X0 - 0.08, y0, z0), V(X0, y1, z1), 4), M.wall);
  lw(Z0, WIN_Z0, 0, H); lw(WIN_Z1, Z1, 0, H); lw(WIN_Z0, WIN_Z1, 0, WIN_Y0); lw(WIN_Z0, WIN_Z1, WIN_Y1, H);
  // right wall x=X1 with a real door opening (DOOR_Z0..DOOR_Z1, up to 2.1)
  const rw = (z0: number, z1: number, y0: number, y1: number) =>
    b.add(boxGeo(V(X1, y0, z0), V(X1 + 0.08, y1, z1), 4), M.wall);
  rw(Z0, DOOR_Z0, 0, H); rw(DOOR_Z1, Z1, 0, H); rw(DOOR_Z0, DOOR_Z1, 2.1, H);
  // baseboards
  b.add(boxGeo(V(X0, 0, Z0), V(X0 + 0.02, 0.12, WIN_Z0), 0), M.base);
  b.add(boxGeo(V(X0, 0, WIN_Z1), V(X0 + 0.02, 0.12, Z1), 0), M.base);
  b.add(boxGeo(V(X0, 0, WIN_Z0), V(X0 + 0.02, WIN_Y0, WIN_Z1), 0), M.base);
  b.add(boxGeo(V(X1, 0, Z0), V(X1 - 0.02, 0.12, Z1), 0), M.base);
  b.add(boxGeo(V(X0, 0, Z0), V(X1, 0.12, Z0 + 0.001), 0), M.base);

  // ---- back wall: shelves with stock ----
  const shelfZ = Z0 + 0.35;
  for (const sy of [1.35, 1.95]) {
    b.add(boxGeo(V(-3.6, sy - 0.03, shelfZ - 0.28), V(3.6, sy, shelfZ + 0.28), 1.6), M.shelf);
    // cans and jars (small clutter, culled against sight lines)
    for (let i = 0; i < 22; i++) {
      const cx = -3.4 + i * 0.33 + (i % 3) * 0.04, cz = shelfZ + (i % 2 ? 0.08 : -0.08), ch = 0.16 + (i % 4) * 0.035;
      const cols = ["#a33b32", "#3a6ea5", "#c9a13a", "#4a7a4f", "#8a5aa0"];
      const cm = lam(`can${cols[i % 5]}`, () => ({ color: cols[i % 5] }));
      if (inTheWay(cx - 0.07, cx + 0.07, sy, sy + ch, cz - 0.07, cz + 0.07, true)) continue;
      b.add(boxGeo(V(cx - 0.06, sy, cz - 0.06), V(cx + 0.06, sy + ch, cz + 0.06), 0), cm);
    }
  }
  // price board on back wall (painted canvas)
  const priceTex = ctex("gsPrice", 512, 256, (g) => {
    g.fillStyle = "#f2ead2"; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = "#8a2a20"; g.lineWidth = 12; g.strokeRect(6, 6, 500, 244);
    g.fillStyle = "#8a2a20"; g.textAlign = "center"; g.font = "bold 44px Arial";
    g.fillText("GAS", 256, 80); g.font = "bold 60px Arial"; g.fillText("42¢", 256, 170);
    g.font = "26px Arial"; g.fillText("per gallon", 256, 215);
  });
  const priceM = new THREE.MeshBasicMaterial({ map: priceTex, side: THREE.DoubleSide });
  priceM.toneMapped = false; priceM.color.setScalar(0.9);
  const price = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.85), priceM);
  price.position.set(-1.2, 2.45, Z0 + 0.06); price.layers.set(NOINK);
  root.add(price); // unlit so it reads in the dark room
  const posterA = posterTex("gsPostA", "ROUTE 99", "DINER  ->", "#d8cba8");
  const posterB = posterTex("gsPostB", "NO CREDIT", "AFTER MIDNIGHT", "#c8cdd4");
  for (const [tx, x, y] of [[posterA, 2.2, 2.3], [posterB, 2.9, 2.1]] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.93), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, color: 0xbfbfbf }));
    m.position.set(x, y, Z0 + 0.055); m.layers.set(NOINK); root.add(m);
  }

  // ---- sales counter: front panel, top, kick plate ----
  const cX0 = -1.9, cX1 = 1.9, cTop = 1.02;
  b.add(boxGeo(V(cX0, 0, COUNTER_Z - 0.55), V(cX1, cTop - 0.06, COUNTER_Z + 0.55), 1.4), M.counter); // front+body
  b.add(boxGeo(V(cX0 - 0.06, cTop - 0.06, COUNTER_Z - 0.62), V(cX1 + 0.06, cTop, COUNTER_Z + 0.62), 1.2), M.paintW); // top slab
  b.add(boxGeo(V(cX0 + 0.05, 0.12, COUNTER_Z - 0.5), V(cX1 - 0.05, 0.2, COUNTER_Z + 0.5), 0), M.dark); // kick
  // counter end caps
  b.add(boxGeo(V(cX1, 0, COUNTER_Z - 0.55), V(cX1 + 0.08, cTop, COUNTER_Z + 0.55), 0), M.counter);

  // register + coffee urn on the counter (right end, near Arthur's starting side)
  b.add(boxGeo(V(1.15, cTop, COUNTER_Z - 0.35), V(1.55, cTop + 0.34, COUNTER_Z + 0.05), 0), M.dark);
  b.add(boxGeo(V(1.28, cTop + 0.34, COUNTER_Z - 0.28), V(1.42, cTop + 0.5, COUNTER_Z - 0.02), 0), M.metal);
  b.add(boxGeo(V(-1.7, cTop, COUNTER_Z - 0.3), V(-1.35, cTop + 0.5, COUNTER_Z + 0.1), 0), M.metal); // coffee urn
  b.add(new THREE.CylinderGeometry(0.09, 0.11, 0.16, 10).translate(0, cTop + 0.58, 0), M.dark,
    new THREE.Matrix4().makeTranslation(-1.52, 0, COUNTER_Z - 0.1));
  // stool behind the counter for Caleb
  b.add(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 10).translate(0, 0.62, 0), M.paintB,
    new THREE.Matrix4().makeTranslation(-0.35, 0, -2.15));
  b.add(new THREE.CylinderGeometry(0.05, 0.07, 0.62, 8).translate(0, 0.31, 0), M.metal,
    new THREE.Matrix4().makeTranslation(-0.35, 0, -2.15));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 6).rotateZ(Math.PI / 2.6), M.metal,
      new THREE.Matrix4().makeTranslation(-0.35 + Math.cos(a) * 0.14, 0.28, -2.15 + Math.sin(a) * 0.14));
  }
  // ledger on the counter (slides during the push beat)
  const ledger = new THREE.Group();
  const led = new THREE.Mesh(boxGeo(V(-0.16, 0, -0.11), V(0.16, 0.035, 0.11), 0), M.dark);
  const ledTop = new THREE.Mesh(boxGeo(V(-0.15, 0.035, -0.1), V(0.15, 0.05, 0.1), 0), M.paintW);
  ledger.add(led, ledTop); ledger.position.set(-0.35, cTop + 0.03, -1.25); ledger.rotation.y = 0.15;
  ledger.traverse((o) => { o.castShadow = true; });
  root.add(ledger);

  // ---- door on the right wall (x = X1): hinged panel + glass; group origin = hinge at (X1, 0, DOOR_Z0) ----
  const door = new THREE.Group();
  const doorPanel = new THREE.Mesh(boxGeo(V(-0.05, 0, 0), V(0.01, 2.1, DOOR_Z1 - DOOR_Z0), 0), lam("gsDoor", () => ({ color: "#5d6b52" })));
  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_Z1 - DOOR_Z0 - 0.3, 0.7), M.glass);
  doorGlass.position.set(-0.06, 1.45, (DOOR_Z1 - DOOR_Z0) / 2); doorGlass.rotation.y = -Math.PI / 2; doorGlass.layers.set(NOINK);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), M.metal);
  knob.position.set(-0.07, 1.0, 0.14);
  door.add(doorPanel, doorGlass, knob);
  door.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
  door.position.set(X1, 0, DOOR_Z0);
  root.add(door);
  // door frame + threshold
  b.add(boxGeo(V(X1 - 0.12, 2.1, DOOR_Z0 - 0.08), V(X1 + 0.1, 2.32, DOOR_Z1 + 0.08), 0), M.base);
  b.add(boxGeo(V(X1 - 0.12, 0, DOOR_Z0 - 0.08), V(X1 + 0.1, 0.07, DOOR_Z1 + 0.08), 0), M.base);

  // ---- window on the left wall: real opening + frame + glass (the forecourt shows through) ----
  b.add(boxGeo(V(X0 - 0.14, WIN_Y0 - 0.09, WIN_Z0 - 0.09), V(X0 + 0.04, WIN_Y1 + 0.09, WIN_Z1 + 0.09), 0), M.paintW); // outer frame
  b.add(boxGeo(V(X0 - 0.16, WIN_Y0, WIN_Z0), V(X0 - 0.12, WIN_Y1, WIN_Z1), 0), M.dark); // reveal lining
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(WIN_Z1 - WIN_Z0, WIN_Y1 - WIN_Y0), M.glass);
  winGlass.position.set(X0 - 0.1, (WIN_Y0 + WIN_Y1) / 2, (WIN_Z0 + WIN_Z1) / 2); winGlass.rotation.y = Math.PI / 2; winGlass.layers.set(NOINK);
  root.add(winGlass);
  // muntins
  for (const mz of [-0.75, 0, 0.75]) b.add(boxGeo(V(X0 - 0.1, WIN_Y0, WIN_Z0 + 1.5 + mz - 0.035), V(X0 - 0.02, WIN_Y1, WIN_Z0 + 1.5 + mz + 0.035), 0), M.paintW);
  b.add(boxGeo(V(X0 - 0.1, (WIN_Y0 + WIN_Y1) / 2 - 0.035, WIN_Z0), V(X0 - 0.02, (WIN_Y0 + WIN_Y1) / 2 + 0.035, WIN_Z1), 0), M.paintW);

  // ---- fluorescent tube fixture on the ceiling ----
  const tube = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.16),
    new THREE.MeshBasicMaterial({ color: "#dfeaff" }));
  tube.position.set(0, H - 0.06, -0.6); tube.layers.set(NOINK);
  root.add(tube);
  const tubeFix = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.3), M.metal);
  tubeFix.position.set(0, H - 0.03, -0.6);
  root.add(tubeFix);

  // ---- exterior: forecourt, pumps, truck, neon, skyline ----
  const snow = snowTex();
  snow.wrapS = snow.wrapT = THREE.RepeatWrapping; snow.repeat.set(8, 8);
  const snowM = lam("gsSnowX", () => ({ map: snow }));
  b.add(quadUp(-60, 60, -60, 60, 30, 30, -0.02), snowM); // snow field
  // road: darker strip along z = -8 with a centre line
  const roadM = lam("gsRoad", () => ({ color: "#3a3d44" }));
  b.add(quadUp(-60, 60, -14, -6, 60, 0.2, 0.0), roadM);
  const lineM = lam("gsLine", () => ({ color: "#c9b96a" }));
  b.add(quadUp(-60, 60, -9.8, -9.6, 60, 0.05, 0.005), lineM);
  // pumps outside the window (two, classic twin-hose)
  for (const [px, pz] of [[-6.4, 0.4], [-6.4, 2.2]] as const) {
    b.add(boxGeo(V(px - 0.32, 0, pz - 0.24), V(px + 0.32, 1.5, pz + 0.24), 0), M.paintB);
    b.add(boxGeo(V(px - 0.34, 1.28, pz - 0.26), V(px + 0.34, 1.5, pz + 0.26), 0), M.paintR);
    b.add(boxGeo(V(px - 0.1, 1.5, pz - 0.1), V(px + 0.1, 1.72, pz + 0.1), 0), M.metal);
    b.add(boxGeo(V(px - 0.2, 0.35, pz + 0.24), V(px + 0.2, 0.5, pz + 0.3), 0), M.dark); // meter face
  }
  // parked pickup truck, three-quarter view through the window
  {
    const tx = -10.5, tz = -0.6, ry = 0.5;
    const part = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => {
      const g = boxGeo(V(x0, y0, z0), V(x1, y1, z1), 0);
      const mm = new THREE.Matrix4().makeRotationY(ry).setPosition(tx, 0, tz);
      b.add(g, m, mm);
    };
    part(-1.9, 0.55, -0.85, 1.9, 1.15, 0.85, M.truck);            // bed walls approx (box)
    part(-1.9, 0.4, -0.8, 1.9, 0.62, 0.8, M.dark);               // chassis
    part(-1.1, 1.1, -0.8, 1.1, 1.75, 0.8, M.truckCab);           // cab
    part(-0.95, 1.15, -0.82, -0.2, 1.6, -0.78, M.glass);         // windshield hint
    for (const [wx, wz] of [[-1.2, -0.9], [1.2, -0.9], [-1.2, 0.9], [1.2, 0.9]] as const) {
      const wg = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 12); wg.rotateX(Math.PI / 2);
      b.add(wg, M.tire, new THREE.Matrix4().makeRotationY(ry).setPosition(tx + wx, 0.34, tz + wz));
    }
    part(-0.1, 1.72, -0.8, 0.1, 1.95, 0.8, M.metal);             // bed rail
  }
  // neon sign on the exterior wall beside the window
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75),
    new THREE.MeshBasicMaterial({ map: neonTex(), transparent: false, toneMapped: false, color: new THREE.Color(2.2, 1.4, 1.9) }));
  neon.position.set(X0 - 0.35, 2.6, 2.6); neon.rotation.y = Math.PI / 2; neon.layers.set(NOINK);
  const neonBack = new THREE.Mesh(boxGeo(V(X0 - 0.42, 2.2, 1.9), V(X0 - 0.3, 3.0, 3.3), 0), M.dark);
  root.add(neonBack); root.add(neon);
  // distant town silhouette + power poles
  const silM = lam("gsSil", () => ({ color: "#141a26" }));
  for (const [bx, bz, bw, bh] of [[-22, -18, 6, 7], [-12, -22, 8, 10], [8, -20, 7, 8], [20, -24, 9, 12], [-30, -12, 5, 6]] as const)
    b.add(boxGeo(V(bx - bw / 2, 0, bz - 1.5), V(bx + bw / 2, bh, bz + 1.5), 0), silM);
  for (const px of [-16, 0, 16]) {
    b.add(boxGeo(V(px - 0.06, 0, -12.2), V(px + 0.06, 5.4, -12.08), 0), silM);
    b.add(boxGeo(V(px - 0.7, 5.2, -12.25), V(px + 0.7, 5.32, -12.05), 0), silM);
  }
  // roof slab over the room (seen from low angles through the window? keep it simple: flat roof)
  b.add(boxGeo(V(X0 - 0.4, H, Z0 - 0.4), V(X1 + 0.4, H + 0.18, Z1 + 0.4), 4), lam("gsRoof", () => ({ color: "#3a3f4a" })));

  // canopy over the pumps
  for (const px of [-6.4]) {
    for (const pz of [0.4, 2.2]) b.add(new THREE.CylinderGeometry(0.07, 0.07, 2.6, 8).translate(0, 1.3, 0), M.metal,
      new THREE.Matrix4().makeTranslation(px - 0.5, 0, pz));
    b.add(boxGeo(V(px - 1.4, 2.5, -0.6), V(px + 1.4, 2.62, 3.4), 0), M.paintR);
    b.add(boxGeo(V(px - 1.45, 2.62, -0.65), V(px + 1.45, 2.72, 3.45), 0), M.paintW);
  }

  b.build(root);

  // falling snow: instanced quads drifting down outside the window
  const SNOW_N = 500;
  const snowGeo = new THREE.PlaneGeometry(0.035, 0.035);
  const snowMat = new THREE.MeshBasicMaterial({ color: "#e8f0fa", transparent: true, opacity: 0.85, depthWrite: false });
  snowMat.toneMapped = false; snowMat.color.setScalar(1.4);
  const flakes = new THREE.InstancedMesh(snowGeo, snowMat, SNOW_N);
  flakes.frustumCulled = false; flakes.layers.set(NOINK);
  root.add(flakes);
  const fpos = new Float32Array(SNOW_N * 3), fseed = new Float32Array(SNOW_N);
  for (let i = 0; i < SNOW_N; i++) {
    fpos[i * 3] = X0 - 0.5 - Math.random() * 14;
    fpos[i * 3 + 1] = Math.random() * 6;
    fpos[i * 3 + 2] = -4 + Math.random() * 14;
    fseed[i] = Math.random() * 100;
  }
  const fm = new THREE.Matrix4(), fq = new THREE.Quaternion(), fs = new THREE.Vector3(1, 1, 1), fp = new THREE.Vector3();

  // sight lines for culling were computed by the caller before build (set.ts uses inTheWay during build);
  // export a helper so world.ts can set them before constructing the set — done via setSightLines import.

  const update = (t: number, cam: THREE.PerspectiveCamera) => {
    // ---- door: opens as Arthur arrives (8.0-8.5), closes after he is gone (9.3-9.9) ----
    const open = smooth((t - 8.0) / 0.45) - smooth((t - 9.3) / 0.55);
    door.rotation.y = -open * 1.8; // swings into the room (hinge at z = DOOR_Z0 edge)
    // ---- ledger slides toward Arthur during the push beat (0.8-2.2 s) ----
    const push = smooth((t - 0.8) / 1.3);
    ledger.position.z = -1.25 - 0.55 * push;
    ledger.position.x = -0.35 + 0.12 * Math.sin(push * Math.PI);
    // ---- neon flicker: steady with occasional dips ----
    const fl = Math.sin(t * 31.7) * Math.sin(t * 7.3) > 0.965 ? 0.25 : 1;
    (neon.material as THREE.MeshBasicMaterial).color.setRGB(2.2 * fl, 1.4 * fl, 1.9 * fl);
    // ---- fluorescent shimmer ----
    (tube.material as THREE.MeshBasicMaterial).color.setScalar(0.9 + 0.1 * Math.sin(t * 43) * Math.sin(t * 3.1));
    // ---- snow ----
    cam.getWorldQuaternion(fq);
    for (let i = 0; i < SNOW_N; i++) {
      const sd = fseed[i];
      let y = (fpos[i * 3 + 1] - t * (0.35 + (sd % 1) * 0.3)) % 6; if (y < 0) y += 6;
      const x = fpos[i * 3] + Math.sin(t * 0.7 + sd) * 0.4 + t * 0.12 % 1;
      fp.set(x - Math.floor(x / 14) * 14 - 7 + X0 - 0.5, y, fpos[i * 3 + 2]);
      flakes.setMatrixAt(i, fm.compose(fp, fq, fs));
    }
    flakes.instanceMatrix.needsUpdate = true;
  };
  return { root, update };
}

/** compute the sight lines the set culler uses: every shot camera across its frames */
export function gasSightLines(): ReturnType<typeof buildSight> {
  return buildSight();
}
function buildSight() {
  const out: { o: THREE.Vector3; d: THREE.Vector3; len: number; core: boolean }[] = [];
  for (const s of SHOTS) for (let f = s.a - 4; f < s.b + 4; f += 3) {
    const c = camAt(s.id, Math.max(0, f)), o = V(c.pos[0], c.pos[1], c.pos[2]), look = V(c.look[0], c.look[1], c.look[2]);
    const fw = look.clone().sub(o), len = fw.length();
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (16 / 9);
    for (const [sx, sy] of [[0, 0], [-0.7, 0], [0.7, 0], [0, 0.6], [0, -0.4]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
}
