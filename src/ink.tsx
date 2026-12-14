import React from 'react';
import {interpolate, Easing} from 'remotion';

export type Pt = [number, number];

/* ---------- deterministic noise ---------- */

export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/* ---------- geometry helpers ---------- */

/** resample a polyline into dense points */
export const densify = (pts: Pt[], step = 9): Pt[] => {
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const d = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.round(d / step));
    for (let k = 1; k <= n; k++) out.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
  }
  return out;
};

/** perpendicular wobble -> hand drawn ink */
export const wobble = (pts: Pt[], amp: number, r: () => number): Pt[] => {
  const dense = densify(pts);
  return dense.map((p, i) => {
    const a = dense[Math.max(0, i - 1)];
    const b = dense[Math.min(dense.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const endFade = Math.min(1, i / 3, (dense.length - 1 - i) / 3);
    const o = (r() - 0.5) * 2 * amp * (0.35 + 0.65 * endFade);
    return [p[0] + nx * o, p[1] + ny * o] as Pt;
  });
};

export const pathFrom = (pts: Pt[], closed = false): string => {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i][0].toFixed(2)} ${pts[i][1].toFixed(2)}`;
  }
  return closed ? d + ' Z' : d;
};

export const roundRectPts = (
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  cornerStep = 10
): Pt[] => {
  const rr = Math.min(r, w / 2, h / 2);
  const pts: Pt[] = [];
  const arc = (cx: number, cy: number, a0: number, a1: number) => {
    const n = Math.max(2, Math.round((Math.abs(a1 - a0) * rr) / cornerStep));
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
  };
  arc(x + w - rr, y + rr, -Math.PI / 2, 0);
  arc(x + w - rr, y + h - rr, 0, Math.PI / 2);
  arc(x + rr, y + h - rr, Math.PI / 2, Math.PI);
  arc(x + rr, y + rr, Math.PI, Math.PI * 1.5);
  pts.push(pts[0]);
  return pts;
};

export const circlePts = (cx: number, cy: number, r: number, n = 26, lap = 1.06): Pt[] => {
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (lap * Math.PI * 2 * i) / n - Math.PI / 2;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
};

export const pointAt = (pts: Pt[], p: number): Pt => {
  const dense = densify(pts, 2);
  const i = Math.min(dense.length - 1, Math.max(0, Math.round((dense.length - 1) * p)));
  return dense[i];
};

/* ---------- draw-in progress ---------- */

export const span = (frame: number, a: number, b: number, ease = true) =>
  interpolate(frame, [a * FPS_CACHE, b * FPS_CACHE], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease ? Easing.bezier(0.22, 0.61, 0.36, 1) : Easing.linear,
  });

let FPS_CACHE = 30;
export const setFps = (f: number) => {
  FPS_CACHE = f;
};

/* ---------- the ink stroke ---------- */

export type InkProps = {
  pts: Pt[];
  color?: string;
  w?: number;
  progress?: number;
  seed?: number;
  passes?: number;
  amp?: number;
  closed?: boolean;
  opacity?: number;
  cap?: 'round' | 'butt' | 'square';
  dash?: string;
  taper?: boolean;
};

export const Ink: React.FC<InkProps> = ({
  pts,
  color = '#2A2622',
  w = 2.4,
  progress = 1,
  seed = 1,
  passes = 2,
  amp = 1.15,
  closed = false,
  opacity = 1,
  cap = 'round',
  dash,
  taper = true,
}) => {
  if (progress <= 0.001) return null;
  const list = closed ? [...pts, pts[0]] : pts;
  const strokes = [];
  for (let i = 0; i < passes; i++) {
    const r = rng(seed * 7919 + i * 104729 + 13);
    const jittered = wobble(list, amp * (i === 0 ? 1 : 0.85), r);
    const d = pathFrom(jittered);
    strokes.push(
      <path
        key={i}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={w * (i === 0 ? 1 : 0.82)}
        strokeLinecap={cap}
        strokeLinejoin="round"
        opacity={opacity * (i === 0 ? 1 : 0.55)}
        pathLength={1}
        strokeDasharray={dash ?? '1 1'}
        strokeDashoffset={dash ? 0 : 1 - progress}
        style={
          taper && !dash
            ? {filter: 'none'}
            : undefined
        }
      />,
    );
  }
  return <>{strokes}</>;
};

/* ---------- filled shapes with ink outline ---------- */

export const InkBox: React.FC<
  {
    x: number;
    y: number;
    w: number;
    h: number;
    r?: number;
    fill?: string;
    color?: string;
    sw?: number;
    progress?: number;
    seed?: number;
    dash?: string;
    opacity?: number;
    shadow?: boolean;
    amp?: number;
  } & {children?: React.ReactNode}
> = ({
  x,
  y,
  w,
  h,
  r = 10,
  fill,
  color = '#2A2622',
  sw = 2.4,
  progress = 1,
  seed = 2,
  dash,
  opacity = 1,
  shadow = true,
  amp = 1.1,
  children,
}) => {
  const pts = roundRectPts(x, y, w, h, r);
  return (
    <g opacity={opacity}>
      {shadow ? (
        <path
          d={pathFrom(roundRectPts(x + 1.5, y + 2.5, w, h, r))}
          fill="rgba(42,38,34,0.10)"
          opacity={progress}
        />
      ) : null}
      {fill ? (
        <path
          d={pathFrom(roundRectPts(x, y, w, h, r))}
          fill={fill}
          opacity={Math.min(1, progress * 4)}
        />
      ) : null}
      <Ink pts={pts} color={color} w={sw} progress={progress} seed={seed} amp={amp} dash={dash} />
      {children}
    </g>
  );
};

/* ---------- text helpers ---------- */

export const Hand: React.FC<
  React.PropsWithChildren<{
    x: number;
    y: number;
    size?: number;
    color?: string;
    weight?: number;
    align?: 'left' | 'center' | 'right';
    opacity?: number;
    rotate?: number;
    font?: string;
    letter?: number;
    style?: React.CSSProperties;
  }>
> = ({
  x,
  y,
  size = 16,
  color = '#2A2622',
  weight = 400,
  align = 'left',
  opacity = 1,
  rotate = 0,
  font = '"LXGW Marker Gothic", "Microsoft YaHei", sans-serif',
  letter = 0,
  children,
  style,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(${align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0'}, -50%) rotate(${rotate}deg)`,
      fontFamily: font,
      fontSize: size,
      fontWeight: weight,
      color,
      opacity,
      letterSpacing: letter,
      whiteSpace: 'nowrap',
      lineHeight: 1.15,
      ...style,
    }}
  >
    {children}
  </div>
);

/* ---------- per-character typewriter ---------- */

export const Typed: React.FC<{
  text: string;
  x: number;
  y: number;
  size: number;
  progress: number;
  color?: string;
  font?: string;
  weight?: number;
  spacing?: number;
}> = ({text, x, y, size, progress, color = '#2A2622', font, weight = 400, spacing = 0}) => {
  const chars = Array.from(text);
  const shown = Math.round(chars.length * Math.min(1, progress));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: 'translateY(-50%)',
        display: 'flex',
        fontFamily: font ?? '"LXGW Marker Gothic", "Microsoft YaHei", sans-serif',
        fontSize: size,
        fontWeight: weight,
        color,
        whiteSpace: 'pre',
        letterSpacing: spacing,
      }}
    >
      {chars.slice(0, shown).map((c, i) => (
        <span key={i} style={{display: 'inline-block', whiteSpace: 'pre'}}>
          {c}
        </span>
      ))}
    </div>
  );
};
