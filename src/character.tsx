import React from 'react';
import {C} from './theme';
import {Ink, roundRectPts, Pt} from './ink';

export type Mood = 'idle' | 'drag' | 'dizzy' | 'jump' | 'sit' | 'push';

/** 小红方块「小克」——全片的主角，纯 SVG 画 */
export const Buddy: React.FC<{
  x: number;
  y: number;
  scale?: number;
  mood?: Mood;
  frame?: number;
  opacity?: number;
  facing?: 1 | -1;
}> = ({x, y, scale = 1, mood = 'idle', frame = 0, opacity = 1, facing = 1}) => {
  const bob = mood === 'jump' ? -Math.abs(Math.sin(frame / 4)) * 12 : mood === 'idle' ? Math.sin(frame / 13) * 1.4 : 0;
  const blink = mood !== 'dizzy' && frame % 122 > 116;

  const armL: Pt[] =
    mood === 'jump'
      ? [[-6, 6], [-15, -8]]
      : mood === 'drag' || mood === 'push'
        ? [[-6, 6], [-14, -14]]
        : mood === 'dizzy'
          ? [[-6, 6], [-16, 14]]
          : [[-6, 6], [-11, 13]];
  const armR: Pt[] =
    mood === 'jump'
      ? [[34, 6], [43, -8]]
      : mood === 'drag' || mood === 'push'
        ? [[34, 6], [42, -14]]
        : mood === 'dizzy'
          ? [[34, 6], [44, 14]]
          : [[34, 6], [39, 13]];

  return (
    <svg
      width={52 * scale}
      height={62 * scale}
      viewBox="-16 -20 84 82"
      style={{
        position: 'absolute',
        left: x - 26 * scale,
        top: y - 40 * scale + bob,
        opacity,
        transform: `scaleX(${facing})`,
        transformOrigin: '50% 50%',
        overflow: 'visible',
      }}
    >
      {/* 影子 */}
      <ellipse cx="14" cy="58" rx={19 - Math.abs(bob) * 0.3} ry="3.2" fill="rgba(42,38,34,.14)" />

      {/* 腿 */}
      <Ink pts={[[4, 42], [3, 56]]} color={C.ink} w={2.8} seed={71} amp={0.5} passes={1} />
      <Ink pts={[[24, 42], [25, 56]]} color={C.ink} w={2.8} seed={72} amp={0.5} passes={1} />
      <path d="M -1 56 h 9 M 20 56 h 9" stroke={C.redDeep} strokeWidth="3.4" strokeLinecap="round" />

      {/* 手臂 */}
      <Ink pts={armL} color={C.ink} w={3} seed={73} amp={0.5} passes={1} />
      <Ink pts={armR} color={C.ink} w={3} seed={74} amp={0.5} passes={1} />
      <circle cx={armL[1][0]} cy={armL[1][1]} r="3.2" fill={C.red} stroke={C.ink} strokeWidth="1.3" />
      <circle cx={armR[1][0]} cy={armR[1][1]} r="3.2" fill={C.red} stroke={C.ink} strokeWidth="1.3" />

      {/* 身体 */}
      <path
        d={`M 2 4 Q 14 -2 26 4 Q 34 10 34 24 Q 34 44 14 44 Q -6 44 -6 24 Q -6 10 2 4 Z`}
        fill={C.red}
      />
      <Ink pts={roundRectPts(-6, 4, 40, 40, 11)} color={C.ink} w={2.6} seed={75} amp={1} passes={2} />

      {/* 头顶小天线（两颗旋钮，像参考里的红色齿轮） */}
      <circle cx="6" cy="1" r="3.6" fill={C.redDeep} stroke={C.ink} strokeWidth="1.4" />
      <circle cx="22" cy="1" r="3.6" fill={C.redDeep} stroke={C.ink} strokeWidth="1.4" />
      <circle cx="6" cy="1" r="1" fill={C.yellow} />
      <circle cx="22" cy="1" r="1" fill={C.yellow} />

      {/* 脸 */}
      {mood === 'dizzy' ? (
        <>
          <path d="M 4 16 l 7 7 M 11 16 l -7 7" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 17 16 l 7 7 M 24 16 l -7 7" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />
        </>
      ) : blink ? (
        <>
          <path d="M 4 19 h 7 M 17 19 h 7" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="8" cy="19" rx="4.1" ry="5" fill={C.white} />
          <ellipse cx="21" cy="19" rx="4.1" ry="5" fill={C.white} />
          <circle cx={mood === 'push' ? 10 : 8.7} cy="19.5" r="2" fill={C.ink} />
          <circle cx={mood === 'push' ? 23 : 21.7} cy="19.5" r="2" fill={C.ink} />
        </>
      )}
      {mood === 'dizzy' ? (
        <path d="M 10 34 q 4 -4 8 0" fill="none" stroke={C.ink} strokeWidth="1.8" strokeLinecap="round" />
      ) : (
        <path
          d={mood === 'jump' ? 'M 9 31 q 5 7 10 0' : 'M 10 32 q 4 3 8 0'}
          fill="none"
          stroke={C.ink}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}
      <ellipse cx="0.5" cy="30" rx="3" ry="2" fill={C.pink} opacity=".6" />
      <ellipse cx="27.5" cy="30" rx="3" ry="2" fill={C.pink} opacity=".6" />
    </svg>
  );
};

/** 拖拽时手里拿的片段小卡片 */
export const DragClip: React.FC<{
  x: number;
  y: number;
  label: string;
  color?: string;
  rotate?: number;
  opacity?: number;
}> = ({x, y, label, color = C.tealLite, rotate = -6, opacity = 1}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%,-50%) rotate(${rotate}deg)`,
      width: 92,
      height: 44,
      background: color,
      border: `2px solid ${C.ink}`,
      borderRadius: 7,
      boxShadow: '3px 4px 0 rgba(42,38,34,.18)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '"LXGW Marker Gothic", sans-serif',
      fontSize: 13,
      color: C.ink,
      opacity,
    }}
  >
    {label}
  </div>
);
