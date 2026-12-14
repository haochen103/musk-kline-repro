import React from 'react';
import {interpolate, Easing} from 'remotion';
import {C, FONT} from './theme';
import {InkBox, Hand, Typed} from './ink';
import {STORY, T} from './story';

const FPS = STORY.fps;

export const Terminal: React.FC<{frame: number}> = ({frame}) => {
  if (frame > 1.32 * FPS) return null;

  const enter = interpolate(frame, [0, 0.32 * FPS], [0, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.4)),
  });
  const shrink = interpolate(frame, [T.terminalShrink * FPS, 1.22 * FPS], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const fade = 1 - interpolate(frame, [1.16 * FPS, 1.3 * FPS], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const baseX = 350;
  const baseY = 248;
  const x = baseX + (18 - baseX) * shrink;
  const y = baseY + (58 - baseY) * shrink;
  const scale = 1 - 0.58 * shrink;
  const w = 580;
  const h = 214;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `scale(${enter * scale})`,
        transformOrigin: '0 0',
        opacity: fade * enter,
      }}
    >
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <InkBox x={0} y={0} w={w} h={h} r={13} fill={C.card} seed={901} sw={2.4} />
        <InkBox x={0} y={0} w={w} h={36} r={13} fill="#F1ECDC" seed={902} sw={2.2} />
      </svg>
      {/* 三个红黄绿点 */}
      {[C.red, C.yellow, C.teal].map((c, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 16 + i * 20,
            top: 16,
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: c,
            border: `1.4px solid ${C.ink}`,
          }}
        />
      ))}
      <Hand x={w / 2} y={18} size={15} align="center" color={C.inkSoft}>
        {STORY.terminalTitle}
      </Hand>

      {/* 代码 */}
      {STORY.code.map((line, i) => {
        const p = interpolate(
          frame,
          [T.code[i] * FPS, (T.code[i] + 0.32) * FPS],
          [0, 1],
          {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.linear},
        );
        if (p <= 0) return null;
        return (
          <React.Fragment key={i}>
            <Hand x={22} y={62 + i * 42} size={17} color={C.inkFaint} font={FONT.hand}>
              {i + 1}
            </Hand>
            <Typed
              text={line}
              x={48}
              y={62 + i * 42}
              size={19}
              progress={p}
              color={i === 0 ? C.navy : i === 1 ? C.teal : C.redDeep}
              font={FONT.ui}
            />
          </React.Fragment>
        );
      })}
      {/* 光标 */}
      {frame % 34 < 20 && (
        <div
          style={{
            position: 'absolute',
            left: 48,
            top: 62 + STORY.code.length * 42 - 12,
            width: 12,
            height: 21,
            background: C.red,
            opacity: 0.85,
          }}
        />
      )}
    </div>
  );
};
