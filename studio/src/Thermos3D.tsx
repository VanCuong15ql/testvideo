import React, { Suspense, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { useCurrentFrame, useVideoConfig, staticFile } from 'remotion';
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';

// "Thermos" scene in 3D: classroom, wrong thermos, friend leaning in, crush staring across the aisle.
// Beats from script/thermos/page1.txt. All motion is a pure function of the Remotion frame.
// KayKit Adventurers GLBs (CC0) share one rig: head/chest/spine bones allow procedural acting on top of clips.

const DURATION = 360; // 12 s @ 30 fps

const smooth = (t: number, a: number, b: number) => THREE.MathUtils.smoothstep(t, a, b);
const pulse = (t: number, c: number, w: number) => smooth(t, c - w, c) * (1 - smooth(t, c + w * 0.4, c + w * 1.6));
const yawTo = (fx: number, fz: number, tx: number, tz: number) => Math.atan2(tx - fx, tz - fz);
const lerp = THREE.MathUtils.lerp;

// ---------------------------------------------------------------- characters

type Beat = { t0: number; t1?: number; clip: string };
type HeadPose = { pitch?: number; yaw?: number; roll?: number };

function findClip(animations: THREE.AnimationClip[], name: string) {
  const n = name.toLowerCase();
  return (
    animations.find((c) => c.name.toLowerCase() === n) ??
    animations.find((c) => c.name.toLowerCase().includes(n))
  );
}

function Actor({
  url,
  position,
  ry = 0,
  base,
  beats = [],
  headPose,
  groupPose,
}: {
  url: string;
  position: [number, number, number];
  ry?: number;
  base: string;
  beats?: Beat[];
  headPose?: (t: number) => HeadPose;
  groupPose?: (t: number) => { x?: number; z?: number; rx?: number };
}) {
  const { scene, animations } = useGLTF(staticFile(url));
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const { object, mixer, acts, offsets } = useMemo(() => {
    const object = skeletonClone(scene);
    object.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    const mixer = new THREE.AnimationMixer(object);
    const wanted = [base, ...beats.map((b) => b.clip)];
    const acts: Record<string, { action: THREE.AnimationAction; dur: number }> = {};
    const offsets: Record<string, number> = {};
    for (const name of wanted) {
      const clip = findClip(animations, name);
      if (!clip) continue;
      const action = mixer.clipAction(clip);
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.play();
      acts[name] = { action, dur: clip.duration };
    }
    for (const b of beats) if (offsets[b.clip] === undefined) offsets[b.clip] = b.t0;
    return { object, mixer, acts, offsets };
    // base/beats are constant per actor — captured on first load only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, animations]);

  const gp = groupPose?.(t) ?? {};

  useFrame(() => {
    // clip weights: base = 1 - specials, each beat ramps in/out over ~0.25 s
    let maxSpecial = 0;
    const specialW: Record<string, number> = {};
    for (const b of beats) {
      const rise = smooth(t, b.t0, b.t0 + 0.25);
      const fall = b.t1 === undefined ? 0 : smooth(t, b.t1, b.t1 + 0.25);
      const w = rise * (1 - fall);
      specialW[b.clip] = Math.max(specialW[b.clip] ?? 0, w);
      maxSpecial = Math.max(maxSpecial, w);
    }
    for (const [name, { action, dur }] of Object.entries(acts)) {
      const w = name === base ? Math.max(0, 1 - maxSpecial) : specialW[name] ?? 0;
      action.weight = w;
      action.time = Math.max(0, t - (offsets[name] ?? 0));
      if (dur > 0) action.time = action.time % dur;
    }
    mixer.update(0);

    // procedural head acting on top of the clip
    const head = object.getObjectByName('head');
    if (head && headPose) {
      const p = headPose(t);
      const q = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
          THREE.MathUtils.degToRad(p.pitch ?? 0),
          THREE.MathUtils.degToRad(p.yaw ?? 0),
          THREE.MathUtils.degToRad(p.roll ?? 0)
        )
      );
      head.quaternion.premultiply(q);
    }
  });

  return (
    <group position={position} rotation={[gp.rx ?? 0, ry, 0]}>
      <primitive object={object} />
    </group>
  );
}

// ---------------------------------------------------------------- props

function Thermos({ color, sticker }: { color: string; sticker?: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.085, 0.3, 20]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={color === '#cfd3da' ? 0.7 : 0.1} />
      </mesh>
      <mesh position={[0, 0.32, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 0.05, 16]} />
        <meshStandardMaterial color="#2b2f36" roughness={0.5} />
      </mesh>
      {sticker && (
        <mesh position={[0, 0.16, 0.087]}>
          <boxGeometry args={[0.05, 0.045, 0.006]} />
          <meshStandardMaterial color="#e8912d" roughness={0.7} />
        </mesh>
      )}
    </group>
  );
}

// ---------------------------------------------------------------- set

function Desk({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.07, 0.75]} />
        <meshStandardMaterial color="#a06a42" roughness={0.75} />
      </mesh>
      {[-0.68, 0.68].map((dx) =>
        [-0.3, 0.3].map((dz) => (
          <mesh key={`${dx}${dz}`} position={[dx, 0.36, dz]} castShadow>
            <boxGeometry args={[0.07, 0.72, 0.07]} />
            <meshStandardMaterial color="#7a4e30" roughness={0.8} />
          </mesh>
        ))
      )}
    </group>
  );
}

function Chair({ x, z, ry = 0 }: { x: number; z: number; ry?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.44, 0.05, 0.44]} />
        <meshStandardMaterial color="#a06a42" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.72, 0.2]} castShadow>
        <boxGeometry args={[0.44, 0.5, 0.05]} />
        <meshStandardMaterial color="#a06a42" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.44, 10]} />
        <meshStandardMaterial color="#5c3d28" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Classroom() {
  return (
    <group>
      {/* floor + back wall + left wall */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 12]} />
        <meshStandardMaterial color="#b0a48c" roughness={0.95} />
      </mesh>
      <mesh position={[0, 3.5, -3.8]} receiveShadow>
        <planeGeometry args={[18, 8]} />
        <meshStandardMaterial color="#ddd5c4" roughness={1} />
      </mesh>
      <mesh position={[-5.2, 3.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[13, 8]} />
        <meshStandardMaterial color="#cfc7b6" roughness={1} />
      </mesh>

      {/* windows on left wall — morning sun */}
      {[-1.6, 1.2].map((z) => (
        <group key={z} position={[-5.15, 2.8, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry args={[1.6, 2.1]} />
            <meshBasicMaterial color="#ffedc4" />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <boxGeometry args={[1.75, 0.09, 0.02]} />
            <meshStandardMaterial color="#8a7f6a" />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <boxGeometry args={[0.09, 2.25, 0.02]} />
            <meshStandardMaterial color="#8a7f6a" />
          </mesh>
        </group>
      ))}
      <directionalLight
        position={[-7, 5, 1]}
        intensity={1.9}
        color="#ffdfae"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />

      {/* whiteboard + clock on back wall */}
      <group position={[0.4, 2.0, -3.72]}>
        <mesh>
          <boxGeometry args={[3.6, 1.8, 0.06]} />
          <meshStandardMaterial color="#f4f7f5" roughness={0.6} />
        </mesh>
        <mesh position={[0, -1.05, 0.02]}>
          <boxGeometry args={[3.8, 0.08, 0.1]} />
          <meshStandardMaterial color="#8b93a1" />
        </mesh>
      </group>
      <mesh position={[2.9, 2.9, -3.75]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.05, 24]} />
        <meshStandardMaterial color="#f4f1e8" />
      </mesh>

      {/* desks + chairs */}
      <Desk x={0.3} z={0.6} />
      <Chair x={0.3} z={1.28} ry={Math.PI} />
      <Desk x={-1.9} z={0.6} />
      <Chair x={-1.9} z={1.28} ry={Math.PI} />
      <Desk x={2.5} z={0.6} />
      <Chair x={2.5} z={1.28} ry={Math.PI} />
    </group>
  );
}

// ---------------------------------------------------------------- hero thermos (drop-in + drink)

function HeroThermos() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // drop onto desk: frames ~0.55-1.15 s
  const drop = smooth(t, 0.55, 1.15);
  const y = lerp(1.6, 0.795, drop * drop);

  // drink: up to mouth 8.8-9.3 s, tilt 9.3-10.4 s, down 10.4-10.9 s
  const up = smooth(t, 8.8, 9.3) * (1 - smooth(t, 10.4, 10.95));
  const tilt = smooth(t, 9.35, 9.7) * (1 - smooth(t, 10.1, 10.5));
  const mx = lerp(0.28, 0.3, up);
  const my = lerp(y, 1.18, up);
  const mz = lerp(0.62, 1.02, up);

  return (
    <group position={[mx, my, mz]} rotation={[0, 0, -0.75 * tilt]}>
      <Thermos color="#3f6b52" />
    </group>
  );
}

// ---------------------------------------------------------------- camera

const SHOTS = [
  {
    t0: 0, t1: 4,
    p0: [3.8, 2.3, 5.2] as const, p1: [2.9, 1.9, 4.0] as const,
    l0: [0.0, 1.0, 0.7] as const, l1: [0.2, 1.0, 0.8] as const,
  },
  {
    t0: 4, t1: 8,
    p0: [-0.2, 1.7, 2.3] as const, p1: [-1.2, 1.5, 1.7] as const,
    l0: [-1.9, 1.05, 0.8] as const, l1: [-1.9, 1.05, 0.75] as const,
  },
  {
    t0: 8, t1: 12,
    p0: [3.4, 2.0, 4.8] as const, p1: [2.6, 1.75, 3.6] as const,
    l0: [-0.4, 1.0, 0.7] as const, l1: [-0.4, 1.0, 0.6] as const,
  },
];

function CameraRig() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  useFrame(({ camera }) => {
    const s = SHOTS.find((sh) => t >= sh.t0 && t < sh.t1) ?? SHOTS[SHOTS.length - 1];
    const k = smooth(t, s.t0, s.t1);
    camera.position.set(lerp(s.p0[0], s.p1[0], k), lerp(s.p0[1], s.p1[1], k), lerp(s.p0[2], s.p1[2], k));
    camera.lookAt(lerp(s.l0[0], s.l1[0], k), lerp(s.l0[1], s.l1[1], k), lerp(s.l0[2], s.l1[2], k));
  });
  return null;
}

// ---------------------------------------------------------------- scene

export const Thermos3D: React.FC = () => {
  return (
    <Canvas
      shadows
      dpr={1}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMappingExposure: 1.15 }}
      camera={{ fov: 40, near: 0.1, far: 60, position: [3.8, 2.3, 5.2] }}
      style={{ width: '100%', height: '100%', background: '#0d0a14' }}
    >
      <color attach="background" args={['#141018']} />
      <fog attach="fog" args={['#141018', 14, 30]} />
      <ambientLight intensity={0.45} color="#c4d2ee" />
      <hemisphereLight args={['#d7e2f5', '#6b5a48', 0.85]} />
      <Suspense fallback={null}>
        {/* hero "you" — Knight, sitting at his desk */}
        <Actor
          url="thermos3d/Knight.glb"
          position={[0.3, 0, 1.25]}
          ry={Math.PI}
          base="Sit_Chair_Idle"
          headPose={(t) => ({
            // glance toward Minh Anh across the aisle during shot B, nod while drinking
            yaw: 24 * smooth(t, 4.6, 5.2) * (1 - smooth(t, 7.6, 8.1)),
            pitch: 10 * smooth(t, 9.2, 9.6) * (1 - smooth(t, 10.2, 10.6)),
          })}
        />
        {/* Khai — Rogue, standing behind the hero's desk, leaning in */}
        <Actor
          url="thermos3d/Rogue.glb"
          position={[1.55, 0, 1.85]}
          ry={yawTo(1.55, 1.85, 0.3, 1.25)}
          base="Idle"
          beats={[{ t0: 4.0, t1: 7.9, clip: 'Interact' }]}
          groupPose={(t) => ({ rx: 0.12 * smooth(t, 4.0, 4.4) * (1 - smooth(t, 7.8, 8.2)) })}
          headPose={() => ({ yaw: -6 })}
        />
        {/* Minh Anh — Mage, sitting across the aisle with the silver thermos */}
        <Actor
          url="thermos3d/Mage.glb"
          position={[-1.9, 0, 1.25]}
          ry={Math.PI}
          base="Sit_Chair_Idle"
          groupPose={(t) => ({ rx: 0.16 * pulse(t, 9.75, 0.55) })}
          headPose={(t) => ({ pitch: -16 * pulse(t, 9.75, 0.55) })}
        />
        <HeroThermos />
        {/* Minh Anh's silver thermos + cat sticker on her desk */}
        <group position={[-1.85, 0.795, 0.62]}>
          <Thermos color="#cfd3da" sticker />
        </group>
      </Suspense>
      <Classroom />
      <CameraRig />
    </Canvas>
  );
};

useGLTF.preload(staticFile('thermos3d/Knight.glb'));
useGLTF.preload(staticFile('thermos3d/Rogue.glb'));
useGLTF.preload(staticFile('thermos3d/Mage.glb'));
