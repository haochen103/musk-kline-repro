import React from 'react';
import {C, FONT} from './theme';

const shake = (x: number, y: number, a: number, b: number) =>
  x + Math.sin(y * 12.9898 + a) * (b ?? 0);

export const T: React.FC<{
  x: number; y: number; s: string; size?: number; color?: string;
  weight?: number; align?: CanvasTextAlign | 'left' | 'right' | 'center';
  opacity?: number; rotate?: number; glow?: string; letter?: number;
  font?: string;
}> = ({x, y, s, size = 28, color = C.text, weight = 400, align = 'left',
  opacity = 1, rotate = 0, glow, letter = 0, font = FONT.ui}) => (
  <div style={{
    position: 'absolute', left: x, top: y,
    fontFamily: font, fontSize: size, fontWeight: weight,
    color, textAlign: align, opacity,
    letterSpacing: letter,
    transform: `rotate(${rotate}deg)`,
    transformOrigin: 'left center',
    whiteSpace: 'nowrap',
    lineHeight: 1.08,
    textShadow: glow ? `0 0 18px ${glow}, 0 0 6px ${glow}` : undefined,
  }}>{s}</div>
);

export const Bar: React.FC<{x: number; y: number; w: number; h: number;
  fill?: string; color?: string; r?: number; opacity?: number}> =
  ({x, y, w, h, fill, color, r = 0, opacity = 1}) => (
  <div style={{
    position: 'absolute', left: x, top: y, width: w, height: h,
    background: fill, border: color ? `1px solid ${color}` : undefined,
    borderRadius: r, opacity,
  }} />
);

/** 数字滚动：从 0 插值到目标，带千分位 */
export const fmt = (n: number, dec = 2) =>
  n.toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec});

export const digitRoll = (p: number, target: number) => target * ease(p);
export const ease = (p: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** 渐显+上浮 */
export const rise = (frame: number, at: number, dur = 12) => {
  const p = clamp((frame - at) / dur);
  return {opacity: p, y: (1 - ease(p)) * 16};
};
