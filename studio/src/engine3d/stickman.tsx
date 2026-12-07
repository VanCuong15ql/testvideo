import React from 'react';
import * as THREE from 'three';

// Parametric 3D stick figure for the What-If look: chibi proportions (big head),
// joint hierarchy driven by a pose object. Pure function of props — no hooks,
// so it can be posed per-frame by the parent.
//
// Convention: character faces +Z. Limb "swing" angles are positive = forward,
// applied as rotation.x = -swing (limbs hang along -Y). Joint bends: knee/elbow
// positive curls the child segment (knee backward, elbow forward — signs differ,
// handled below). Angles in radians.

export type SMColors = {
  torso: string; // shirt / jacket
  legs: string; // pants
  shoes?: string;
  skin?: string;
  hair?: string;
  hat?: string; // cap/hat color, undefined = hair only
};

export type SMPose = {
  hipY?: number; // pelvis height, default 0.95
  lean?: number; // torso pitch, + = forward
  headPitch?: number; // + = look down
  headYaw?: number; // + = turn toward character's left (+X)
  armL?: [number, number]; // [shoulder swing, elbow bend]
  armR?: [number, number];
  legL?: [number, number]; // [hip swing, knee bend]
  legR?: [number, number];
};

export const SM_DEFAULT: Required<Omit<SMPose, 'armL' | 'armR' | 'legL' | 'legR' | 'headYaw'>> &
  SMPose = {
  hipY: 0.95,
  lean: 0,
  headPitch: 0,
  headYaw: 0,
  armL: [0.12, 0.25],
  armR: [0.12, 0.25],
  legL: [0, 0.06],
  legR: [0, 0.06],
};

const V3 = (x: number, y: number, z: number): [number, number, number] => [x, y, z];

function Seg({
  len,
  r,
  color,
  pos,
}: {
  len: number;
  r: number;
  color: string;
  pos?: [number, number, number];
}) {
  // cylinder hanging down -Y from the joint, centered at -len/2
  return (
    <mesh position={pos ?? V3(0, -len / 2, 0)} castShadow>
      <cylinderGeometry args={[r * 0.85, r, len, 10]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}

export const Stickman3D: React.FC<{
  pose: SMPose;
  colors: SMColors;
  position?: [number, number, number];
  ry?: number;
  scale?: number;
  visible?: boolean;
}> = ({ pose, colors, position = [0, 0, 0], ry = 0, scale = 1, visible = true }) => {
  const p = { ...SM_DEFAULT, ...pose };
  const skin = colors.skin ?? '#e8b98a';
  const hair = colors.hair ?? '#3a2a20';
  const shoes = colors.shoes ?? '#2e2a33';

  const [shLx, shLz] = p.armL!;
  const [shRx, shRz] = p.armR!;
  const [hipLx, kneeL] = p.legL!;
  const [hipRx, kneeR] = p.legR!;

  return (
    <group position={position} rotation={[0, ry, 0]} scale={scale} visible={visible}>
      {/* pelvis */}
      <group position={[0, p.hipY ?? 0.95, 0]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <boxGeometry args={[0.3, 0.18, 0.2]} />
          <meshStandardMaterial color={colors.legs} roughness={0.85} />
        </mesh>

        {/* spine -> torso (lean pivots at hips; +lean tips torso toward +Z) */}
        <group position={[0, 0.1, 0]} rotation={[(p.lean ?? 0), 0, 0]}>
          {/* torso capsule, shoulder line ~1.45 standing */}
          <mesh position={[0, 0.32, 0]} castShadow>
            <capsuleGeometry args={[0.17, 0.4, 6, 12]} />
            <meshStandardMaterial color={colors.torso} roughness={0.85} />
          </mesh>

          {/* head */}
          <group position={[0, 0.62, 0]} rotation={[(p.headPitch ?? 0), (p.headYaw ?? 0), 0]}>
            <mesh position={[0, 0.14, 0]} castShadow>
              <sphereGeometry args={[0.16, 20, 16]} />
              <meshStandardMaterial color={skin} roughness={0.7} />
            </mesh>
            {/* hair cap */}
            <mesh position={[0, 0.19, -0.02]} scale={[1.02, 0.75, 1.02]}>
              <sphereGeometry args={[0.165, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color={hair} roughness={0.9} />
            </mesh>
            {/* eyes */}
            <mesh position={[0.055, 0.15, 0.145]}>
              <sphereGeometry args={[0.018, 8, 8]} />
              <meshStandardMaterial color="#1c1a22" />
            </mesh>
            <mesh position={[-0.055, 0.15, 0.145]}>
              <sphereGeometry args={[0.018, 8, 8]} />
              <meshStandardMaterial color="#1c1a22" />
            </mesh>
            {/* hat: brim + dome */}
            {colors.hat ? (
              <group position={[0, 0.24, 0]}>
                {/* brim pokes forward (+Z), dome sits back */}
                <mesh position={[0, 0.01, 0.09]}>
                  <boxGeometry args={[0.3, 0.02, 0.18]} />
                  <meshStandardMaterial color={colors.hat} roughness={0.8} />
                </mesh>
                <mesh position={[0, 0.06, -0.02]}>
                  <sphereGeometry args={[0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                  <meshStandardMaterial color={colors.hat} roughness={0.8} />
                </mesh>
              </group>
            ) : null}
          </group>

          {/* arms: shoulder pivots at chest top */}
          {/* left arm at +X (character's left), right at -X */}
          <group position={[0.22, 0.5, 0]} rotation={[-shLx, 0, 0.12]}>
            <Seg len={0.3} r={0.05} color={colors.torso} />
            <group position={[0, -0.3, 0]} rotation={[-shLz, 0, 0]}>
              <Seg len={0.28} r={0.045} color={skin} />
              <mesh position={[0, -0.3, 0]}>
                <sphereGeometry args={[0.055, 10, 8]} />
                <meshStandardMaterial color={skin} roughness={0.7} />
              </mesh>
            </group>
          </group>
          <group position={[-0.22, 0.5, 0]} rotation={[-shRx, 0, -0.12]}>
            <Seg len={0.3} r={0.05} color={colors.torso} />
            <group position={[0, -0.3, 0]} rotation={[-shRz, 0, 0]}>
              <Seg len={0.28} r={0.045} color={skin} />
              <mesh position={[0, -0.3, 0]}>
                <sphereGeometry args={[0.055, 10, 8]} />
                <meshStandardMaterial color={skin} roughness={0.7} />
              </mesh>
            </group>
          </group>
        </group>

        {/* legs: hip pivots at pelvis bottom */}
        <group position={[0.11, -0.02, 0]} rotation={[-hipLx, 0, 0]}>
          <Seg len={0.48} r={0.065} color={colors.legs} />
          <group position={[0, -0.48, 0]} rotation={[kneeL, 0, 0]}>
            <Seg len={0.46} r={0.055} color={colors.legs} />
            <mesh position={[0, -0.48, 0.05]} castShadow>
              <boxGeometry args={[0.11, 0.07, 0.24]} />
              <meshStandardMaterial color={shoes} roughness={0.8} />
            </mesh>
          </group>
        </group>
        <group position={[-0.11, -0.02, 0]} rotation={[-hipRx, 0, 0]}>
          <Seg len={0.48} r={0.065} color={colors.legs} />
          <group position={[0, -0.48, 0]} rotation={[kneeR, 0, 0]}>
            <Seg len={0.46} r={0.055} color={colors.legs} />
            <mesh position={[0, -0.48, 0.05]} castShadow>
              <boxGeometry args={[0.11, 0.07, 0.24]} />
              <meshStandardMaterial color={shoes} roughness={0.8} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};

// Convenience: stand / sit / walk helpers
export const SM_STAND: SMPose = {};

export const SM_SIT: SMPose = {
  hipY: 0.6,
  lean: 0.06,
  armL: [0.5, 0.5],
  armR: [0.5, 0.5],
  legL: [1.35, 1.5],
  legR: [1.35, 1.5],
};

export const smWalk = (phase: number, speed = 1): SMPose => ({
  lean: 0.1,
  armL: [-Math.sin(phase) * 0.4 * speed, 0.3],
  armR: [Math.sin(phase) * 0.4 * speed, 0.3],
  legL: [Math.sin(phase) * 0.55 * speed, 0.25 + Math.max(0, Math.sin(phase + 1.2)) * 0.9],
  legR: [-Math.sin(phase) * 0.55 * speed, 0.25 + Math.max(0, Math.sin(phase + Math.PI + 1.2)) * 0.9],
});

export const smLerpPose = (a: SMPose, b: SMPose, k: number): SMPose => {
  const out: SMPose = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    const va = (a as Record<string, unknown>)[key];
    const vb = (b as Record<string, unknown>)[key];
    if (Array.isArray(va) && Array.isArray(vb)) {
      (out as Record<string, unknown>)[key] = va.map((x, i) => x + ((vb[i] as number) - x) * k);
    } else if (typeof va === 'number' && typeof vb === 'number') {
      (out as Record<string, unknown>)[key] = va + (vb - va) * k;
    }
  }
  return out;
};
