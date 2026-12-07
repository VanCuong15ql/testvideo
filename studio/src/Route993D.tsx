import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { Stickman3D, SMPose, SM_SIT, smWalk, smLerpPose } from './engine3d/stickman';

// "Route 99" handover scene (script.txt → HỒI 1): gas station interior at night,
// Arthur pushes the rulebook + keys across the counter, warns Caleb, leaves.
// 15 s @ 30 fps = 450 frames, 4 shots. All motion is a pure function of t.

const DURATION = 450;
const smooth = (t: number, a: number, b: number) => THREE.MathUtils.smoothstep(t, a, b);
const lerp = THREE.MathUtils.lerp;
const pulse = (t: number, c: number, w: number) => smooth(t, c - w, c) * (1 - smooth(t, c + w * 0.4, c + w * 1.6));

// ---------------------------------------------------------------- characters

const CALEB_COLORS = { torso: '#33506e', legs: '#33383f', shoes: '#1e1c22', skin: '#e0a878', hair: '#2a1e16' };
const ARTHUR_COLORS = { torso: '#9a8a5e', legs: '#6b5f49', shoes: '#4a3d2c', skin: '#dfc2a4', hair: '#cfc8bd', hat: '#5a4c3a' };

function arthurPose(t: number): SMPose {
  // 0-0.8s: holding ledger, arm extended pushing it across
  // 0.8-2.2s: arm stays extended (ledger slides), head down at ledger
  // 2.2-3.4s: withdraw arm, look up at Caleb, deliver warning
  // 3.4-7.4s: turn + walk to door; 7.4-8.6s reach for handle; gone ~9s
  const push = smooth(t, 0.5, 1.1) * (1 - smooth(t, 2.6, 3.2));
  const walkK = smooth(t, 3.5, 4.1) * (1 - smooth(t, 7.5, 8.0));
  const reachK = smooth(t, 7.4, 7.9) * (1 - smooth(t, 8.6, 9.0));

  const stand: SMPose = {
    lean: 0.1 + 0.12 * push,
    headPitch: 0.3 * push - 0.12 * smooth(t, 2.4, 2.9),
    headYaw: 0,
    armL: [-0.15 - 0.4 * push, 0.3],
    armR: [lerp(0.15, 1.25, push), 0.25],
    legL: [0, 0.06],
    legR: [0, 0.06],
  };
  // reach up for the door handle
  const reach: SMPose = { armR: [2.2, 0.25], lean: -0.05, headPitch: 0.15 };
  let pose = smLerpPose(stand, reach, reachK);
  if (walkK > 0) {
    const w = smWalk((t - 3.9) * 9);
    pose = smLerpPose(pose, { ...w, lean: 0.14 }, walkK);
  }
  return pose;
}

function arthurTransform(t: number): { pos: [number, number, number]; ry: number; visible: boolean } {
  // stand at counter until 3.4s, turn, walk to door (right wall x=4.5, z≈0), exit ~8.8s
  const turnK = smooth(t, 3.2, 3.9);
  const walkK = smooth(t, 3.9, 8.6);
  const x = lerp(-0.3, 3.55, walkK);
  const z = lerp(-0.9, 0.02, walkK);
  const ry = lerp(Math.PI, Math.PI / 2, turnK);
  const exitK = smooth(t, 8.5, 8.9);
  const x2 = lerp(x, 4.6, exitK);
  return { pos: [x2, Math.abs(Math.sin((t - 3.9) * 9)) * 0.025 * (1 - exitK), z], ry, visible: t < 9.0 };
}

function calebPose(t: number): SMPose {
  const sit: SMPose = { ...SM_SIT };
  // reach for ledger as Arthur pushes it (0.8-2.2s)
  const reachK = smooth(t, 0.8, 1.6) * (1 - smooth(t, 2.4, 3.0));
  // look at ledger then up at Arthur's warning
  const lookDown = smooth(t, 1.0, 1.8) * (1 - smooth(t, 2.6, 3.2));
  // watch Arthur leave (door is to Caleb's left/front)
  const watchK = smooth(t, 8.3, 9.0) * (1 - smooth(t, 10.8, 11.4));
  // pick up ledger 11.8-13.2, then slump
  const grabK = smooth(t, 11.8, 12.6);
  const slumpK = smooth(t, 13.0, 14.6);
  const sway = Math.sin(t * 1.7) * 0.012;

  const pose: SMPose = {
    ...sit,
    lean: (sit.lean ?? 0) + sway + 0.22 * slumpK,
    headPitch: 0.28 * lookDown + 0.18 * slumpK + Math.sin(t * 0.9) * 0.02,
    headYaw: 0.55 * watchK,
    armL: [0.5 + 0.15 * grabK, 0.5],
    armR: [lerp(0.5, 1.15, grabK) - 0.4 * reachK, lerp(0.5, 0.55, grabK) + 0.5 * grabK],
    legL: sit.legL,
    legR: sit.legR,
  };
  return pose;
}

// ---------------------------------------------------------------- set pieces

function Counter() {
  return (
    <group>
      {/* counter desk: top + front panel + kick */}
      <mesh position={[-0.3, 1.0, -1.55]} castShadow receiveShadow>
        <boxGeometry args={[2.9, 0.1, 0.78]} />
        <meshStandardMaterial color="#8a5f42" roughness={0.7} />
      </mesh>
      <mesh position={[-0.3, 0.5, -1.42]} castShadow>
        <boxGeometry args={[2.9, 0.95, 0.08]} />
        <meshStandardMaterial color="#5f3f2c" roughness={0.8} />
      </mesh>
      <mesh position={[-0.3, 0.06, -1.55]}>
        <boxGeometry args={[2.9, 0.12, 0.7]} />
        <meshStandardMaterial color="#3a2c22" roughness={0.9} />
      </mesh>
      {/* register */}
      <group position={[-1.5, 1.05, -1.6]}>
        <mesh castShadow>
          <boxGeometry args={[0.45, 0.32, 0.4]} />
          <meshStandardMaterial color="#7a2b2b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.2, -0.05]} rotation={[-0.3, 0, 0]}>
          <boxGeometry args={[0.4, 0.02, 0.28]} />
          <meshStandardMaterial color="#20242c" roughness={0.3} />
        </mesh>
      </group>
      {/* black desk phone + cord */}
      <group position={[-2.05, 1.05, -1.55]}>
        <mesh castShadow>
          <boxGeometry args={[0.22, 0.13, 0.2]} />
          <meshStandardMaterial color="#16181d" roughness={0.4} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0.05, 0.07 + i * 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.05 - i * 0.008, 0.008, 6, 14]} />
            <meshStandardMaterial color="#0c0d10" />
          </mesh>
        ))}
      </group>
      {/* coffee dripper */}
      <group position={[-0.85, 1.05, -1.62]}>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.05, 0.07, 0.28, 12]} />
          <meshStandardMaterial color="#c8d4d8" transparent opacity={0.45} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.07, 0.05, 0.1, 12]} />
          <meshStandardMaterial color="#4a2c14" roughness={0.3} />
        </mesh>
      </group>
      {/* ledger (brown rulebook) + keys — positions driven by t below */}
    </group>
  );
}

function LedgerAndKeys() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // Arthur pushes ledger 0.8-2.2s from his side to Caleb's side of the counter;
  // Caleb picks it up 11.8-13.2s, holds it while slumping.
  const pushK = smooth(t, 0.8, 2.2);
  const grabK = smooth(t, 11.8, 13.0);
  const x = lerp(lerp(-0.15, -0.6, pushK), -0.38, grabK);
  const z = lerp(lerp(-1.35, -1.82, pushK), -1.88, grabK);
  const y = lerp(1.09, 1.22, grabK);
  const ry = lerp(0.2, -0.5, grabK);
  return (
    <group position={[x, y, z]} rotation={[0, ry, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.3, 0.035, 0.42]} />
        <meshStandardMaterial color="#5f4028" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.022, 0]}>
        <boxGeometry args={[0.31, 0.008, 0.43]} />
        <meshStandardMaterial color="#7a5232" roughness={0.8} />
      </mesh>
      {/* keys appear next to ledger on the counter, stay behind */}
      {t > 1.3 && (
        <group position={[-0.1, 1.1 - y, 0.25]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.025, 0.008, 6, 12]} />
            <meshStandardMaterial color="#c9a44a" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function Chair() {
  return (
    <group position={[-0.3, 0, -2.18]}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[0.46, 0.07, 0.46]} />
        <meshStandardMaterial color="#3a5248" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.9, -0.22]} castShadow>
        <boxGeometry args={[0.46, 0.62, 0.07]} />
        <meshStandardMaterial color="#3a5248" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.27, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.5, 10]} />
        <meshStandardMaterial color="#2c2f36" />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.26, 0.28, 0.04, 14]} />
        <meshStandardMaterial color="#2c2f36" />
      </mesh>
    </group>
  );
}

function Shelves() {
  const goods = [
    '#b0413e', '#3e6ea8', '#d9a13c', '#5a8a4f', '#8a5aa8', '#c96a8a',
    '#4a8a8a', '#a85a3e', '#707a88', '#c8b060', '#6a4a8a', '#3e8a5a',
  ];
  return (
    <group>
      {[1.55, 2.15].map((y) => (
        <group key={y}>
          <mesh position={[-0.5, y, -2.95]} castShadow>
            <boxGeometry args={[3.6, 0.06, 0.4]} />
            <meshStandardMaterial color="#4f3a28" roughness={0.85} />
          </mesh>
          {goods.map((c, i) => (
            <mesh key={i} position={[-2.1 + i * 0.3, y + 0.16, -2.95]} castShadow>
              <boxGeometry args={[0.2, 0.26 + (i % 3) * 0.05, 0.24]} />
              <meshStandardMaterial color={c} roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}
      {/* notices on back wall */}
      {[[-1.9, 2.6, '#c8b060'], [-1.4, 2.55, '#a8c8d8'], [1.6, 2.6, '#d8a8a0']].map(([x, y, c], i) => (
        <mesh key={i} position={[x as number, y as number, -2.98]}>
          <planeGeometry args={[0.4, 0.3]} />
          <meshStandardMaterial color={c as string} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Door() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // Arthur reaches 7.4-7.9, door opens 7.9-8.5, closes 8.9-9.5
  const openK = smooth(t, 7.9, 8.5) * (1 - smooth(t, 8.9, 9.5));
  return (
    <group position={[4.5, 0, -0.5]}>
      {/* frame: posts at the opening edges (world z=-0.5 and +0.5 → local 0 and 1) */}
      <mesh position={[0, 1.05, 0.02]}>
        <boxGeometry args={[0.12, 2.1, 0.1]} />
        <meshStandardMaterial color="#5a5148" />
      </mesh>
      <mesh position={[0, 1.05, 0.98]}>
        <boxGeometry args={[0.12, 2.1, 0.1]} />
        <meshStandardMaterial color="#5a5148" />
      </mesh>
      <mesh position={[0, 2.12, 0.5]}>
        <boxGeometry args={[0.12, 0.1, 1.2]} />
        <meshStandardMaterial color="#5a5148" />
      </mesh>
      {/* hinged glass door panel */}
      <group rotation={[0, -1.85 * openK, 0]}>
        <mesh position={[0.03, 1.05, 0.5]} castShadow>
          <boxGeometry args={[0.06, 2.05, 1.0]} />
          <meshStandardMaterial color="#9ab0c0" transparent opacity={0.3} roughness={0.15} />
        </mesh>
        <mesh position={[0.07, 1.0, 0.5]}>
          <boxGeometry args={[0.04, 0.08, 0.9]} />
          <meshStandardMaterial color="#8b93a1" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

// ---------------------------------------------------------------- exterior

function NeonSign() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // "OP N" — the E is dead; neon flickers sporadically
  const dips = [2.1, 5.7, 9.3, 12.9];
  const dip = dips.some((c) => Math.abs(t - c) < 0.09 || (Math.abs(t - c - 0.14) < 0.05));
  const level = dip ? 0.15 : 0.9 + 0.1 * Math.sin(t * 9);
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 192;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 192);
    g.font = 'bold 120px Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#ff2211'; g.shadowBlur = 34;
    g.fillStyle = '#ff3a22';
    g.fillText('OP N', 256, 100);
    const t2 = new THREE.CanvasTexture(c);
    t2.colorSpace = THREE.SRGBColorSpace;
    return t2;
  }, []);
  return (
    <group position={[-4.62, 2.55, -1.2]} rotation={[0, Math.PI / 2, 0]}>
      <mesh>
        <planeGeometry args={[2.0, 0.75]} />
        <meshBasicMaterial map={tex} transparent opacity={level} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0.4, 0, 0]} color="#ff3524" intensity={14 * level} distance={9} decay={2} />
    </group>
  );
}

function Truck() {
  // cab + headlights face the station (local +Z maps to world +X via ry=PI/2)
  const targets = useMemo(() => [new THREE.Object3D(), new THREE.Object3D()], []);
  return (
    <group position={[-9.6, 0, -0.4]} rotation={[0, Math.PI / 2, 0]}>
      {/* cargo box behind, cab toward station (+Z local) */}
      <mesh position={[0, 1.55, -0.9]} castShadow>
        <boxGeometry args={[2.3, 2.3, 5.2]} />
        <meshStandardMaterial color="#14161b" roughness={0.55} metalness={0.3} />
      </mesh>
      <mesh position={[0, 1.15, 2.6]} castShadow>
        <boxGeometry args={[2.2, 1.9, 1.9]} />
        <meshStandardMaterial color="#101216" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.75, 3.65]}>
        <boxGeometry args={[2.1, 0.7, 0.3]} />
        <meshStandardMaterial color="#0b0d10" />
      </mesh>
      {/* wheels */}
      {[-0.9, 0.9].map((x) =>
        [-2.6, -0.9, 0.8, 2.2, 3.3].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.45, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.45, 0.45, 0.3, 14]} />
            <meshStandardMaterial color="#0a0a0c" roughness={0.9} />
          </mesh>
        ))
      )}
      {/* headlights: two beams toward the station (local +Z) */}
      {[-0.7, 0.7].map((x, i) => (
        <group key={x} position={[x, 0.95, 3.7]}>
          <mesh>
            <circleGeometry args={[0.14, 12]} />
            <meshBasicMaterial color="#fff6d8" />
          </mesh>
          <spotLight
            position={[0, 0, 0]}
            target={targets[i]}
            angle={0.32}
            penumbra={0.7}
            intensity={90}
            distance={30}
            decay={1.6}
            color="#ffedc0"
          />
          {/* visible beam cone: apex at the lamp, opening toward +Z, slight downward tilt */}
          <mesh position={[0, -0.55, 6.4]} rotation={[-Math.PI / 2 + 0.07, 0, 0]}>
            <coneGeometry args={[2.1, 12, 16, 1, true]} />
            <meshBasicMaterial color="#ffe9b0" transparent opacity={0.05} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      ))}
      <primitive object={targets[0]} position={[0.4, -1.5, 14]} />
      <primitive object={targets[1]} position={[-0.4, -1.5, 14]} />
    </group>
  );
}

function Pumps() {
  return (
    <group>
      {[0.4, 1.4, 2.4].map((z, i) => (
        <group key={i} position={[-6.9, 0, z]}>
          <mesh position={[0, 0.7, 0]} castShadow>
            <boxGeometry args={[0.55, 1.4, 0.5]} />
            <meshStandardMaterial color={i === 1 ? '#8a2f2f' : '#b03a30'} roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.15, 0.26]}>
            <boxGeometry args={[0.4, 0.3, 0.04]} />
            <meshStandardMaterial color="#1c2430" emissive="#3a5a78" emissiveIntensity={0.7} />
          </mesh>
          <mesh position={[0.32, 0.9, 0]} rotation={[0, 0, 0.4]}>
            <torusGeometry args={[0.28, 0.03, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#1a1d24" />
          </mesh>
        </group>
      ))}
      {/* light pool on snow under truck headlights */}
      <mesh position={[-7.2, 0.02, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.2, 24]} />
        <meshBasicMaterial color="#ffedc0" transparent opacity={0.14} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Snowfall() {
  const ref = useRef<THREE.Points>(null);
  const attrRef = useRef<THREE.BufferAttribute>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const N = 420;
  const { base, speeds, phases } = useMemo(() => {
    const base = new Float32Array(N * 3);
    const speeds = new Float32Array(N);
    const phases = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      base[i * 3] = -13 + Math.random() * 8.4;
      base[i * 3 + 1] = Math.random() * 4.5;
      base[i * 3 + 2] = -4 + Math.random() * 8;
      speeds[i] = 0.45 + Math.random() * 0.5;
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { base, speeds, phases };
  }, []);
  const pos = useMemo(() => new Float32Array(N * 3), []);
  useFrame(() => {
    for (let i = 0; i < N; i++) {
      const y = 4.5 - ((base[i * 3 + 1] + t * speeds[i]) % 4.5);
      pos[i * 3] = base[i * 3] + Math.sin(t * 0.7 + phases[i]) * 0.35;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = base[i * 3 + 2];
    }
    if (attrRef.current) attrRef.current.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute ref={attrRef} attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.055} color="#dfe8f5" transparent opacity={0.75} sizeAttenuation depthWrite={false} />
    </points>
  );
}

// ---------------------------------------------------------------- room shell

function Room() {
  const wall = '#6e675c';
  const wallD = '#5c564c';
  return (
    <group>
      {/* floor + ceiling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[9, 6.4]} />
        <meshStandardMaterial color="#5a5f66" roughness={0.9} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.2, 0]}>
        <planeGeometry args={[9, 6.4]} />
        <meshStandardMaterial color="#2c2824" roughness={1} />
      </mesh>
      {/* back wall z=-3 */}
      <mesh position={[0, 1.6, -3]} receiveShadow>
        <planeGeometry args={[9, 3.2]} />
        <meshStandardMaterial color={wall} roughness={1} />
      </mesh>
      {/* front wall z=+3 */}
      <mesh position={[0, 1.6, 3]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[9, 3.2]} />
        <meshStandardMaterial color={wallD} roughness={1} />
      </mesh>
      {/* left wall x=-4.5 with window opening z[-1.5,1.5], y[0,2.6] */}
      <mesh position={[-4.5, 1.6, -2.25]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.5, 3.2]} />
        <meshStandardMaterial color={wall} roughness={1} />
      </mesh>
      <mesh position={[-4.5, 1.6, 2.25]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.5, 3.2]} />
        <meshStandardMaterial color={wall} roughness={1} />
      </mesh>
      <mesh position={[-4.5, 2.9, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3.0, 0.6]} />
        <meshStandardMaterial color={wall} roughness={1} />
      </mesh>
      {/* window glass */}
      <mesh position={[-4.5, 1.3, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3.0, 2.6]} />
        <meshStandardMaterial color="#a8c0d0" transparent opacity={0.16} roughness={0.08} metalness={0.4} />
      </mesh>
      {/* window frame */}
      {[-1.52, 1.52].map((z) => (
        <mesh key={z} position={[-4.5, 1.3, z]}>
          <boxGeometry args={[0.1, 2.7, 0.08]} />
          <meshStandardMaterial color="#3c3a36" />
        </mesh>
      ))}
      <mesh position={[-4.5, 2.62, 0]}>
        <boxGeometry args={[0.1, 0.08, 3.1]} />
        <meshStandardMaterial color="#3c3a36" />
      </mesh>
      <mesh position={[-4.5, 0.02, 0]}>
        <boxGeometry args={[0.1, 0.06, 3.1]} />
        <meshStandardMaterial color="#3c3a36" />
      </mesh>
      {/* right wall x=+4.5 with door opening z[-0.5,0.5], y[0,2.1] */}
      <mesh position={[4.5, 1.6, -1.75]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.5, 3.2]} />
        <meshStandardMaterial color={wall} roughness={1} />
      </mesh>
      <mesh position={[4.5, 1.6, 1.75]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.5, 3.2]} />
        <meshStandardMaterial color={wall} roughness={1} />
      </mesh>
      <mesh position={[4.5, 2.65, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.0, 1.1]} />
        <meshStandardMaterial color={wall} roughness={1} />
      </mesh>
    </group>
  );
}

function Exterior() {
  return (
    <group>
      {/* night sky handled by scene background; snow ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-20, -0.01, 0]} receiveShadow>
        <planeGeometry args={[36, 34]} />
        <meshStandardMaterial color="#dfe6ee" roughness={0.95} />
      </mesh>
      {/* dark road strip far side */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-22, 0.005, 0]}>
        <planeGeometry args={[10, 34]} />
        <meshStandardMaterial color="#1a1c22" roughness={1} />
      </mesh>
      {/* concrete apron near station */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-5.4, 0.0, 0]}>
        <planeGeometry args={[1.6, 6]} />
        <meshStandardMaterial color="#8a857c" roughness={0.95} />
      </mesh>
      <Truck />
      <Pumps />
      <NeonSign />
      <Snowfall />
    </group>
  );
}

function Fluorescent() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // sporadic dips + a scripted bigger flicker near the end
  const dip = Math.sin(t * 47.3) + Math.sin(t * 13.7) > 1.72 ? 0.35 : 1;
  const endDip = t > 12.5 && t < 12.85 ? 0.25 : 1;
  const fl = dip * endDip;
  return (
    <group>
      <mesh position={[-0.3, 3.12, -0.8]}>
        <boxGeometry args={[1.3, 0.07, 0.12]} />
        <meshBasicMaterial color={fl > 0.8 ? '#eafff0' : '#8fae9c'} />
      </mesh>
      <pointLight
        position={[-0.3, 2.85, -0.8]}
        color="#dfffe8"
        intensity={22 * fl}
        distance={11}
        decay={1.8}
      />
      {/* faint cool ambient so shadows aren't pitch black */}
      <pointLight position={[0, 2.6, 1.5]} color="#5a6a8a" intensity={3} distance={9} decay={2} />
    </group>
  );
}

// ---------------------------------------------------------------- camera

const SHOTS = [
  {
    t0: 0, t1: 4,
    p0: [2.7, 1.75, 2.5] as const, p1: [2.3, 1.6, 2.0] as const,
    l0: [-0.4, 1.15, -1.3] as const, l1: [-0.5, 1.1, -1.4] as const,
  },
  {
    t0: 4, t1: 8.5,
    p0: [-1.5, 1.55, -0.6] as const, p1: [-1.2, 1.5, -0.9] as const,
    l0: [-0.3, 1.15, -1.2] as const, l1: [-0.2, 1.1, -1.4] as const,
  },
  {
    t0: 8.5, t1: 12,
    p0: [1.9, 1.7, 1.9] as const, p1: [2.3, 1.6, 1.5] as const,
    l0: [-0.6, 1.0, -1.2] as const, l1: [1.6, 1.1, -0.4] as const,
  },
  {
    t0: 12, t1: 15,
    p0: [-1.5, 1.5, 0.6] as const, p1: [-1.2, 1.42, 0.3] as const,
    l0: [-0.4, 1.0, -1.9] as const, l1: [-0.35, 0.95, -2.0] as const,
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

export const Route993D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const arthur = arthurTransform(t);

  return (
    <Canvas
      shadows
      dpr={1}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMappingExposure: 1.1 }}
      camera={{ fov: 42, near: 0.1, far: 80, position: [2.7, 1.75, 2.5] }}
      style={{ width: '100%', height: '100%', background: '#0a0e18' }}
    >
      <color attach="background" args={['#0a0e18']} />
      <fog attach="fog" args={['#0a0e18', 16, 42]} />
      <ambientLight intensity={0.32} color="#4a5a7a" />
      <hemisphereLight args={['#33405a', '#1a1410', 0.5]} />

      <Room />
      <Exterior />
      <Counter />
      <LedgerAndKeys />
      <Chair />
      <Shelves />
      <Door />
      <Fluorescent />

      {/* Caleb — seated behind the counter, whole scene */}
      <Stickman3D
        pose={calebPose(t)}
        colors={CALEB_COLORS}
        position={[-0.3, 0, -2.15]}
        ry={0}
      />
      {/* Arthur — handover, warning, exit */}
      <Stickman3D
        pose={arthurPose(t)}
        colors={ARTHUR_COLORS}
        position={arthur.pos}
        ry={arthur.ry}
        visible={arthur.visible}
      />

      <CameraRig />
    </Canvas>
  );
};
