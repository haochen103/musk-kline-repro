import React from 'react';
import {interpolate, Easing} from 'remotion';
import {C, FONT} from './theme';
import {Ink, InkBox, Hand, rng} from './ink';

const FPS = 30;
const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a * FPS, b * FPS], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.2, 0.7, 0.3, 1),
  });

/** 手绘气泡 */
const Bubble: React.FC<{x: number; y: number; text: string; p: number; rotate?: number; color?: string; size?: number}> = ({
  x,
  y,
  text,
  p,
  rotate = -4,
  color = C.white,
  size = 22,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${0.7 + p * 0.3})`,
      opacity: p,
    }}
  >
    <svg width={text.length * size * 0.95 + 34} height={size * 2.3} style={{position: 'absolute', left: 0, top: 0}}>
      <InkBox x={2} y={2} w={text.length * size * 0.95 + 30} h={size * 1.9} r={size * 0.7} fill={color} seed={401} sw={2.4} />
      <path
        d={`M ${26} ${size * 1.85} l -4 16 l 22 -14 Z`}
        fill={color}
        stroke={C.ink}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
    <Hand x={(text.length * size * 0.95 + 32) / 2} y={size * 0.98} size={size} align="center" color={C.ink}>
      {text}
    </Hand>
  </div>
);

/* -------------------- 开场：开工 -------------------- */
export const GoBubble: React.FC<{frame: number}> = ({frame}) => {
  const p = ease(frame, 2.12, 2.4) * (1 - ease(frame, 3.0, 3.3));
  if (p <= 0) return null;
  return <Bubble x={330} y={352} text="开工！" p={p} rotate={-8} size={23} color={C.yellowLite} />;
};

/* -------------------- 撤销 -------------------- */
export const Undo: React.FC<{frame: number}> = ({frame}) => {
  const p = ease(frame, 12.3, 12.55) * (1 - ease(frame, 13.0, 13.25));
  if (p <= 0) return null;
  const slide = interpolate(frame, [12.3 * FPS, 12.7 * FPS], [40, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div style={{position: 'absolute', left: 196 + slide, top: 556, opacity: p, transform: 'rotate(-5deg)'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 104,
          height: 40,
          borderRadius: 8,
          border: `2.4px solid ${C.ink}`,
          background: '#E8E4DC',
          boxShadow: '3px 3px 0 rgba(42,38,34,.16)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT.hand,
          fontSize: 17,
          color: C.ink,
        }}
      >
        Ctrl+Z
      </div>
      <Hand x={140} y={20} size={26} color={C.redDeep} opacity={p}>
        撤销！
      </Hand>
    </div>
  );
};

/* -------------------- 饱和度拉满 -------------------- */
export const SatSticker: React.FC<{frame: number}> = ({frame}) => {
  const p = ease(frame, 15.9, 16.2) * (1 - ease(frame, 18.1, 18.4));
  if (p <= 0) return null;
  const pop = interpolate(frame, [15.9 * FPS, 16.3 * FPS], [1.5, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.7)),
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: 62,
        top: 118,
        transform: `rotate(-6deg) scale(${pop})`,
        opacity: p,
        whiteSpace: 'nowrap',
      }}
    >
      <div
        style={{
          fontFamily: FONT.heavy,
          fontSize: 62,
          fontWeight: 900,
          color: C.pink,
          WebkitTextStroke: `9px ${C.ink}`,
          paintOrder: 'stroke fill',
          letterSpacing: 1,
          textShadow: '7px 8px 0 rgba(42,38,34,.15)',
        }}
      >
        饱和度：拉满
      </div>
      <div
        style={{
          position: 'absolute',
          left: 178,
          top: 70,
          fontFamily: FONT.ui,
          fontSize: 24,
          color: C.red,
          transform: 'rotate(9deg)',
        }}
      >
        爆表!!
      </div>
    </div>
  );
};

/* -------------------- 卡点标记 -------------------- */
export const BeatBadge: React.FC<{frame: number}> = ({frame}) => {
  const p = ease(frame, 21.9, 22.2) * (1 - ease(frame, 24.7, 25.0));
  if (p <= 0) return null;
  const bump = 1 + Math.sin(frame / 3.4) * 0.06;
  return (
    <div
      style={{
        position: 'absolute',
        left: 1180,
        top: 588,
        opacity: p,
        transform: `rotate(-3deg) scale(${bump})`,
      }}
    >
      <svg width="88" height="34" style={{position: 'absolute'}}>
        <InkBox x={2} y={2} w={84} h={28} r={7} fill={C.yellowLite} seed={421} sw={2.2} />
      </svg>
      <Hand x={44} y={17} size={17} align="center" color={C.ink}>
        ▽ 卡点
      </Hand>
    </div>
  );
};

/* -------------------- 完成：叮 + 彩带 + 拿捏了 -------------------- */
const CONFETTI_COLORS = [C.pink, C.yellow, C.teal, C.purple, C.red, C.yellowLite];

export const Finale: React.FC<{frame: number}> = ({frame}) => {
  const p = ease(frame, 26.2, 26.5);
  if (p <= 0) return null;
  const r = rng(7788);
  const bits = React.useMemo(
    () =>
      Array.from({length: 62}).map(() => ({
        x: r() * 1280,
        y: 120 + r() * 520,
        s: 5 + r() * 10,
        rot: r() * 360,
        c: CONFETTI_COLORS[Math.floor(r() * CONFETTI_COLORS.length)],
        delay: r() * 0.7,
        kind: r() > 0.5,
      })),
    [],
  );

  return (
    <>
      {/* 彩带 */}
      {bits.map((b, i) => {
        const t = Math.max(0, (frame - 26.2 * FPS - b.delay * FPS) / (1.5 * FPS));
        if (t <= 0) return null;
        const fall = Math.min(1, t) * (150 + b.s * 7);
        const op = t > 0.85 ? 1 - (t - 0.85) / 0.15 : 1;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: b.x,
              top: b.y + fall,
              width: b.s,
              height: b.s * (b.kind ? 1 : 1.8),
              background: b.c,
              border: `1px solid ${C.ink}`,
              borderRadius: b.kind ? '50%' : 1,
              transform: `rotate(${b.rot + t * 260}deg)`,
              opacity: Math.max(0, op) * p,
            }}
          />
        );
      })}
      {/* 叮！ */}
      <div
        style={{
          position: 'absolute',
          left: 1092,
          top: 128,
          transform: `rotate(8deg) scale(${0.7 + p * 0.3})`,
          opacity: p,
          fontFamily: FONT.heavy,
          fontSize: 40,
          fontWeight: 900,
          color: C.yellow,
          WebkitTextStroke: `5px ${C.ink}`,
          paintOrder: 'stroke fill',
        }}
      >
        叮！
      </div>
      {/* 拿捏了 */}
      <div
        style={{
          position: 'absolute',
          left: 552,
          top: 610,
          transform: `rotate(-5deg) scale(${0.6 + p * 0.4})`,
          opacity: p,
          fontFamily: FONT.heavy,
          fontSize: 34,
          fontWeight: 800,
          color: C.red,
          WebkitTextStroke: `4px ${C.ink}`,
          paintOrder: 'stroke fill',
        }}
      >
        拿捏了！
      </div>
    </>
  );
};

/* -------------------- 结尾便签 -------------------- */
export const EndCard: React.FC<{frame: number; title: string; sub: string; by: string}> = ({frame, title, sub, by}) => {
  const p = ease(frame, 27.4, 27.9);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(250,247,239,.55)',
        opacity: p,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 470,
          height: 300,
          transform: `rotate(-2.5deg) scale(${0.86 + p * 0.14})`,
          background: '#FFFDF4',
          boxShadow: '7px 10px 0 rgba(42,38,34,.11), 0 0 0 2px rgba(42,38,34,.06)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
        }}
      >
        <div style={{position: 'absolute', top: -13, left: 168, width: 134, height: 26, background: 'rgba(245,195,59,.55)', transform: 'rotate(-1deg)'}} />
        <div style={{fontFamily: FONT.ui, fontSize: 54, color: C.ink, letterSpacing: 2}}>{title}</div>
        <div
          style={{
            fontFamily: FONT.heavy,
            fontSize: 66,
            fontWeight: 900,
            color: C.ink,
            letterSpacing: 1,
          }}
        >
          {sub}
        </div>
        <div style={{fontFamily: FONT.ui, fontSize: 17, color: C.inkSoft, marginTop: 8}}>{by}</div>
      </div>
    </div>
  );
};
