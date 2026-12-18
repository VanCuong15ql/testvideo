import React, { useEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender } from 'remotion';
import { Pen, Outfit, Expr, bodyFront, bodySide } from './toon';
import { FONT } from '../engine/fonts';

// Prototype cast for the seamstress story, drawn with the cartoon-3d-short 2D-card renderer.
// These outfits are deliberately separate from the SVG rig in engine/rig.tsx: this is the new
// character layer meant to sit inside the Three.js world as lit billboard cards.

export const SEAMSTRESS_OUTFITS = {
  june: {
    jacket: '#7D6A55',
    pants: '#4F4238',
    boots: '#4A3426',
    hair: '#4A3226',
    hat: 'hair',
    dress: '#6E5B48',
    skin: '#F0D3B4',
    build: 'adult',
  },
  willa: {
    jacket: '#C4AE98',
    pants: '#B7A88E',
    boots: '#F0C9A8',
    hair: '#6B4A32',
    hat: 'hair',
    dress: '#D8C7B2',
    skin: '#FBE3CE',
    build: 'kid',
  },
  owen: {
    jacket: '#3A3A3A',
    pants: '#2D2D2D',
    boots: '#1F1F1F',
    hair: '#4A4A4A',
    hat: 'hair',
    dress: '#252525',
    skin: '#E8D4BC',
    build: 'adult',
  },
  vivian: {
    jacket: '#F0E4DC',
    pants: '#B76E86',
    boots: '#8E5570',
    hair: '#E8C88F',
    hat: 'hair',
    dress: '#C988B0',
    skin: '#FBE3CE',
    build: 'adult',
  },
} satisfies Record<string, Outfit>;

export type SeamstressCastName = keyof typeof SEAMSTRESS_OUTFITS;

const CAST: { key: SeamstressCastName; name: string; role: string; exprs: Expr[] }[] = [
  { key: 'june', name: 'JUNE', role: 'THỢ MAY / ORIGINAL', exprs: ['neutral', 'nervous', 'shock', 'relief'] },
  { key: 'willa', name: 'WILLA', role: 'CON GÁI - 6 TUỔI', exprs: ['neutral', 'nervous', 'pained', 'shock'] },
  { key: 'owen', name: 'OWEN', role: 'NGƯỜI CHỒNG', exprs: ['neutral', 'stern', 'nervous', 'shock'] },
  { key: 'vivian', name: 'VIVIAN', role: 'CƠ THỂ JUNE TỈNH DẬY', exprs: ['smile', 'stern', 'nervous', 'shock'] },
];

const W = 600;
const H = 1000;
const LIGHT = (-120 * Math.PI) / 180;

type View = 'front' | 'side';

const figureCanvas = (outfit: Outfit, view: View, expr: Expr, seed: number) => {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d')!;
  const p = new Pen(g);
  if (view === 'front') bodyFront(p, outfit, { mode: 'stand', expr, light: LIGHT, seed });
  else bodySide(p, outfit, { mode: 'stand', expr, light: LIGHT, seed });
  return cv;
};

const blitFigure = (
  ctx: CanvasRenderingContext2D,
  outfit: Outfit,
  view: View,
  expr: Expr,
  x: number,
  baseline: number,
  scale: number,
  seed: number,
) => {
  const cv = figureCanvas(outfit, view, expr, seed);
  const w = W * scale;
  const h = H * scale;
  ctx.drawImage(cv, 0, 0, W, H, x - w / 2, baseline - 975 * scale, w, h);
};

const headCrop = (
  ctx: CanvasRenderingContext2D,
  outfit: Outfit,
  expr: Expr,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  kid = false,
) => {
  const cv = figureCanvas(outfit, 'front', expr, seed);
  const sx = 145;
  const sy = kid ? 315 : 165;
  const sw = 310;
  const sh = 340;
  ctx.drawImage(cv, sx, sy, sw, sh, x, y, w, h);
};

const drawCastSheet = (canvas: HTMLCanvasElement) => {
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 1920, 1080);

  const bg = ctx.createLinearGradient(0, 0, 0, 1080);
  bg.addColorStop(0, '#111827');
  bg.addColorStop(0.62, '#1B2436');
  bg.addColorStop(1, '#0D1119');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1920, 1080);

  ctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
  for (let y = 140; y < 1080; y += 44) ctx.fillRect(0, y, 1920, 1);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.fillRect(0, 768, 1920, 2);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = `800 46px ${FONT.title}, Arial, sans-serif`;
  ctx.fillText('SEAMSTRESS — NEW 2D CAST', 960, 76);
  ctx.fillStyle = '#9FB0C8';
  ctx.font = `400 22px ${FONT.ui}, monospace`;
  ctx.fillText('flat 2D character cards for the Three.js world prototype', 960, 112);

  CAST.forEach((c, i) => {
    const cx = 250 + i * 470;
    const outfit = SEAMSTRESS_OUTFITS[c.key];
    const seed = i * 17 + 3;

    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.fillRect(cx - 215, 150, 430, 610);
    ctx.strokeStyle = 'rgba(148,163,184,0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 215, 150, 430, 610);

    ctx.fillStyle = '#7C8AA5';
    ctx.font = `400 17px ${FONT.ui}, monospace`;
    ctx.fillText('FRONT', cx - 92, 392);
    ctx.fillText('SIDE', cx + 92, 392);

    const drawShadow = (x: number) => {
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(x, 724, 72, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawShadow(cx - 92);
    drawShadow(cx + 92);
    blitFigure(ctx, outfit, 'front', 'neutral', cx - 92, 720, 0.31, seed);
    blitFigure(ctx, outfit, 'side', 'neutral', cx + 92, 720, 0.31, seed);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = `800 30px ${FONT.title}, Arial, sans-serif`;
    ctx.fillText(c.name, cx, 784);
    ctx.fillStyle = '#9FB0C8';
    ctx.font = `400 17px ${FONT.ui}, monospace`;
    ctx.fillText(c.role, cx, 810);

    ctx.fillStyle = '#7C8AA5';
    ctx.font = `400 15px ${FONT.ui}, monospace`;
    ctx.fillText('EXPRESSIONS', cx, 846);

    c.exprs.forEach((expr, j) => {
      const ex = cx - 162 + j * 108;
      const ey = 862;
      const ew = 96;
      const eh = 112;
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(ex, ey, ew, eh);
      ctx.strokeStyle = 'rgba(148,163,184,0.14)';
      ctx.strokeRect(ex, ey, ew, eh);
      headCrop(ctx, outfit, expr, ex + ew / 2, ey + 6, ew - 12, eh - 18, seed, c.key === 'willa');
      ctx.fillStyle = '#8EA0BB';
      ctx.font = `400 13px ${FONT.ui}, monospace`;
      ctx.fillText(expr.toUpperCase(), ex + ew / 2, ey + eh + 17);
    });
  });
};

export const SeamstressCastSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender('seamstress cast'));

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      continueRender(handle);
    };
    try {
      if (ref.current) drawCastSheet(ref.current);
    } finally {
      finish();
    }
  }, [handle]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0D1119' }}>
      <canvas ref={ref} width={1920} height={1080} style={{ width: '100%', height: '100%', display: 'block' }} />
    </AbsoluteFill>
  );
};
