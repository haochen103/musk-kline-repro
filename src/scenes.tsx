import React from 'react';
import {C} from './theme';
import {rng} from './ink';

export type SceneKind = 'night' | 'ramen' | 'shiba' | 'neon' | 'empty';

/**
 * 四个素材缩略图 / 预览画面。
 * 用固定 viewBox + slice，宽扁缩略图和竖屏预览都能复用同一套画。
 */
export const Scene: React.FC<{
  kind: SceneKind;
  w: number;
  h: number;
  progress?: number;
  seed?: number;
  sat?: number; // 饱和度加成 0..1
  portrait?: boolean; // 竖屏预览：用更窄的 viewBox，画面铺满不裁切
}> = ({kind, w, h, progress = 1, seed = 1, sat = 0, portrait = false}) => {
  const R = rng(seed * 31 + 7);
  const filter = sat > 0 ? `saturate(${1 + sat * 2.4}) contrast(${1 + sat * 0.06})` : undefined;

  if (kind === 'empty') {
    return (
      <div
        style={{
          width: w,
          height: h,
          background: '#16151C',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: Math.min(w, h) * 0.26,
            height: Math.min(w, h) * 0.26,
            border: '1.6px solid rgba(255,255,255,.22)',
            borderRadius: 3,
          }}
        />
      </div>
    );
  }

  return (
    <svg
      width={w}
      height={h}
      viewBox={portrait ? '22 0 76 150' : '0 0 120 150'}
      preserveAspectRatio="xMidYMid slice"
      style={{display: 'block', filter}}
    >
      <defs>
        <linearGradient id="skyN" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B2145" />
          <stop offset="70%" stopColor="#2B2A5C" />
          <stop offset="100%" stopColor="#49305A" />
        </linearGradient>
        <linearGradient id="skyNe" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7A3FB5" />
          <stop offset="55%" stopColor="#C0479B" />
          <stop offset="100%" stopColor="#3B3FD0" />
        </linearGradient>
        <linearGradient id="bgS" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A9E7D4" />
          <stop offset="100%" stopColor="#5FC3AC" />
        </linearGradient>
        <linearGradient id="bgR" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FCEBCB" />
          <stop offset="100%" stopColor="#F2D29B" />
        </linearGradient>
      </defs>

      {/* ============ 夜色.mp4 ============ */}
      {kind === 'night' && (
        <g opacity={progress}>
          <rect width="120" height="150" fill="url(#skyN)" />
          {Array.from({length: 18}).map((_, i) => (
            <circle
              key={i}
              cx={R() * 120}
              cy={R() * 78}
              r={0.6 + R() * 0.7}
              fill="#FFF6C8"
              opacity={0.45 + R() * 0.55}
            />
          ))}
          <circle cx="94" cy="24" r="11" fill="#FFF1B8" />
          <circle cx="99" cy="20.5" r="9.4" fill="#262852" />
          {[
            [0, 88, 17],
            [18, 74, 14],
            [33, 96, 21],
            [55, 82, 13],
            [69, 94, 24],
            [94, 78, 13],
            [108, 90, 16],
          ].map(([bx, by, bw], i) => (
            <g key={i}>
              <rect x={bx} y={by} width={bw} height={112 - by} fill="#11132B" />
              {Array.from({length: 9}).map((_, k) => {
                const wx = bx + 2 + (k % 2) * (bw / 2);
                const wy = by + 4 + Math.floor(k / 2) * 7;
                if (wy > 108) return null;
                return <rect key={k} x={wx} y={wy} width="2.4" height="2.8" fill="#FFD866" opacity={0.9} />;
              })}
            </g>
          ))}
          <rect x="0" y="112" width="120" height="38" fill="#0D1024" />
          {/* 小克站在楼顶 */}
          <g transform="translate(52,99)">
            <rect x="0" y="0" width="15" height="13" rx="4" fill={C.red} stroke={C.ink} strokeWidth="1" />
            <circle cx="5" cy="5" r="1.6" fill={C.white} />
            <circle cx="10" cy="5" r="1.6" fill={C.white} />
            <circle cx="5" cy="5" r="0.8" fill={C.ink} />
            <circle cx="10" cy="5" r="0.8" fill={C.ink} />
          </g>
        </g>
      )}

      {/* ============ 拉面.mp4 ============ */}
      {kind === 'ramen' && (
        <g opacity={progress}>
          <rect width="120" height="150" fill="url(#bgR)" />
          <line x1="0" y1="118" x2="120" y2="118" stroke={C.ink} strokeWidth="1" opacity=".3" />
          {/* 蒸汽 */}
          {[44, 60, 76].map((sx, i) => (
            <path
              key={i}
              d={`M ${sx} 62 q -4 -8 1 -14 q 5 -7 0 -13`}
              fill="none"
              stroke={C.white}
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity=".7"
            />
          ))}
          {/* 碗 */}
          <ellipse cx="60" cy="126" rx="41" ry="6" fill="#D9A866" />
          <path d="M 19 82 Q 60 140 101 82 Z" fill="#FFFCF2" stroke={C.red} strokeWidth="2.6" />
          <ellipse cx="60" cy="82" rx="41" ry="9" fill="#E8583C" />
          <ellipse cx="60" cy="82" rx="37" ry="7" fill="#F7C65A" />
          {/* 面 + 蛋 + 海苔 */}
          <path
            d="M 34 82 q 8 -9 17 -2 t 17 -2 t 17 1"
            fill="none"
            stroke="#FFF3D4"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <ellipse cx="46" cy="80" rx="7" ry="5" fill="#FFF6DA" stroke="#E7C98C" strokeWidth="1" />
          <circle cx="46" cy="80" r="2.8" fill="#F5A93B" />
          <rect x="70" y="72" width="13" height="11" rx="1" fill="#2F4A3C" transform="rotate(-12 76 77)" />
          {/* 筷子 */}
          <line x1="82" y1="52" x2="96" y2="80" stroke="#8B5A33" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="88" y1="50" x2="100" y2="78" stroke="#8B5A33" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {/* ============ 笑天.mp4 (柴犬) ============ */}
      {kind === 'shiba' && (
        <g opacity={progress}>
          <rect width="120" height="150" fill="url(#bgS)" />
          {[20, 46, 96].map((x, i) => (
            <circle key={i} cx={x} cy={30 + i * 12} r="7" fill="#FFFFFF" opacity=".28" />
          ))}
          {/* 身体 */}
          <ellipse cx="60" cy="128" rx="34" ry="26" fill="#F0A44E" stroke={C.ink} strokeWidth="1.6" />
          <ellipse cx="60" cy="132" rx="20" ry="17" fill="#FFF0DA" />
          {/* 耳朵 */}
          <path d="M 32 60 L 29 30 L 51 48 Z" fill="#E78E3C" stroke={C.ink} strokeWidth="1.6" />
          <path d="M 88 60 L 91 30 L 69 48 Z" fill="#E78E3C" stroke={C.ink} strokeWidth="1.6" />
          {/* 头 */}
          <ellipse cx="60" cy="70" rx="37" ry="33" fill="#F2A750" stroke={C.ink} strokeWidth="1.8" />
          <ellipse cx="60" cy="84" rx="25" ry="19" fill="#FFF1DC" />
          {/* 眼 */}
          <ellipse cx="46" cy="68" rx="4" ry="5" fill={C.ink} />
          <ellipse cx="74" cy="68" rx="4" ry="5" fill={C.ink} />
          <circle cx="47.4" cy="66.5" r="1.4" fill={C.white} />
          <circle cx="75.4" cy="66.5" r="1.4" fill={C.white} />
          {/* 鼻 + 嘴 */}
          <ellipse cx="60" cy="80" rx="5" ry="3.6" fill={C.ink} />
          <path d="M 60 84 q -6 8 -12 2 M 60 84 q 6 8 12 2" fill="none" stroke={C.ink} strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="34" cy="80" rx="5" ry="3" fill={C.pink} opacity=".55" />
          <ellipse cx="86" cy="80" rx="5" ry="3" fill={C.pink} opacity=".55" />
          {/* 蝴蝶结 */}
          <path d="M 48 44 l -10 -6 v 12 Z" fill={C.red} />
          <path d="M 72 44 l 10 -6 v 12 Z" fill={C.red} />
          <circle cx="60" cy="44" r="3.4" fill={C.redDeep} />
        </g>
      )}

      {/* ============ 小克跑进.mp4 (霓虹) ============ */}
      {kind === 'neon' && (
        <g opacity={progress}>
          <rect width="120" height="150" fill="url(#skyNe)" />
          {/* 网格地面 */}
          {Array.from({length: 7}).map((_, i) => (
            <line key={i} x1="0" y1={104 + i * i * 1.1} x2="120" y2={104 + i * i * 1.1} stroke="#FF9AD5" strokeWidth=".8" opacity=".5" />
          ))}
          {Array.from({length: 9}).map((_, i) => (
            <line key={i} x1={60 + (i - 4) * 5} y1="104" x2={60 + (i - 4) * 34} y2="150" stroke="#FF9AD5" strokeWidth=".8" opacity=".45" />
          ))}
          {/* 霓虹字 */}
          <rect x="28" y="20" width="64" height="19" rx="8" fill="#F7E7FF" opacity=".9" />
          <text x="60" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="#C13B9B" fontFamily="sans-serif">
            前方高能
          </text>
          {/* 爱心粒子 */}
          {[
            [20, 54, 6],
            [99, 62, 5],
            [30, 88, 4],
            [92, 96, 4.5],
          ].map(([x, y, r], i) => (
            <path
              key={i}
              d={`M ${x} ${y + r} c -${r * 1.3} -${r} -${r} -${r * 2} 0 -${r * 0.8} c ${r} -${r * 1.2} ${r * 1.3} -${r * 0.2} 0 ${r * 0.8} Z`}
              fill={i % 2 ? '#FFE3F3' : '#FFF3A8'}
            />
          ))}
          {/* 跳舞的小克 */}
          <g transform="translate(47,72)">
            <line x1="7" y1="26" x2="2" y2="36" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
            <line x1="21" y1="26" x2="26" y2="36" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
            <line x1="6" y1="10" x2="-3" y2="2" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
            <line x1="22" y1="10" x2="31" y2="2" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
            <rect x="3" y="10" width="22" height="18" rx="6" fill={C.red} stroke={C.ink} strokeWidth="1.6" />
            <circle cx="10" cy="17" r="2.4" fill={C.white} />
            <circle cx="18" cy="17" r="2.4" fill={C.white} />
            <circle cx="10" cy="17" r="1.1" fill={C.ink} />
            <circle cx="18" cy="17" r="1.1" fill={C.ink} />
          </g>
        </g>
      )}
    </svg>
  );
};
