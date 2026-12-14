import React from 'react';
import {interpolate, Easing} from 'remotion';
import {C, FONT, W, H} from './theme';
import {Ink, InkBox, Hand, Pt, rng, roundRectPts} from './ink';
import {Scene, SceneKind} from './scenes';
import {STORY, T} from './story';

const FPS = STORY.fps;
const sp = (f: number, a: number, b: number) =>
  interpolate(f, [a * FPS, b * FPS], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 0.61, 0.36, 1),
  });
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/* ---------- layout ---------- */
const HEAD = {x: 8, y: 4, w: W - 16, h: 40};
const MEDIA = {x: 14, y: 54, w: 278, h: 318};
const PHONE = {x: 620, y: 52, w: 140, h: 320};
const ADJ = {x: 1000, y: 54, w: 266, h: 318};
const TAB = {x: 22, y: 62, w: 74, h: 30};
const TL = {x: 70, y: 392, w: 1194};
const SEC = 66.3; // 1 秒 = 66.3px
const X = (s: number) => TL.x + s * SEC;

type EditorProps = {
  frame: number;
  sketch: number;
  tab: '素材' | '转场' | '文字';
  tabProgress: number;
  playTime: number;
  activeScene: SceneKind;
  sceneSat: number;
  clipDrops: boolean[];
  captionShown: boolean;
  transDrop: boolean;
  undoFlash: boolean;
  satValue: number;
  zoomValue: number;
  beatMarks: number;
  exporting: boolean;
  done: boolean;
};

/* ============================================================
   SVG 线稿层
   ============================================================ */
const InkLayer: React.FC<EditorProps> = (p) => {
  const f = p.frame;
  const a = (x: number, y: number) => clamp01(p.sketch - x) / Math.max(0.001, y - x);

  const hsk = sp(f, 1.12, 1.36);
  const msk = sp(f, 1.32, 1.62);
  const psk = sp(f, 1.55, 1.84);
  const dsk = sp(f, 1.74, 1.98);
  const tsk = sp(f, 1.92, 2.12);

  const wave = React.useMemo(() => {
    const r = rng(991);
    return Array.from({length: 178}).map(() => r());
  }, []);

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      style={{position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none'}}
    >
      {/* ---------- 主窗口 ---------- */}
      <InkBox
        x={HEAD.x}
        y={HEAD.y}
        w={HEAD.w}
        h={HEAD.h}
        r={14}
        fill={C.card}
        progress={hsk}
        seed={1}
        sw={2.6}
      />
      <Ink
        pts={[
          [HEAD.x, 38],
          [HEAD.x + HEAD.w, 38],
        ]}
        progress={hsk}
        seed={3}
        color={C.inkFaint}
        w={1.2}
        passes={1}
        amp={0.4}
      />

      {/* ---------- 左侧素材面板 ---------- */}
      <InkBox
        x={MEDIA.x}
        y={MEDIA.y}
        w={MEDIA.w}
        h={MEDIA.h}
        r={11}
        fill={C.card}
        progress={msk}
        seed={5}
      />
      {(['素材', '转场', '文字'] as const).map((t, i) => (
        <InkBox
          key={t}
          x={TAB.x + i * 84}
          y={TAB.y}
          w={TAB.w}
          h={TAB.h}
          r={7}
          fill={p.tab === t ? C.yellowLite : i === 1 ? '#EFEAE0' : C.cardAlt}
          progress={clamp01(msk * 1.2 - i * 0.08)}
          seed={11 + i}
          sw={2}
          shadow={false}
        />
      ))}

      {p.tab === '素材' &&
        Array.from({length: 6}).map((_, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const x = 24 + col * 130;
          const y = 106 + row * 92;
          const pr = clamp01(msk * 1.3 - i * 0.07);
          if (i < 4) {
            return (
              <g key={i}>
                <InkBox x={x} y={y} w={118} h={66} r={8} fill={C.white} progress={pr} seed={31 + i} sw={2} />
              </g>
            );
          }
          return (
            <g key={i}>
              <InkBox
                x={x}
                y={y}
                w={118}
                h={66}
                r={8}
                progress={pr}
                seed={31 + i}
                sw={1.6}
                dash="6 6"
                color={C.inkFaint}
                shadow={false}
              />
            </g>
          );
        })}

      {p.tab === '转场' &&
        Array.from({length: 6}).map((_, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          return (
            <InkBox
              key={i}
              x={24 + col * 130}
              y={106 + row * 92}
              w={118}
              h={66}
              r={8}
              fill={i === 0 && p.transDrop ? C.yellowLite : C.white}
              progress={p.tabProgress}
              seed={41 + i}
              sw={2}
            />
          );
        })}

      {p.tab === '文字' &&
        ['前方高能', '好耶~', '霓虹 NEON'].map((_, i) => (
          <InkBox
            key={i}
            x={24}
            y={106 + i * 92}
            w={248}
            h={66}
            r={8}
            fill={i === 0 ? C.yellowLite : i === 1 ? C.pinkLite : C.navy}
            progress={p.tabProgress}
            seed={51 + i}
            sw={2}
          />
        ))}

      {/* ---------- 手机预览 ---------- */}
      <InkBox
        x={PHONE.x}
        y={PHONE.y}
        w={PHONE.w}
        h={PHONE.h}
        r={26}
        fill={C.ink}
        progress={psk}
        seed={61}
        sw={2.8}
      />
      <InkBox
        x={PHONE.x + 6}
        y={PHONE.y + 6}
        w={PHONE.w - 12}
        h={PHONE.h - 12}
        r={21}
        fill="#11131C"
        progress={psk}
        seed={62}
        sw={0}
        shadow={false}
      />
      {/* 刘海 */}
      <InkBox
        x={PHONE.x + 46}
        y={PHONE.y + 10}
        w={48}
        h={11}
        r={6}
        fill="#0A0B12"
        progress={psk}
        seed={63}
        sw={0}
        shadow={false}
      />

      {/* ---------- 右侧调整面板 ---------- */}
      <InkBox x={ADJ.x} y={ADJ.y} w={ADJ.w} h={ADJ.h} r={11} fill={C.card} progress={dsk} seed={71} />
      {STORY.sliders.map((s, i) => {
        const yy = 116 + i * 62;
        const val =
          s.label === '饱和度' ? p.satValue : s.label === '缩放冲击' ? p.zoomValue : s.label === '闪光' ? 0.3 : 1;
        const max = s.label === '速度' ? 2 : 1;
        const frac = clamp01(val / max);
        const x0 = 1016;
        const x1 = 1250;
        return (
          <g key={s.label}>
            <Ink
              pts={[
                [x0, yy],
                [x1, yy],
              ]}
              color={C.inkFaint}
              w={5}
              passes={1}
              amp={0.3}
              progress={dsk}
              seed={80 + i}
            />
            <Ink
              pts={[
                [x0, yy],
                [x0 + (x1 - x0) * frac, yy],
              ]}
              color={s.label === '饱和度' && p.satValue >= 0.999 ? C.red : C.teal}
              w={5.4}
              passes={1}
              amp={0.2}
              progress={dsk}
              seed={85 + i}
            />
            <circle
              cx={x0 + (x1 - x0) * frac}
              cy={yy}
              r={9}
              fill={C.white}
              stroke={s.label === '饱和度' && p.satValue >= 0.999 ? C.red : C.teal}
              strokeWidth={3}
              opacity={dsk}
            />
          </g>
        );
      })}

      {/* ---------- 左侧工具条 ---------- */}
      {['T', '▶', '♪'].map((_, i) => (
        <InkBox
          key={i}
          x={16}
          y={392 + i * 52}
          w={38}
          h={38}
          r={8}
          fill={i === 1 ? C.teal : C.card}
          progress={tsk}
          seed={91 + i}
          sw={2}
        />
      ))}

      {/* ---------- 时间轴 ---------- */}
      <Ink
        pts={[
          [TL.x, 420],
          [TL.x + TL.w, 420],
        ]}
        color={C.inkSoft}
        w={2}
        passes={1}
        amp={0.5}
        progress={tsk}
        seed={101}
      />
      {/* 刻度 */}
      {Array.from({length: 19}).map((_, i) => (
        <Ink
          key={i}
          pts={[
            [X(i), 412],
            [X(i), i % 2 === 0 ? 420 : 416],
          ]}
          color={C.inkSoft}
          w={1.4}
          passes={1}
          amp={0.2}
          progress={tsk}
          seed={110 + i}
        />
      ))}
      {/* 轨道底线 */}
      {[458, 528, 584].map((y, i) => (
        <Ink
          key={i}
          pts={[
            [TL.x, y],
            [TL.x + TL.w, y],
          ]}
          color={C.inkFaint}
          w={1.2}
          passes={1}
          amp={0.3}
          progress={tsk}
          seed={130 + i}
        />
      ))}

      {/* 字幕轨 */}
      {p.captionShown && (
        <InkBox
          x={X(6.9)}
          y={432}
          w={SEC * 2.6}
          h={24}
          r={5}
          fill={C.yellowLite}
          progress={clamp01((f - 10.5 * FPS) / 22)}
          seed={141}
          sw={2}
        />
      )}

      {/* 视频轨：按 drop 逐段出现 */}
      {STORY.clips.map((c, i) => {
        if (!p.clipDrops[i]) return null;
        const pr = clamp01((f - c.drop * FPS) / 16);
        const colors: Record<SceneKind, string> = {
          night: '#D9D2F2',
          ramen: C.yellowLite,
          shiba: '#BFE6D6',
          neon: '#E7B4D9',
          empty: C.cardAlt,
        };
        // 片段首尾相接（参考片里是连续铺满的一条轨）
        let start = 0.1;
        for (let k = 0; k < i; k++) start += STORY.clips[k].duration - 0.35;
        return (
          <InkBox
            key={c.name}
            x={X(start)}
            y={462}
            w={SEC * c.duration}
            h={62}
            r={6}
            fill={colors[c.kind]}
            progress={pr}
            seed={151 + i}
            sw={2}
          />
        );
      })}

      {/* 音频轨波形 */}
      <Ink
        pts={[
          [TL.x, 534],
          [TL.x + TL.w, 534],
        ]}
        color={C.purple}
        w={1.4}
        passes={1}
        amp={0.2}
        progress={clamp01((f - 5.7 * FPS) / 20)}
        seed={161}
      />
      {wave.map((v, i) => {
        const pr = clamp01((f - 5.7 * FPS - i * 0.12) / 8);
        if (pr <= 0) return null;
        const x = TL.x + i * 6.7;
        const hgt = 4 + v * 26;
        return (
          <Ink
            key={i}
            pts={[
              [x, 560 - hgt],
              [x, 560 + hgt],
            ]}
            color={C.purple}
            w={2.6}
            passes={1}
            amp={0.2}
            progress={pr}
            seed={200 + i}
          />
        );
      })}

      {/* 卡点三角 */}
      {Array.from({length: 22}).map((_, i) => {
        const appear = STORY.beatMarksFrom + (i / 22) * (STORY.beatMarksTo - STORY.beatMarksFrom);
        const pr = clamp01((f - appear * FPS) / 5) * p.beatMarks;
        if (pr <= 0) return null;
        const x = X(i * 0.84);
        return (
          <g key={i} opacity={pr}>
            <path
              d={`M ${x - 6} 420 L ${x + 6} 420 L ${x} 431 Z`}
              fill={C.yellow}
              stroke={C.ink}
              strokeWidth="1.4"
            />
          </g>
        );
      })}

      {/* 播放头 */}
      <Ink
        pts={[
          [X(p.playTime), 404],
          [X(p.playTime), 586],
        ]}
        color={C.red}
        w={2.6}
        passes={1}
        amp={0.2}
        progress={tsk}
        seed={301}
      />
      <path
        d={`M ${X(p.playTime) - 9} 396 h 18 l -5 11 h -8 Z`}
        fill={C.red}
        stroke={C.ink}
        strokeWidth="1.6"
        opacity={tsk}
      />

      {/* 底部缩放条 */}
      <Ink
        pts={[
          [72, 632],
          [356, 632],
        ]}
        color={C.inkFaint}
        w={4}
        passes={1}
        amp={0.3}
        progress={tsk}
        seed={321}
      />
      <circle cx={72 + 284 * 0.42} cy={632} r={7} fill={C.white} stroke={C.teal} strokeWidth={3} opacity={tsk} />
    </svg>
  );
};

/* ============================================================
   HTML 文字 / 缩略图层
   ============================================================ */
const TextLayer: React.FC<EditorProps> = (p) => {
  const f = p.frame;
  const hsk = sp(f, 1.12, 1.36);
  const msk = sp(f, 1.32, 1.62);
  const psk = sp(f, 1.55, 1.84);
  const dsk = sp(f, 1.74, 1.98);
  const tsk = sp(f, 1.92, 2.12);
  const tc = `00:00:${String(Math.floor(p.playTime)).padStart(2, '0')}:${String(Math.floor((p.playTime % 1) * 30)).padStart(2, '0')}`;

  const thumbs: SceneKind[] = ['night', 'ramen', 'shiba', 'neon'];
  const trans = ['↻', '▤', '●', '⤢', '→', '◐'];
  const transNames = ['旋转', '翻页', '闪黑', '缩放', '滑动', '溶解'];

  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* ---- header ---- */}
      <Hand x={20} y={24} size={13} color={C.inkSoft} opacity={hsk}>
        ● ● ●
      </Hand>
      <Hand x={86} y={24} size={17} color={C.ink} opacity={hsk}>
        {STORY.windowTitle}
      </Hand>
      <div
        style={{
          position: 'absolute',
          left: 574,
          top: 14,
          width: 132,
          height: 20,
          borderRadius: 5,
          background: C.navy,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: hsk,
        }}
      >
        <span style={{fontFamily: FONT.hand, fontSize: 13, color: C.white, letterSpacing: 1}}>{tc}</span>
      </div>
      <Hand x={732} y={24} size={12} color={C.teal} opacity={hsk}>
        ✓ 已自动保存
      </Hand>
      <Hand x={1092} y={24} size={12} color={C.inkSoft} opacity={hsk}>
        1080P
      </Hand>
      <div
        style={{
          position: 'absolute',
          left: 1156,
          top: 12,
          width: 100,
          height: 26,
          borderRadius: 7,
          background: p.exporting ? C.yellow : C.teal,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: hsk,
        }}
      >
        <span style={{fontFamily: FONT.ui, fontSize: 14, color: C.white}}>
          {p.exporting ? '导出中…' : p.done ? '✓ 完成' : '↗ 导出'}
        </span>
      </div>

      {/* ---- 面板标题 ---- */}
      <Hand x={1014} y={78} size={19} color={C.ink} opacity={dsk}>
        调整 <span style={{color: C.yellow, fontSize: 16}}>✦</span>
      </Hand>
      {STORY.sliders.map((s, i) => {
        const yy = 116 + i * 62;
        const val =
          s.label === '饱和度'
            ? p.satValue
            : s.label === '缩放冲击'
              ? p.zoomValue
              : s.label === '闪光'
                ? 0.3
                : 1;
        const text =
          s.label === '速度'
            ? `${val.toFixed(1)}x`
            : `${Math.round(val * 100)}%${s.label === '饱和度' && p.satValue >= 0.999 ? ' 爆表!!' : ''}`;
        return (
          <React.Fragment key={s.label}>
            <Hand x={1016} y={yy - 14} size={12} color={C.inkSoft} opacity={dsk}>
              {s.label}
            </Hand>
            <Hand
              x={1250}
              y={yy - 14}
              size={12}
              align="right"
              color={s.label === '饱和度' && p.satValue >= 0.999 ? C.red : C.inkSoft}
              opacity={dsk}
            >
              {text}
            </Hand>
          </React.Fragment>
        );
      })}

      {/* ---- tabs ---- */}
      {(['素材', '转场', '文字'] as const).map((t, i) => (
        <Hand key={t} x={TAB.x + 37 + i * 84} y={TAB.y + 15} size={15} align="center" color={C.ink} opacity={msk}>
          {t}
        </Hand>
      ))}

      {/* ---- 素材缩略图 ---- */}
      {p.tab === '素材' &&
        thumbs.map((k, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const x = 24 + col * 130;
          const y = 106 + row * 92;
          const pr = clamp01(msk * 1.3 - i * 0.07);
          return (
            <div key={k} style={{position: 'absolute', left: x, top: y, width: 118, height: 88, opacity: pr}}>
              <div style={{width: 118, height: 66, overflow: 'hidden', borderRadius: 8}}>
                <Scene kind={k} w={118} h={66} seed={i + 1} />
              </div>
              <Hand x={2} y={77} size={10.5} color={C.ink}>
                {STORY.clips[i].name}
              </Hand>
            </div>
          );
        })}
      {p.tab === '素材' &&
        [4, 5].map((i) => {
          const x = 24 + (i % 2) * 130;
          const y = 106 + Math.floor(i / 2) * 92;
          return (
            <Hand key={i} x={x + 59} y={y + 33} size={12} align="center" color={C.inkFaint} opacity={msk}>
              ＋ 导入素材
            </Hand>
          );
        })}

      {/* ---- 转场缩略图 ---- */}
      {p.tab === '转场' &&
        trans.map((glyph, i) => {
          const x = 24 + (i % 2) * 130;
          const y = 106 + Math.floor(i / 2) * 92;
          return (
            <React.Fragment key={glyph}>
              <Hand x={x + 59} y={y + 30} size={30} align="center" color={i === 0 ? C.redDeep : C.ink} opacity={p.tabProgress}>
                {glyph}
              </Hand>
              <Hand x={x + 59} y={y + 55} size={10} align="center" color={C.inkSoft} opacity={p.tabProgress}>
                {transNames[i]}
              </Hand>
            </React.Fragment>
          );
        })}

      {/* ---- 文字贴纸 ---- */}
      {p.tab === '文字' &&
        ['前方高能', '好耶~', '霓虹 NEON'].map((t, i) => (
          <Hand
            key={t}
            x={148}
            y={139 + i * 92}
            size={i === 2 ? 22 : 26}
            align="right"
            color={i === 2 ? C.white : i === 1 ? C.pink : C.redDeep}
            opacity={p.tabProgress}
            weight={i === 2 ? 700 : 400}
          >
            {t}
          </Hand>
        ))}

      {/* ---- 手机里的画面 ---- */}
      <div
        style={{
          position: 'absolute',
          left: PHONE.x + 7,
          top: PHONE.y + 7,
          width: PHONE.w - 14,
          height: PHONE.h - 14,
          borderRadius: 20,
          overflow: 'hidden',
          opacity: psk,
        }}
      >
        <Scene kind={p.activeScene} w={PHONE.w - 14} h={PHONE.h - 14} seed={2} sat={p.sceneSat} portrait />
        {/* 画面上的字幕条 */}
        {p.captionShown && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 34,
              textAlign: 'center',
              background: 'rgba(255,255,255,.92)',
              padding: '3px 0',
              fontFamily: FONT.ui,
              fontSize: 12,
              color: C.ink,
            }}
          >
            前方高能预警
          </div>
        )}
      </div>
      <Hand x={PHONE.x + PHONE.w / 2} y={PHONE.y + PHONE.h + 16} size={11} align="center" color={C.inkSoft} opacity={psk}>
        ▢ ▢ ▢
      </Hand>
      <Hand x={PHONE.x + PHONE.w / 2} y={PHONE.y + PHONE.h + 34} size={11} align="center" color={C.inkSoft} opacity={psk}>
        {p.activeScene === 'night' ? '04 / 00 / 14' : '01 / 00 / 08'}
      </Hand>

      {/* ---- 工具条图标 ---- */}
      {['T', '▶', '♪'].map((g, i) => (
        <Hand key={g} x={35} y={411 + i * 52} size={i === 0 ? 20 : 16} align="center" color={i === 1 ? C.white : C.ink} opacity={tsk}>
          {g}
        </Hand>
      ))}

      {/* ---- 时间轴文字 ---- */}
      {Array.from({length: 10}).map((_, i) => (
        <Hand key={i} x={X(i * 2)} y={408} size={9.5} color={C.inkSoft} opacity={tsk}>
          {String(i * 2).padStart(2, '0')}:00
        </Hand>
      ))}
      {STORY.clips.map((c, i) => {
        if (!p.clipDrops[i]) return null;
        let start = 0.1;
        for (let k = 0; k < i; k++) start += STORY.clips[k].duration - 0.35;
        const pr = clamp01((f - c.drop * FPS) / 16);
        return (
          <Hand key={c.name} x={X(start) + 8} y={493} size={11} color={C.ink} opacity={pr}>
            {c.name}
          </Hand>
        );
      })}
      {p.captionShown && (
        <Hand x={X(6.9) + 8} y={444} size={10} color={C.ink} opacity={clamp01((f - 10.5 * FPS) / 22)}>
          前方高能预警
        </Hand>
      )}
      <Hand x={X(p.playTime) + 12} y={398} size={10} color={C.red} opacity={tsk}>
        {tc}
      </Hand>
    </div>
  );
};

export const Editor: React.FC<EditorProps> = (props) => (
  <>
    <InkLayer {...props} />
    <TextLayer {...props} />
  </>
);
