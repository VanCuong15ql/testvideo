import React from 'react';
import {
  ShotProps,
  ShotMap,
  Pose,
  basePose,
  poseAt,
  faceAt,
  kf,
  clamp,
  lerp,
  easeInOut,
  easeOut,
  easeIn,
  backOut,
  shake,
  rnd,
  settle,
  spring,
  camT,
  LOOKS,
  Hero,
  Actor,
  walkPose,
  walkPhase,
  travel,
  turnPose,
  Classroom,
  Classroom2,
  SchoolDesk,
  SchoolDesk2,
  Kid,
  KIDS,
  TitleCard,
  Tag,
  Toast,
  FloatLabel,
  LightVeil,
  DrawOn,
  Glow,
  Dust,
  Foreground,
  ShotFrame,
  Sparkle,
  UI,
  Say,
  IconTag,
  IC,
  handWorld,
  SHOULDER,
  SHOULDER_BUST_X,
  Mug,
  Paper,
  Phone,
} from '../../../engine';

// Shared kit for "Never Take a Step Backward". Leo ("you") is the narrator-student;
// Sam is the best friend who leaves; Maya is the crush in the front row; Mr. Davis
// teaches history. All morning/day exteriors + school interiors. One rule: step
// back on campus -> the whole day rewinds to 7:00 AM.

export const LEO = LOOKS.pip;
export const SAM = LOOKS.mo;
export const MAYA = LOOKS.linh;
export const TEACHER = LOOKS.suit;
export const SENIOR = LOOKS.minh;

export const INK = '#0D0A14';
export const CREAM = '#F6EFDF';
export const SKY_TOP = '#8FC7E8';
export const SKY_BOT = '#F7DFC0';

export const idle = (x: number, y: number, s: number, extra: Partial<Pose> = {}): Pose => ({
  ...basePose, x, y, scale: s, ...extra,
});

// ---------- the loop mechanic: a white-blue flash + clock card ----------
/** Full-screen rewind flash. `p` 0..1 progress; render while p in (0,1). */
export const SnapFlash: React.FC<{ p: number; label?: string }> = ({ p, label = '7:00 AM' }) => {
  if (p <= 0 || p >= 1) return null;
  const o = Math.sin(Math.PI * clamp(p));
  return (
    <g>
      <rect x={-400} y={-400} width={2720} height={1900} fill="#DFF1FF" opacity={o * 0.92} />
      <g transform={`translate(960 540) scale(${0.7 + 0.5 * backOut(clamp(p * 2.4))})`} opacity={o}>
        <text x={0} y={0} textAnchor="middle" dominantBaseline="middle" fontFamily="'Segoe Print','Comic Sans MS',cursive"
          fontSize={120} fontWeight={700} fill={INK}>SNAP.</text>
        <text x={0} y={110} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={52} fill="#3A5A78">{label}</text>
      </g>
    </g>
  );
};

// ---------- school gate exterior (morning) ----------
/** Northbridge front gate: pillars, iron gate, school behind, morning sky.
 *  World ground line ~y 900; characters stand y ~870-900. Overscans the canvas. */
export const Gate: React.FC<{ t?: number; open?: number }> = ({ t = 0, open = 0 }) => {
  const skyId = 'gateSky';
  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor={SKY_TOP} />
          <stop offset={1} stopColor={SKY_BOT} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={2720} height={1400} fill={`url(#${skyId})`} />
      {/* sun */}
      <circle cx={1560} cy={220} r={86} fill="#FFE9B0" opacity={0.95} />
      <circle cx={1560} cy={220} r={120} fill="#FFE9B0" opacity={0.22} />
      {/* distant school building */}
      <g opacity={0.85}>
        <rect x={330} y={430} width={1260} height={330} fill="#8A7F96" />
        <rect x={330} y={430} width={1260} height={34} fill="#6E6478" />
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={i} x={390 + i * 130} y={510} width={70} height={80} fill="#F7DFC0" opacity={0.85} />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={'b' + i} x={390 + i * 130} y={630} width={70} height={80} fill="#F7DFC0" opacity={0.6} />
        ))}
        <rect x={870} y={560} width={180} height={200} fill="#5E5470" />
        <text x={960} y={520} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={44} fontWeight={700} fill={CREAM}>NORTHBRIDGE</text>
      </g>
      {/* trees */}
      {[-250, 2150, 2350].map((x, i) => (
        <g key={i} transform={`translate(${x} 760)`}>
          <rect x={-12} y={-140} width={24} height={160} fill="#5A4632" />
          <circle cx={0} cy={-190} r={95} fill={i === 1 ? '#7FA065' : '#6E8F58'} />
          <circle cx={-60} cy={-140} r={60} fill={i === 1 ? '#7FA065' : '#6E8F58'} />
          <circle cx={60} cy={-140} r={60} fill={i === 1 ? '#7FA065' : '#6E8F58'} />
        </g>
      ))}
      {/* grass + sidewalk + road strip */}
      <rect x={-400} y={740} width={2720} height={140} fill="#7FA065" />
      <rect x={-400} y={860} width={2720} height={60} fill="#9A938C" />
      <rect x={-400} y={920} width={2720} height={580} fill="#4A4550" />
      {/* gate pillars + arch sign */}
      <g>
        <rect x={250} y={380} width={70} height={500} fill="#8A5A48" stroke={INK} strokeWidth={5} />
        <rect x={1600} y={380} width={70} height={500} fill="#8A5A48" stroke={INK} strokeWidth={5} />
        <rect x={230} y={350} width={110} height={46} fill="#6E453A" stroke={INK} strokeWidth={4} />
        <rect x={1580} y={350} width={110} height={46} fill="#6E453A" stroke={INK} strokeWidth={4} />
        {/* iron gate leaves, swing open */}
        <g transform={`translate(320 420) rotate(${-open * 38})`} style={{ transformOrigin: '0px 460px' }}>
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} x={i * 26} y={0} width={10} height={440} fill="#3A3444" stroke={INK} strokeWidth={2} />
          ))}
          <rect x={0} y={60} width={182} height={12} fill="#3A3444" />
          <rect x={0} y={300} width={182} height={12} fill="#3A3444" />
        </g>
        <g transform={`translate(1600 420) rotate(${open * 38})`} style={{ transformOrigin: '0px 460px' }}>
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} x={-182 + i * 26} y={0} width={10} height={440} fill="#3A3444" stroke={INK} strokeWidth={2} />
          ))}
          <rect x={-182} y={60} width={182} height={12} fill="#3A3444" />
          <rect x={-182} y={300} width={182} height={12} fill="#3A3444" />
        </g>
        {/* arch + sign */}
        <rect x={320} y={268} width={1280} height={86} rx={20} fill="#5E4636" stroke={INK} strokeWidth={5} />
        <text x={960} y={330} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={52} fontWeight={700} fill={CREAM} letterSpacing={4}>NORTHBRIDGE HIGH</text>
      </g>
    </g>
  );
};

// ---------- hallway with lockers ----------
/** Corridor: locker bank along the back wall, perspective floor, ceiling lights.
 *  Characters stand around y 800-880. Overscans. */
export const Hall: React.FC<{ t?: number }> = ({ t = 0 }) => {
  const cols = ['#4E6E8E', '#5A7290', '#46617E', '#55708C'];
  return (
    <g>
      {/* ceiling */}
      <rect x={-400} y={-400} width={2720} height={420} fill="#241F30" />
      {/* wall */}
      <rect x={-400} y={20} width={2720} height={640} fill="#3A3448" />
      <rect x={-400} y={640} width={2720} height={30} fill="#2C2738" />
      {/* lockers: two banks left/right of a far door */}
      {[-1, 1].map((side) => {
        const x0 = side < 0 ? -400 : 900;
        const w = side < 0 ? 1250 : 1520;
        const n = 9;
        return (
          <g key={side}>
            {Array.from({ length: n }).map((_, i) => {
              const lw = w / n;
              const x = x0 + i * lw;
              const h = 560 - (i % 3) * 12;
              const y = 660 - h;
              return (
                <g key={i}>
                  <rect x={x + 4} y={y} width={lw - 8} height={h} fill={cols[(i + (side < 0 ? 0 : 2)) % 4]} stroke={INK} strokeWidth={3} />
                  <rect x={x + lw * 0.32} y={y + 40} width={lw * 0.36} height={h * 0.5} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.5} />
                  {[0.25, 0.4, 0.55].map((f, j) => (
                    <rect key={j} x={x + lw * 0.32} y={y + h * f} width={lw * 0.36} height={4} fill={INK} opacity={0.45} />
                  ))}
                  <circle cx={x + lw * 0.82} cy={y + h * 0.45} r={5} fill={INK} opacity={0.6} />
                </g>
              );
            })}
          </g>
        );
      })}
      {/* far door */}
      <rect x={820} y={240} width={220} height={420} fill="#4E3A52" stroke={INK} strokeWidth={5} />
      <rect x={850} y={280} width={70} height={90} fill="#F7DFC0" opacity={0.5} />
      <rect x={950} y={280} width={70} height={90} fill="#F7DFC0" opacity={0.5} />
      {/* floor: perspective boards */}
      <rect x={-400} y={660} width={2720} height={840} fill="#4A3E4E" />
      {Array.from({ length: 8 }).map((_, i) => (
        <line key={i} x1={-400 + i * 400} y1={660} x2={960 + (i - 3.5) * 620} y2={1500} stroke="#3A2F3E" strokeWidth={4} opacity={0.7} />
      ))}
      <line x1={-400} y1={760} x2={2320} y2={760} stroke="#3A2F3E" strokeWidth={4} opacity={0.5} />
      <line x1={-400} y1={920} x2={2320} y2={920} stroke="#3A2F3E" strokeWidth={4} opacity={0.4} />
      {/* ceiling lights */}
      {[200, 960, 1720].map((x, i) => (
        <g key={i} opacity={0.75 + 0.15 * Math.sin(t / 30 + i)}>
          <rect x={x - 130} y={-60} width={260} height={46} rx={10} fill="#FFE9B0" />
          <rect x={x - 150} y={-72} width={300} height={16} rx={6} fill="#2C2738" />
          <polygon points={`${x - 120},60 ${x + 120},60 ${x + 220},660 ${x - 220},660`} fill="#FFE9B0" opacity={0.05} />
        </g>
      ))}
    </g>
  );
};

// ---------- gymnasium ----------
/** Gym: wood floor, stage + curtain at back, hoops, banners. Morning light through high windows. */
export const Gym: React.FC<{ t?: number }> = ({ t = 0 }) => {
  return (
    <g>
      {/* back wall */}
      <rect x={-400} y={-400} width={2720} height={1150} fill="#3E4A56" />
      <rect x={-400} y={-400} width={2720} height={160} fill="#2E3842" />
      {/* high windows */}
      {[100, 700, 1300, 1900].map((x, i) => (
        <g key={i}>
          <rect x={x} y={-260} width={220} height={200} rx={8} fill="#F7DFC0" opacity={0.75} stroke="#2C2738" strokeWidth={6} />
          <line x1={x + 110} y1={-260} x2={x + 110} y2={-60} stroke="#2C2738" strokeWidth={4} />
        </g>
      ))}
      {/* banners */}
      {[560, 1360].map((x, i) => (
        <g key={i} transform={`translate(${x} 60)`}>
          <rect x={0} y={0} width={140} height={330} rx={10} fill={i ? '#7A4E5E' : '#4E6E8E'} stroke={INK} strokeWidth={4} />
          <text x={70} y={80} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={34} fontWeight={700} fill={CREAM}>NORTH-</text>
          <text x={70} y={120} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={34} fontWeight={700} fill={CREAM}>BRIDGE</text>
          <text x={70} y={190} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={26} fill={CREAM}>EST. 1962</text>
        </g>
      ))}
      {/* stage: platform + red curtain */}
      <g>
        <rect x={620} y={560} width={680} height={60} fill="#5B4038" stroke={INK} strokeWidth={4} />
        <rect x={640} y={330} width={640} height={230} fill="#8A3E4E" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={`M ${660 + i * 68} 340 q 34 90 0 210 l 36 0 q 30 -110 0 -210 Z`} fill={i % 2 ? '#7A3545' : '#8A3E4E'} opacity={0.9} />
        ))}
        <rect x={600} y={620} width={720} height={26} fill="#4A3524" />
      </g>
      {/* basketball hoop right */}
      <g transform="translate(2060 300)">
        <rect x={-8} y={0} width={16} height={300} fill="#6E5A48" stroke={INK} strokeWidth={3} />
        <rect x={-60} y={-90} width={120} height={80} fill="#D8CBB8" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={-52} rx={34} ry={12} fill="none" stroke="#D9534F" strokeWidth={6} />
        <path d="M -30 -62 L 30 -42 M -30 -42 L 30 -62" stroke="#D9534F" strokeWidth={3} />
      </g>
      {/* floor: wood planks perspective */}
      <rect x={-400} y={640} width={2720} height={860} fill="#8A6A48" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={-400} y1={700 + i * 66} x2={2320} y2={700 + i * 66} stroke="#75573C" strokeWidth={4} opacity={0.8} />
      ))}
      {[...Array(7)].map((_, i) => {
        const x = -400 + i * 460;
        return <line key={'v' + i} x1={960 + (x - 960) * 0.3} y1={640} x2={x} y2={1500} stroke="#75573C" strokeWidth={3} opacity={0.35} />;
      })}
      {/* court lines */}
      <rect x={560} y={760} width={800} height={420} fill="none" stroke="#F6EFDF" strokeWidth={8} opacity={0.85} />
      <line x1={960} y1={760} x2={960} y2={1180} stroke="#F6EFDF" strokeWidth={8} opacity={0.85} />
      <circle cx={960} cy={970} r={130} fill="none" stroke="#F6EFDF" strokeWidth={8} opacity={0.85} />
      {/* overhead lights */}
      {[-200, 700, 1500, 2100].map((x, i) => (
        <g key={i}>
          <rect x={x - 90} y={-320} width={180} height={30} rx={8} fill="#FFE9B0" opacity={0.9} />
          <polygon points={`${x - 80},-290 ${x + 80},-290 ${x + 160},640 ${x - 160},640`} fill="#FFE9B0" opacity={0.06} />
        </g>
      ))}
      {/* crowd silhouettes on side benches */}
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i} transform={`translate(${140 + i * 240} 600) scale(0.55)`} opacity={0.8}>
          <rect x={-50} y={-60} width={100} height={60} fill="#2C2738" />
          <circle cx={0} cy={-110} r={34} fill="#2C2738" />
        </g>
      ))}
    </g>
  );
};

// ---------- street / curb with the station wagon ----------
/** Outside school: sidewalk, curb, road, school wall + fence behind. `wagon` draws the car. */
export const Street: React.FC<{ t?: number }> = ({ t = 0 }) => {
  return (
    <g>
      <defs>
        <linearGradient id="stSky" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor={SKY_TOP} />
          <stop offset={1} stopColor={SKY_BOT} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={2720} height={1500} fill="url(#stSky)" />
      <circle cx={300} cy={240} r={80} fill="#FFE9B0" opacity={0.95} />
      {/* school wall + fence */}
      <rect x={-400} y={560} width={2720} height={220} fill="#9A8A80" />
      <rect x={-400} y={540} width={2720} height={30} fill="#7A6A60" />
      {Array.from({ length: 30 }).map((_, i) => (
        <rect key={i} x={-380 + i * 95} y={380} width={14} height={180} fill="#4A4450" />
      ))}
      <rect x={-400} y={372} width={2720} height={14} fill="#4A4450" />
      {/* hedge */}
      <rect x={-400} y={700} width={2720} height={80} fill="#5E7A4E" />
      {Array.from({ length: 24 }).map((_, i) => (
        <circle key={i} cx={-350 + i * 120} cy={700 + (i % 3) * 14} r={52} fill={i % 2 ? '#55704A' : '#6E8F58'} />
      ))}
      {/* sidewalk + curb + road */}
      <rect x={-400} y={780} width={2720} height={110} fill="#9A938C" />
      <rect x={-400} y={890} width={2720} height={18} fill="#7A7268" />
      <rect x={-400} y={908} width={2720} height={592} fill="#4A4550" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={-300 + i * 500} y={1180} width={240} height={14} fill="#D8CBB8" opacity={0.7} />
      ))}
    </g>
  );
};

/** The beat-up blue station wagon, side view. x,y = bottom centre of the body. */
export const Wagon: React.FC<{ x: number; y: number; s?: number; rot?: number; open?: number; blink?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, open = 0, blink = 0, t = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {/* body */}
    <path d="M -190 -60 L -180 -110 Q -178 -130 -150 -132 L -60 -136 Q 20 -140 90 -134 Q 150 -130 168 -108 L 186 -70 Q 196 -58 196 -44 L 196 -14 Q 196 0 178 0 L -172 0 Q -190 0 -190 -16 Z"
      fill="#4E6E9E" stroke={INK} strokeWidth={6} />
    {/* roof + windows */}
    <path d="M -60 -136 Q 20 -140 90 -134 L 96 -96 Q 30 -102 -56 -98 Z" fill="#9EC4E8" stroke={INK} strokeWidth={4} opacity={0.9} />
    <path d="M -168 -132 L -96 -130 L -92 -96 L -160 -98 Z" fill="#9EC4E8" stroke={INK} strokeWidth={4} opacity={0.9} />
    {/* door line + handle */}
    <line x1={30} y1={-130} x2={34} y2={-6} stroke={INK} strokeWidth={4} opacity={0.6} />
    <rect x={48} y={-92} width={26} height={8} rx={4} fill={INK} opacity={0.7} />
    {/* bumpers + lights */}
    <rect x={-200} y={-34} width={30} height={18} rx={8} fill="#8A8A92" stroke={INK} strokeWidth={3} />
    <rect x={176} y={-34} width={30} height={18} rx={8} fill="#8A8A92" stroke={INK} strokeWidth={3} />
    <circle cx={188} cy={-74} r={13} fill={blink > 0.3 ? '#FFE9B0' : '#F2E3A0'} stroke={INK} strokeWidth={3} />
    <circle cx={-184} cy={-72} r={10} fill="#C96F4A" stroke={INK} strokeWidth={3} />
    {/* wheels */}
    {[-110, 110].map((wx, i) => (
      <g key={i}>
        <circle cx={wx} cy={-4} r={42} fill="#2A2430" stroke={INK} strokeWidth={5} />
        <circle cx={wx} cy={-4} r={18} fill="#8A8A92" stroke={INK} strokeWidth={3} />
        {[0, 60, 120].map((a) => (
          <line key={a} x1={wx} y1={-4} x2={wx + 16 * Math.cos((a * Math.PI) / 180 + (t || 0) * 0.02)} y2={-4 + 16 * Math.sin((a * Math.PI) / 180 + (t || 0) * 0.02)} stroke={INK} strokeWidth={3} />
        ))}
      </g>
    ))}
    {/* open trunk */}
    {open > 0 ? (
      <g transform={`translate(150 -128) rotate(${-open * 55})`} opacity={open}>
        <rect x={-14} y={-10} width={120} height={18} rx={6} fill="#3E5A86" stroke={INK} strokeWidth={4} />
      </g>
    ) : null}
    {/* rust patches */}
    <ellipse cx={-120} cy={-30} rx={26} ry={10} fill="#7A5A44" opacity={0.5} />
    <ellipse cx={80} cy={-24} rx={18} ry={8} fill="#7A5A44" opacity={0.45} />
  </g>
);

/** Blue suitcase, upright. x,y = bottom centre. */
export const Suitcase: React.FC<{ x: number; y: number; s?: number; rot?: number; open?: number }> = ({ x, y, s = 1, rot = 0, open = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-70} y={-120} width={140} height={120} rx={14} fill="#4E6E9E" stroke={INK} strokeWidth={5} />
    <rect x={-70} y={-78} width={140} height={10} fill="#3E5A86" />
    <rect x={-24} y={-140} width={48} height={26} rx={10} fill="none" stroke={INK} strokeWidth={5} />
    <rect x={-16} y={-132} width={32} height={10} rx={4} fill={INK} />
    {[-46, 34].map((wx, i) => (
      <g key={i}>
        <rect x={wx} y={-14} width={16} height={16} rx={4} fill={INK} />
        <rect x={wx - 4} y={-132} width={24} height={10} rx={4} fill={INK} />
      </g>
    ))}
    <rect x={-70} y={-52} width={140} height={8} fill="#D8CBB8" opacity={0.6} />
    {open > 0 ? (
      <g transform={`translate(0 -120) rotate(${-open * 70})`} opacity={open}>
        <rect x={-70} y={-14} width={140} height={20} rx={8} fill="#3E5A86" stroke={INK} strokeWidth={4} />
      </g>
    ) : null}
  </g>
);

/** Basketball, side-ish view. x,y = centre. */
export const Basketball: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle cx={0} cy={0} r={46} fill="#D97B3F" stroke={INK} strokeWidth={5} />
    <path d="M -46 0 L 46 0 M 0 -46 L 0 46" stroke={INK} strokeWidth={4} />
    <path d="M -32 -33 Q 0 -14 32 -33 M -32 33 Q 0 14 32 33" stroke={INK} strokeWidth={4} fill="none" />
    <ellipse cx={-14} cy={-16} rx={12} ry={7} fill="#F2B98A" opacity={0.7} />
  </g>
);

/** Wooden pencil. x,y = centre, rot degrees. */
export const Pencil: React.FC<{ x: number; y: number; s?: number; rot?: number; lead?: number }> = ({ x, y, s = 1, rot = 0, lead = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-70} y={-9} width={120} height={18} fill="#F2C94C" stroke={INK} strokeWidth={3} />
    <rect x={50} y={-9} width={16} height={18} fill="#E8A93E" stroke={INK} strokeWidth={3} />
    <rect x={-70} y={-9} width={14} height={18} fill="#E88A8A" stroke={INK} strokeWidth={3} />
    <path d="M -84 -9 L -104 0 L -84 9 Z" fill="#F6EFDF" stroke={INK} strokeWidth={3} />
    {lead > 0 ? <path d="M -104 0 L -94 -3.4 L -94 3.4 Z" fill={INK} /> : null}
    <line x1={-40} y1={-9} x2={-30} y2={9} stroke={INK} strokeWidth={2} opacity={0.4} />
  </g>
);

/** Index note cards, slightly fanned. x,y = bottom centre. */
export const NoteCards: React.FC<{ x: number; y: number; s?: number; rot?: number; n?: number; t?: number }> = ({ x, y, s = 1, rot = 0, n = 4, t = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {Array.from({ length: n }).map((_, i) => (
      <g key={i} transform={`translate(${(i - (n - 1) / 2) * 8} ${-i * 7}) rotate(${(i - (n - 1) / 2) * 3 + Math.sin(t / 20 + i) * 1.2})`}>
        <rect x={-46} y={-80} width={92} height={80} rx={6} fill={i % 2 ? '#FFF6DC' : CREAM} stroke={INK} strokeWidth={3} />
        {[0, 1, 2].map((l) => (
          <line key={l} x1={-32} y1={-56 + l * 16} x2={32 - (l % 2) * 14} y2={-56 + l * 16} stroke="#8A7A64" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
        ))}
      </g>
    ))}
  </g>
);

/** Microphone on a stand. x,y = floor point. */
export const MicStand: React.FC<{ x: number; y: number; s?: number; on?: number }> = ({ x, y, s = 1, on = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={40} ry={10} fill="#3A3444" stroke={INK} strokeWidth={3} />
    <rect x={-6} y={-260} width={12} height={260} fill="#5E5A6C" stroke={INK} strokeWidth={3} />
    <g transform="translate(0 -280)">
      <rect x={-18} y={-30} width={36} height={52} rx={16} fill="#3A3444" stroke={INK} strokeWidth={4} />
      <line x1={-18} y1={-8} x2={18} y2={-8} stroke="#8A8A92" strokeWidth={3} />
      {on > 0 ? <circle cx={0} cy={-14} r={6} fill="#FF5A5A" opacity={0.4 + 0.6 * on} /> : null}
    </g>
  </g>
);

/** Red fry carton. x,y = bottom centre. */
export const Fries: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -46 -70 L 46 -70 L 34 0 L -34 0 Z" fill="#D9534F" stroke={INK} strokeWidth={4} />
    <rect x={-46} y={-84} width={92} height={18} rx={6} fill="#F6EFDF" stroke={INK} strokeWidth={3} />
    <text x={0} y={-71} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={18} fontWeight={700} fill={INK}>FRIES</text>
    {[-24, -8, 8, 24].map((fx, i) => (
      <rect key={i} x={fx - 6} y={-110 - (i % 2) * 10} width={12} height={44 + (i % 2) * 10} rx={4} fill="#F2C94C" stroke={INK} strokeWidth={2.5} transform={`rotate(${fx * 0.6} ${fx} -70)`} />
    ))}
  </g>
);

/** Wrist watch (circle + strap hint). x,y = centre. */
export const Watch: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-10} y={-52} width={20} height={26} rx={6} fill="#3A3444" stroke={INK} strokeWidth={3} />
    <rect x={-10} y={26} width={20} height={26} rx={6} fill="#3A3444" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={0} r={34} fill="#F6EFDF" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={0} r={26} fill="#FFF6DC" stroke={INK} strokeWidth={2} />
    <line x1={0} y1={0} x2={0} y2={-17} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <line x1={0} y1={0} x2={12} y2={7} stroke={INK} strokeWidth={3} strokeLinecap="round" />
  </g>
);

/** Bleacher set for lunch scenes: sky + metal bleacher steps + fence. */
export const Bleachers: React.FC<{ t?: number }> = ({ t = 0 }) => {
  return (
    <g>
      <defs>
        <linearGradient id="blSky" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor={SKY_TOP} />
          <stop offset={1} stopColor={SKY_BOT} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={2720} height={1500} fill="url(#blSky)" />
      <circle cx={1700} cy={220} r={80} fill="#FFE9B0" opacity={0.95} />
      {/* field below */}
      <rect x={-400} y={980} width={2720} height={520} fill="#6E8F58" />
      <line x1={-400} y1={980} x2={2320} y2={980} stroke="#F6EFDF" strokeWidth={6} opacity={0.6} />
      {/* bleachers: 3 tiers receding right */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${-200 + i * 60} ${640 + i * 120}) scale(${1 - i * 0.12})`}>
          <rect x={0} y={0} width={900} height={26} fill="#5E6E8E" stroke={INK} strokeWidth={4} />
          <rect x={0} y={26} width={900} height={90} fill="#4A5A78" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 9 }).map((_, j) => (
            <rect key={j} x={20 + j * 96} y={44} width={8} height={56} fill="#3A445E" />
          ))}
        </g>
      ))}
      {/* fence behind */}
      {Array.from({ length: 26 }).map((_, i) => (
        <rect key={i} x={-380 + i * 100} y={430} width={10} height={240} fill="#4A4450" opacity={0.9} />
      ))}
      <rect x={-400} y={430} width={2720} height={12} fill="#4A4450" />
      <rect x={-400} y={540} width={2720} height={10} fill="#4A4450" opacity={0.8} />
    </g>
  );
};

/** Simple classroom insert for English class (engine Classroom2, morning). */
export const Cls2: React.FC<{ t: number; board?: React.ReactNode; fg?: boolean }> = ({ t, board, fg = true }) => (
  <>
    <Classroom2 t={t + 400} board={board} time="morning" id="stb2" />
    {fg ? <ClsForeground t={t} /> : null}
  </>
);

/** Engine Classroom wrapper with morning light. */
export const Cls: React.FC<{ t: number; board?: React.ReactNode; fg?: boolean; wrong?: boolean; solved?: boolean }> = ({ t, board, fg = true, wrong, solved }) => (
  <>
    <Classroom t={t + 400} board={board} time="morning" id="stb" wrong={!!wrong} solved={!!solved} />
    {fg ? <ClsForeground t={t} /> : null}
  </>
);

/** Blurred seated classmates at frame edges. */
export const ClsForeground: React.FC<{ t: number }> = ({ t }) => (
  <g opacity={0.9}>
    <g transform={`translate(60 1080) scale(0.9)`}>
      <ellipse cx={0} cy={0} rx={90} ry={14} fill="#0E0A1C" opacity={0.5} />
      <circle cx={0} cy={-120} r={34} fill="#2A2233" />
      <path d="M -46 -96 Q 0 -140 46 -96 L 60 0 L -60 0 Z" fill="#2A2233" />
    </g>
    <g transform={`translate(1880 1090) scale(-0.85 0.85)`}>
      <ellipse cx={0} cy={0} rx={90} ry={14} fill="#0E0A1C" opacity={0.5} />
      <circle cx={0} cy={-120} r={34} fill="#241E2E" />
      <path d="M -46 -96 Q 0 -140 46 -96 L 60 0 L -60 0 Z" fill="#241E2E" />
    </g>
  </g>
);

export {
  ShotProps, ShotMap, Pose, poseAt, faceAt, kf, clamp, lerp, easeInOut, easeOut, easeIn, backOut,
  shake, rnd, settle, spring, camT, LOOKS, Hero, Actor, walkPose, travel, walkPhase, turnPose, Classroom, Classroom2,
  SchoolDesk, SchoolDesk2, Kid, KIDS, TitleCard, Tag, Toast, FloatLabel,
  LightVeil, DrawOn, Glow, Dust, Foreground, ShotFrame, Sparkle, UI,
  Say, IconTag, IC, handWorld, SHOULDER, SHOULDER_BUST_X, Mug, Paper, Phone,
};
export type { ChatMsg } from '../../../engine';
