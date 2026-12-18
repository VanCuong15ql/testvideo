// Seamstress page1 sets: a midnight sewing workshop (1.1), a luxury bedroom (1.2),
// a half-lit hallway (1.3). Static pieces merge into Batch meshes; a few props animate in update().
// All materials go through the two-tone lam() kit; emissive practicals sit on NOINK so they never get inked.
import * as THREE from "three";
import { Batch, lam, boxGeo, quadUp, wallQuad, V } from "../geo";
import { ctex, rep } from "../paint";
import { NOINK } from "../ink";

// ---------------- shared textures ----------------
const plaster = (key: string, col: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) { const v = r(); g.fillStyle = `rgba(${30 + v * 50 | 0},${30 + v * 50 | 0},${30 + v * 50 | 0},0.04)`; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 3); }
});
const woodFloor = () => ctex("ssWood", 512, 512, (g, r) => {
  g.fillStyle = "#6d5138"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = `rgba(${80 + r() * 40 | 0},${58 + r() * 30 | 0},${38 + r() * 20 | 0},0.55)`; g.fillRect(0, y, 512, 62);
    g.strokeStyle = "rgba(34,24,16,0.75)"; g.lineWidth = 3; g.strokeRect(-2, y, 516, 64);
    for (let i = 0; i < 3; i++) { g.strokeStyle = "rgba(52,38,24,0.3)"; g.lineWidth = 1.4; const gy = y + 10 + r() * 44; g.beginPath(); g.moveTo(0, gy); g.bezierCurveTo(170, gy + r() * 5 - 2.5, 340, gy + r() * 5 - 2.5, 512, gy); g.stroke(); }
  }
});
const carpet = () => ctex("ssCarpet", 512, 512, (g, r) => {
  g.fillStyle = "#5d4a52"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = r(); g.fillStyle = `rgba(${90 + v * 60 | 0},${70 + v * 50 | 0},${80 + v * 55 | 0},0.16)`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  g.strokeStyle = "rgba(220,200,190,0.12)"; g.lineWidth = 6;
  for (let i = 0; i < 4; i++) { g.strokeRect(40 + i * 12, 40 + i * 12, 512 - 80 - i * 24, 512 - 80 - i * 24); }
});
const wallpaper = () => ctex("ssWallp", 512, 512, (g, r) => {
  g.fillStyle = "#e6d9c4"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(190,160,140,0.20)";
  for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) {
    g.beginPath(); g.ellipse(x + 32 + (y / 64 % 2) * 32, y + 32, 14, 22, 0, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 700; i++) { const v = r(); g.fillStyle = `rgba(${120 + v * 60 | 0},${100 + v * 50 | 0},${80 + v * 40 | 0},0.05)`; g.fillRect(r() * 512, r() * 512, 3, 3); }
});
const snowOut = () => ctex("ssSnow", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#0a1226"); gr.addColorStop(0.7, "#16233f"); gr.addColorStop(1, "#dfe8f4");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.fillRect(r() * 512, r() * 380, 1 + r() * 2, 1 + r() * 2); }
});
const photoTex = (key: string, a: string, b: string, c: string) => ctex(key, 128, 160, (g) => {
  g.fillStyle = "#efe6d2"; g.fillRect(0, 0, 128, 160);
  g.fillStyle = a; g.fillRect(10, 10, 108, 96);
  g.fillStyle = b; g.beginPath(); g.ellipse(64, 62, 22, 26, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = c; g.fillRect(10, 116, 108, 8); g.fillRect(24, 130, 80, 6);
});
const clockTex = () => ctex("ssClock", 128, 128, (g) => {
  g.fillStyle = "#f4efe2"; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#3a3428"; g.lineWidth = 6; g.stroke();
  g.strokeStyle = "#3a3428"; g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 34); g.stroke();            // hour ~3
  g.beginPath(); g.moveTo(64, 64); g.lineTo(88, 70); g.stroke();          // minute ~17
  g.fillStyle = "#3a3428"; g.beginPath(); g.arc(64, 64, 5, 0, Math.PI * 2); g.fill();
});

export type SeamSet = { root: THREE.Group; update: (t: number, cam: THREE.PerspectiveCamera, shot: number) => void };

const emissive = (color: string, w: number, h: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
  m.layers.set(NOINK);
  return m;
};

// ================= 1.1 WORKSHOP =================
export function buildWorkshop(parent: THREE.Object3D): SeamSet {
  const root = new THREE.Group(); parent.add(root);
  const b = new Batch();
  const X0 = -4.5, X1 = 4.5, Z0 = -3, Z1 = 3, H = 3.2;
  const M: Record<string, THREE.Material> = {};
  M.wall = lam("ssWallW", () => ({ map: plaster("ssWallW", "#8f7f6a") }));
  M.floor = lam("ssFloorW", () => ({ map: rep(woodFloor(), 4, 4) }));
  M.ceil = lam("ssCeilW", () => ({ color: "#cfc4ae", side: THREE.DoubleSide }));
  M.woodD = lam("ssWoodD", () => ({ map: rep(woodFloor(), 1, 1), color: "#7a5f45" }));
  M.metal = lam("ssMetal", () => ({ color: "#8b9099" }));
  M.dark = lam("ssDark", () => ({ color: "#2c2a30" }));
  M.cream = lam("ssCream", () => ({ color: "#d8cbb2" }));
  M.dress = lam("ssDress", () => ({ color: "#efe9dd" }));
  M.fabric = lam("ssFabric", () => ({ color: "#7a4a52" }));
  M.rug = lam("ssRug", () => ({ color: "#5d4a52" }));

  b.add(quadUp(X0, X1, Z0, Z1, 9, 6), M.floor);
  b.add(quadUp(X0, X1, Z0, Z1, 9, 6, H), M.ceil);
  b.add(wallQuad(X0, X1, Z0, 1, 0, H), M.wall);   // back wall +z
  b.add(wallQuad(X1, X0, Z1, -1, 0, H), M.wall);  // front wall -z
  // back wall carries the window as a lit "outside" plane proud of the wall (reads as a window at storyboard distance)
  const WX0 = -4.3, WX1 = -2.7, WY0 = 1.0, WY1 = 2.2;
  const outM = new THREE.MeshBasicMaterial({ map: snowOut() });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0, WY1 - WY0), outM);
  win.position.set((WX0 + WX1) / 2, (WY0 + WY1) / 2, Z0 + 0.02); win.layers.set(NOINK);
  root.add(win);
  // window frame + muntins
  b.add(boxGeo(V(WX0 - 0.1, WY0 - 0.08, Z0 - 0.02), V(WX1 + 0.1, WY1 + 0.08, Z0 + 0.06), 0), M.cream);
  for (const mx of [-3.75, -3.5]) b.add(boxGeo(V(mx - 0.03, WY0, Z0 + 0.02), V(mx + 0.03, WY1, Z0 + 0.05), 0), M.cream);
  b.add(boxGeo(V(WX0, (WY0 + WY1) / 2 - 0.03, Z0 + 0.02), V(WX1, (WY0 + WY1) / 2 + 0.03, Z0 + 0.05), 0), M.cream);
  // side walls solid
  b.add(boxGeo(V(X0 - 0.08, 0, Z0), V(X0, H, Z1), 4), M.wall);
  b.add(boxGeo(V(X1, 0, Z0), V(X1 + 0.08, H, Z1), 4), M.wall);
  // door on right wall x=X1, z in [-0.5,0.5]
  b.add(boxGeo(V(X1 - 0.1, 2.1, -0.58), V(X1 + 0.1, 2.32, 0.58), 0), M.dark);
  const door = new THREE.Mesh(boxGeo(V(X1 - 0.06, 0, -0.5), V(X1 - 0.02, 2.1, 0.5), 0), lam("ssDoor", () => ({ color: "#5d4a38" })));
  door.castShadow = true; root.add(door);
  // rug under the machine area
  b.add(boxGeo(V(-2.6, 0.005, -2.6), V(0.6, 0.02, -0.6), 0), M.rug);

  // ---- sewing machine at (-1.4,0,-1.5) ----
  const mx = -1.4, mz = -1.5;
  b.add(boxGeo(V(mx - 0.42, 0, mz - 0.35), V(mx + 0.42, 0.12, mz + 0.35), 0), M.dark);            // base
  b.add(boxGeo(V(mx - 0.38, 0.12, mz - 0.3), V(mx + 0.38, 0.62, mz + 0.05), 0), M.cream);         // body
  b.add(boxGeo(V(mx - 0.1, 0.62, mz - 0.32), V(mx + 0.1, 1.15, mz - 0.18), 0), M.metal);          // column
  b.add(boxGeo(V(mx - 0.34, 1.02, mz - 0.42), V(mx + 0.34, 1.12, mz - 0.1), 0), M.dark);          // arm
  const needle = new THREE.Mesh(boxGeo(V(mx - 0.015, 0.55, mz - 0.24), V(mx + 0.015, 0.98, mz - 0.2), 0), M.metal);
  root.add(needle);
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 20).rotateZ(Math.PI / 2), M.dark);
  wheel.position.set(mx - 0.44, 0.55, mz - 0.05); wheel.castShadow = true; root.add(wheel);
  // pedal
  b.add(boxGeo(V(mx + 0.3, 0.02, mz + 0.15), V(mx + 0.6, 0.06, mz + 0.4), 0), M.dark);

  // ---- work table at (1.3,0,-1.7) ----
  const tx = 1.3, tz = -1.7;
  b.add(boxGeo(V(tx - 0.9, 0.74, tz - 0.55), V(tx + 0.9, 0.8, tz + 0.55), 1.2), M.woodD);
  for (const [lx, lz] of [[-0.8, -0.45], [0.8, -0.45], [-0.8, 0.45], [0.8, 0.45]] as const)
    b.add(boxGeo(V(tx + lx - 0.04, 0, tz + lz - 0.04), V(tx + lx + 0.04, 0.74, tz + lz + 0.04), 0), M.woodD);
  // fabric scraps, spools, rulers
  b.add(boxGeo(V(tx - 0.5, 0.8, tz - 0.3), V(tx + 0.1, 0.815, tz + 0.2), 0), M.fabric);
  b.add(boxGeo(V(tx + 0.25, 0.8, tz - 0.35), V(tx + 0.55, 0.83, tz + 0.05), 0), lam("ssFab2", () => ({ color: "#c9b48a" })));
  for (let i = 0; i < 4; i++)
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10).translate(0, 0.86, 0), lam(`spool${i}`, () => ({ color: ["#a33b32", "#3a6ea5", "#c9a13a", "#4a7a4f"][i] })),
      new THREE.Matrix4().makeTranslation(tx - 0.6 + i * 0.22, 0, tz + 0.3));
  b.add(boxGeo(V(tx - 0.2, 0.8, tz + 0.25), V(tx + 0.4, 0.82, tz + 0.32), 0), M.metal); // ruler

  // ---- mannequin with the wedding dress at (3.1,0,-2.55) ----
  const ax = 3.1, az = -2.55;
  b.add(new THREE.CylinderGeometry(0.03, 0.05, 1.5, 8).translate(0, 0.75, 0), M.dark, new THREE.Matrix4().makeTranslation(ax, 0, az));
  b.add(new THREE.CylinderGeometry(0.05, 0.3, 0.1, 12).translate(0, 0.05, 0), M.dark, new THREE.Matrix4().makeTranslation(ax, 0, az));
  b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 12).translate(0, 0.25, 0), M.dark, new THREE.Matrix4().makeTranslation(ax, 0.9, az)); // torso form
  b.add(new THREE.CylinderGeometry(0.1, 0.12, 0.28, 10).translate(0, 0.14, 0), M.dark, new THREE.Matrix4().makeTranslation(ax, 1.3, az)); // neck/head form
  // dress: skirt cone + bodice
  const skirt = new THREE.CylinderGeometry(0.18, 0.62, 1.15, 18, 1, true);
  b.add(skirt, M.dress, new THREE.Matrix4().makeTranslation(ax, 0.62, az));
  b.add(new THREE.CylinderGeometry(0.2, 0.24, 0.5, 14).translate(0, 0.25, 0), M.dress, new THREE.Matrix4().makeTranslation(ax, 1.15, az));
  // train spilling forward
  b.add(boxGeo(V(ax - 0.5, 0.02, az + 0.2), V(ax + 0.5, 0.05, az + 0.75), 0), M.dress);

  // ---- shelf + photo wall on back wall ----
  b.add(boxGeo(V(-0.2, 1.55, Z0 + 0.1), V(2.0, 1.62, Z0 + 0.42), 0), M.woodD);
  b.add(boxGeo(V(-0.2, 2.15, Z0 + 0.1), V(2.0, 2.22, Z0 + 0.42), 0), M.woodD);
  const p1 = photoTex("ph1", "#7a8a6a", "#e8d9b8", "#6a5a48");
  const p2 = photoTex("ph2", "#8a7a9a", "#d8c8e0", "#5a4a60");
  const p3 = photoTex("ph3", "#a88a6a", "#e0c8a8", "#6a4a3a");
  const frameM = (tex: THREE.Texture, x: number, y: number, w = 0.34, h = 0.42) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: 0xbfbfbf }));
    m.position.set(x, y, Z0 + 0.16); m.layers.set(NOINK); root.add(m);
    b.add(boxGeo(V(x - w / 2 - 0.02, y - h / 2 - 0.02, Z0 + 0.1), V(x + w / 2 + 0.02, y + h / 2 + 0.02, Z0 + 0.14), 0), M.dark);
  };
  frameM(p1, -1.6, 1.9); frameM(p2, -0.7, 1.95, 0.4, 0.5); frameM(p3, 1.1, 1.9);
  frameM(photoTex("ph4", "#6a7a8a", "#c8d8e8", "#4a5a6a"), 1.7, 2.3, 0.3, 0.38);

  // ---- hanging lamp over the machine ----
  b.add(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 6).translate(0, 0.35, 0), M.dark, new THREE.Matrix4().makeTranslation(mx, H - 0.7, mz));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.24, 16, 1, true), lam("ssLampSh", () => ({ color: "#3f5a44", side: THREE.DoubleSide })));
  shade.position.set(mx, H - 1.0, mz); shade.castShadow = true; root.add(shade);
  const bulb = emissive("#ffd9a0", 0.3, 0.3); bulb.position.set(mx, H - 1.12, mz); root.add(bulb);

  b.build(root);
  return {
    root,
    update: (t, _cam, shot) => {
      // needle bar vibrates while she sews (shots 2-3); stops after the collapse
      const sewing = shot >= 2 && shot <= 3;
      needle.position.y = sewing ? 0.985 + Math.sin(t * 22) * 0.008 : 0.985;
      wheel.rotation.y = sewing ? t * 6 : 0;
    },
  };
}

// ================= 1.2 BEDROOM =================
export function buildBedroom(parent: THREE.Object3D): SeamSet {
  const root = new THREE.Group(); parent.add(root);
  const b = new Batch();
  const X0 = -4.5, X1 = 4.5, Z0 = -3, Z1 = 3, H = 3.4;
  const M: Record<string, THREE.Material> = {};
  M.wall = lam("ssWallB", () => ({ map: plaster("ssWallB", "#d9c9ae") }));
  M.floor = lam("ssFloorB", () => ({ map: rep(carpet(), 6, 6) }));
  M.ceil = lam("ssCeilB", () => ({ color: "#efe6d4", side: THREE.DoubleSide }));
  M.wood = lam("ssWoodB", () => ({ map: rep(woodFloor(), 1, 1), color: "#8a6a4e" }));
  M.silk = lam("ssSilk", () => ({ color: "#b76e86" }));
  M.blanket = lam("ssBlanket", () => ({ color: "#7a5a6e" }));
  M.pillow = lam("ssPillow", () => ({ color: "#f4efe4" }));
  M.frame = lam("ssFrame", () => ({ color: "#4a3a2c" }));
  M.mirror = new THREE.MeshLambertMaterial({ color: "#aebfd0" });

  b.add(quadUp(X0, X1, Z0, Z1, 9, 6), M.floor);
  b.add(quadUp(X0, X1, Z0, Z1, 9, 6, H), M.ceil);
  b.add(wallQuad(X0, X1, Z0, 1, 0, H), M.wall);
  b.add(wallQuad(X1, X0, Z1, -1, 0, H), M.wall);
  b.add(boxGeo(V(X0 - 0.08, 0, Z0), V(X0, H, Z1), 4), M.wall);
  // right wall with door opening (x=X1, z 0.2..1.0)
  b.add(boxGeo(V(X1, 0, Z0), V(X1 + 0.08, H, 0.2), 4), M.wall);
  b.add(boxGeo(V(X1, 0, 1.0), V(X1 + 0.08, H, Z1), 4), M.wall);
  b.add(boxGeo(V(X1, 2.1, 0.2), V(X1 + 0.08, H, 1.0), 4), M.wall);
  b.add(boxGeo(V(X1 - 0.1, 2.1, 0.12), V(X1 + 0.1, 2.32, 1.08), 0), M.frame); // door frame
  b.add(boxGeo(V(X1 - 0.1, 0, 0.12), V(X1 + 0.1, 0.07, 1.08), 0), M.frame);
  const bdoor = new THREE.Mesh(boxGeo(V(X1 - 0.05, 0, 0.25), V(X1 - 0.01, 2.1, 0.95), 0), lam("ssBdoor", () => ({ color: "#6a4a3a" })));
  bdoor.castShadow = true; root.add(bdoor);
  // baseboards
  b.add(boxGeo(V(X0, 0, Z0), V(X1, 0.14, Z0 + 0.02), 0), M.wood);
  b.add(boxGeo(V(X0, 0, Z1 - 0.02), V(X1, 0.14, Z1), 0), M.wood);

  // ---- bed: headboard z=-2.7, extends to z=-0.9, x -2.7..-0.7 ----
  b.add(boxGeo(V(-2.8, 0, -2.75), V(-0.6, 0.35, -0.85), 0), M.wood);              // frame
  b.add(boxGeo(V(-2.75, 0.35, -2.7), V(-0.65, 0.55, -0.9), 0), M.pillow);          // mattress edge
  b.add(boxGeo(V(-2.7, 0.55, -2.65), V(-0.7, 0.75, -0.95), 0), M.blanket);         // blanket top
  b.add(boxGeo(V(-2.75, 0.75, -2.6), V(-0.75, 1.15, -2.35), 0), M.wood);           // headboard
  // pillows
  b.add(boxGeo(V(-2.5, 0.55, -2.35), V(-1.7, 0.72, -2.0), 0), M.pillow);
  b.add(boxGeo(V(-1.6, 0.55, -2.35), V(-0.85, 0.72, -2.0), 0), M.pillow);
  // nightstand + lamp (right of bed)
  b.add(boxGeo(V(-0.4, 0, -2.6), V(0.1, 0.6, -2.2), 0), M.wood);
  b.add(new THREE.CylinderGeometry(0.09, 0.12, 0.3, 10).translate(0, 0.15, 0), M.frame, new THREE.Matrix4().makeTranslation(-0.15, 0.6, -2.4));
  const blamp = emissive("#ffc98a", 0.22, 0.22); blamp.position.set(-0.15, 0.92, -2.4); root.add(blamp);

  // ---- window left of back wall + silk curtains ----
  const WX0 = -4.15, WX1 = -2.95, WY0 = 1.1, WY1 = 2.3;
  const winB = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0, WY1 - WY0), new THREE.MeshBasicMaterial({ map: snowOut() }));
  winB.position.set((WX0 + WX1) / 2, (WY0 + WY1) / 2, Z0 + 0.02); winB.layers.set(NOINK); root.add(winB);
  b.add(boxGeo(V(WX0 - 0.1, WY0 - 0.08, Z0 - 0.02), V(WX1 + 0.1, WY1 + 0.08, Z0 + 0.06), 0), M.frame);
  for (const cx of [WX0 - 0.15, WX1 + 0.15])
    b.add(boxGeo(V(cx - 0.14, 0.4, Z0 + 0.05), V(cx + 0.14, H - 0.2, Z0 + 0.25), 0), M.silk);
  b.add(boxGeo(V(WX0 - 0.3, WY1 + 0.05, Z0 + 0.05), V(WX1 + 0.3, WY1 + 0.22, Z0 + 0.3), 0), M.silk); // valance
  // warm light strip under the valance (moonlight through curtains)
  const curtainLight = emissive("#ffeca0", WX1 - WX0 + 0.3, 0.04);
  curtainLight.position.set((WX0 + WX1) / 2, WY1 + 0.12, Z0 + 0.15);
  root.add(curtainLight);

  // ---- big mirror on back wall right (x 1.5..3.6) ----
  b.add(boxGeo(V(1.45, 0.85, Z0 + 0.02), V(3.65, 2.5, Z0 + 0.1), 0), M.frame);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.6), M.mirror);
  glass.position.set(2.55, 1.68, Z0 + 0.11); root.add(glass);
  // clock above the mirror: 3:17
  const clock = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: clockTex(), toneMapped: false }));
  clock.position.set(0.9, 2.6, Z0 + 0.03); clock.layers.set(NOINK); root.add(clock);
  b.add(boxGeo(V(0.62, 2.32, Z0 + 0.02), V(1.18, 2.88, Z0 + 0.06), 0), M.frame);

  // ---- dresser + rug ----
  b.add(boxGeo(V(3.4, 0, -1.2), V(4.3, 0.95, -0.4), 0), M.wood);
  b.add(boxGeo(V(3.35, 0.95, -1.25), V(4.35, 1.0, -0.35), 0), M.frame);
  b.add(boxGeo(V(-3.6, 0.005, -0.4), V(0.4, 0.02, 2.4), 0), M.silk); // rug runner

  b.build(root);
  const doorG = bdoor; // shake handled below via group? keep static; rattle sold by Willa + fx
  return {
    root,
    update: (_t, _cam, shot) => {
      // door rattles during shot 14: jitter the panel a touch
      if (shot === 14) doorG.position.x = Math.sin(_t * 40) * 0.006;
      else doorG.position.x = 0;
    },
  };
}

// ================= 1.3 HALLWAY =================
export function buildHall(parent: THREE.Object3D): SeamSet {
  const root = new THREE.Group(); parent.add(root);
  const b = new Batch();
  // corridor along -z: x [-2.3,2.3], z [-6,3], h 3.0
  const X0 = -2.3, X1 = 2.3, Z0 = -6, Z1 = 3, H = 3.0;
  const M: Record<string, THREE.Material> = {};
  M.wall = lam("ssWallH", () => ({ map: wallpaper() }));
  M.floor = lam("ssFloorH", () => ({ map: rep(woodFloor(), 5, 8) }));
  M.ceil = lam("ssCeilH", () => ({ color: "#ded4c0", side: THREE.DoubleSide }));
  M.runner = lam("ssRunner", () => ({ color: "#6a3a44" }));
  M.wood = lam("ssWoodH", () => ({ color: "#7a5a40" }));
  M.frame = lam("ssFrameH", () => ({ color: "#4a3a2c" }));
  M.dark = lam("ssDarkH", () => ({ color: "#2c2a30" }));

  b.add(quadUp(X0, X1, Z0, Z1, 4.6, 9), M.floor);
  b.add(quadUp(X0, X1, Z0, Z1, 4.6, 9, H), M.ceil);
  b.add(wallQuad(X0, X1, Z0, 1, 0, H), M.wall);   // end wall (child's room door here)
  b.add(wallQuad(X1, X0, Z1, -1, 0, H), M.wall);  // behind camera
  // left wall with bedroom door opening z[-1.1,-0.3]
  b.add(boxGeo(V(X0 - 0.08, 0, Z0), V(X0, H, -1.1), 4), M.wall);
  b.add(boxGeo(V(X0 - 0.08, 0, -0.3), V(X0, H, Z1), 4), M.wall);
  b.add(boxGeo(V(X0 - 0.08, 2.1, -1.1), V(X0, H, -0.3), 4), M.wall);
  b.add(boxGeo(V(X0 - 0.1, 2.1, -1.18), V(X0 + 0.06, 2.32, -0.22), 0), M.frame);
  b.add(boxGeo(V(X0 - 0.1, 0, -1.18), V(X0 + 0.06, 0.07, -0.22), 0), M.frame);
  const hdoor = new THREE.Mesh(boxGeo(V(X0 - 0.04, 0, -1.05), V(X0, 2.1, -0.35), 0), lam("ssHdoor", () => ({ color: "#6a4a38" })));
  hdoor.castShadow = true; root.add(hdoor);
  // right wall solid
  b.add(boxGeo(V(X1, 0, Z0), V(X1 + 0.08, H, Z1), 4), M.wall);
  // runner rug
  b.add(boxGeo(V(-0.8, 0.005, -5.6), V(0.8, 0.02, 2.6), 0), M.runner);
  // child's room door on end wall z=Z0: dark doorway + warm light slit under the door
  b.add(boxGeo(V(-0.75, 0, Z0 - 0.02), V(0.75, 2.3, Z0 + 0.06), 0), M.frame);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.24), new THREE.MeshBasicMaterial({ color: "#0a0a12" }));
  dark.position.set(0, 1.12, Z0 + 0.02); dark.layers.set(NOINK); root.add(dark);
  const slit = emissive("#ffcf8a", 1.3, 0.05); slit.position.set(0, 0.035, Z0 + 0.04); root.add(slit);
  const cdoor = new THREE.Mesh(boxGeo(V(-0.7, 0, Z0 - 0.04), V(0.7, 2.3, Z0), 0), lam("ssCdoor", () => ({ color: "#54402e" })));
  cdoor.castShadow = true; root.add(cdoor);
  // ceiling lights: one lit (z=1.5), one dead (z=-3.5)
  for (const [z, on] of [[1.5, true], [-3.5, false]] as const) {
    b.add(boxGeo(V(-0.5, H - 0.08, z - 0.18), V(0.5, H, z + 0.18), 0), M.frame);
    if (on) { const l = emissive("#e8f0ff", 0.8, 0.16); l.rotation.x = Math.PI / 2; l.position.set(0, H - 0.09, z); root.add(l); }
    else { const l = emissive("#3a3f4a", 0.8, 0.16); l.rotation.x = Math.PI / 2; l.position.set(0, H - 0.09, z); root.add(l); }
  }
  // pictures + plant
  const pic = ctex("ssPic", 128, 160, (g) => { g.fillStyle = "#c8b89a"; g.fillRect(0, 0, 128, 160); g.fillStyle = "#7a8a6a"; g.beginPath(); g.ellipse(64, 70, 30, 36, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#5a4a3a"; g.fillRect(20, 120, 88, 8); });
  for (const [x, y, z, ry] of [[1.9, 1.8, -2.0, -Math.PI / 2], [1.9, 1.7, -4.5, -Math.PI / 2], [-1.9, 1.8, -4.0, Math.PI / 2]] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshBasicMaterial({ map: pic, toneMapped: false, color: 0xa8a8a8 }));
    m.position.set(x, y, z); m.rotation.y = ry; m.layers.set(NOINK); root.add(m);
  }
  b.add(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 10).translate(0, 0.15, 0), lam("ssPot", () => ({ color: "#8a5a3a" })), new THREE.Matrix4().makeTranslation(1.7, 0, -0.2));
  b.add(new THREE.ConeGeometry(0.3, 0.7, 8).translate(0, 0.35, 0), lam("ssLeaf", () => ({ color: "#4a6a44" })), new THREE.Matrix4().makeTranslation(1.7, 0.3, -0.2));

  b.build(root);
  return {
    root,
    update: (_t, _cam, _shot) => { /* hallway is static; flicker could go here */ },
  };
}

export const buildSeamSet = (scene: "workshop" | "bedroom" | "hall", parent: THREE.Object3D): SeamSet =>
  scene === "workshop" ? buildWorkshop(parent) : scene === "bedroom" ? buildBedroom(parent) : buildHall(parent);
