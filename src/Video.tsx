import React from 'react';
import {AbsoluteFill, interpolate, Easing, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {C, W, H, FONT} from './theme';
import {STORY, T} from './story';
import {loadFonts} from './fonts';
loadFonts(delayRender, continueRender);
import {Terminal} from './terminal';
import {Editor} from './editor';
import {Buddy, DragClip, Mood} from './character';
import {GoBubble, Undo, SatSticker, BeatBadge, Finale, EndCard} from './overlays';

const FPS = STORY.fps;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

type BuddyState = {x: number; y: number; mood: Mood; scale: number; opacity: number; facing: 1 | -1};

/** 小克在全片里的走位 */
const buddyAt = (t: number): BuddyState => {
  const base = {x: 132, y: 470, mood: 'idle' as Mood, scale: 1, opacity: 1, facing: 1 as const};
  if (t < T.buddyIn) return {...base, opacity: 0};
  if (t < 2.45) return {...base, y: 470 - ease(t, 2.15, 2.4) * 6};
  // 四次拖拽：从素材面板奔向时间轴
  for (let i = 0; i < STORY.clips.length; i++) {
    const c = STORY.clips[i];
    const a = c.drop - 0.32;
    const b = c.drop + 0.42;
    if (t >= a && t <= b) {
      const k = ease(t, a, b);
      const col = i % 2;
      const row = Math.floor(i / 2);
      const sx = 24 + col * 130 + 64;
      const sy = 106 + row * 92 + 40;
      const dx = 76 + i * 150;
      return {
        x: sx + (dx - sx) * k,
        y: sy + (472 - sy) * k,
        mood: 'drag',
        scale: 1,
        opacity: 1,
        facing: 1,
      };
    }
  }
  if (t < 6.5) return {...base, x: 150, mood: 'sit', y: 472};
  // 转场面板
  if (t < 8.4) {
    const k = ease(t, 6.5, 6.9);
    return {x: 150 + (240 - 150) * k, y: 472 - (472 - 250) * k, mood: 'push', scale: 0.9, opacity: 1, facing: 1};
  }
  if (t < 10.1) return {x: 240, y: 250, mood: 'idle', scale: 0.9, opacity: 1, facing: 1};
  // 打字幕
  if (t >= 10.5 && t < 11.3) {
    const k = ease(t, 10.5, 11.1);
    return {x: 60 + (300 - 60) * k, y: 330 + (440 - 330) * k, mood: 'drag', scale: 0.9, opacity: 1, facing: 1};
  }
  if (t < 13.2) return {x: 176, y: 472, mood: 'idle', scale: 1, opacity: 1, facing: 1};
  // 推近到饱和度
  if (t < 18.2) {
    const k = ease(t, 13.2, 14.2);
    return {
      x: 176 + (742 - 176) * k,
      y: 472 - (472 - 230) * k,
      mood: t >= T.satMax ? 'dizzy' : 'push',
      scale: 0.9,
      opacity: 1,
      facing: -1,
    };
  }
  if (t < 21) {
    const k = ease(t, 18.2, 19.4);
    return {x: 742 + (300 - 742) * k, y: 230 + (470 - 230) * k, mood: 'idle', scale: 1, opacity: 1, facing: 1};
  }
  if (t < 26.2) {
    const k = ease(t, 21, 22.2);
    return {x: 300 + (1120 - 300) * k, y: 470 + (556 - 470) * k, mood: 'push', scale: 0.95, opacity: 1, facing: 1};
  }
  // 完成：跳起来
  const k = ease(t, 26.2, 26.7);
  return {x: 1120 + (620 - 1120) * k, y: 556 + (470 - 556) * k, mood: 'jump', scale: 1.18, opacity: 1, facing: 1};
};

/** 转场那一下：预览区的闪光 */
const TransFlash: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / FPS;
  if (t < 7.3 || t > 8.15) return null;
  const k = ease(t, 7.3, 7.55) * (1 - ease(t, 7.85, 8.15));
  return (
    <div
      style={{
        position: 'absolute',
        left: 620,
        top: 52,
        width: 140,
        height: 320,
        borderRadius: 26,
        background: '#FFF8E0',
        opacity: k * 0.8,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `rotate(${Math.sin(t * 18) * 5}deg)`,
        fontFamily: FONT.ui,
        fontSize: 44,
        color: C.redDeep,
      }}
    >
      ↻
    </div>
  );
};

export const XiaokeEditor: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const tab: '素材' | '转场' | '文字' = t < T.tabTrans ? '素材' : t < T.tabText ? '转场' : '文字';
  const tabChanged = tab === '转场' ? T.tabTrans : tab === '文字' ? T.tabText : 0;
  const tabProgress = tabChanged ? ease(t, tabChanged, tabChanged + 0.42) : 1;

  const playTime = Math.min(17.6, Math.max(0, (t - 2.2) * 0.66));
  let activeScene: (typeof STORY.clips)[number]['kind'] = STORY.clips[0].kind;
  for (const c of STORY.clips) if (t >= c.previewFrom) activeScene = c.kind;

  const satValue = t < T.satMax ? 0.7 : Math.min(1.1, 0.7 + ((t - T.satMax) / 1.1) * 0.4);
  const sceneSat = t < T.satMax ? 0 : clamp01((t - T.satMax) / 0.9);
  const zoomValue = t < T.zoomHit ? 0 : Math.min(0.6, ((t - T.zoomHit) / 0.8) * 0.6);

  let captionShown = t >= T.captionDrop;
  if (t >= T.undo && t < T.undo + 0.35) captionShown = false;

  // 相机：13.2 推近到右侧调整面板，18.2 拉回
  const pin = ease(t, T.pushIn, T.pushHold);
  const pout = ease(t, T.pullBack, T.pullBack + 1.4);
  const camScale = 1 + 0.42 * pin * (1 - pout);
  const camOrigin = '1010px 250px';

  const b = buddyAt(t);
  const dragging = STORY.clips.findIndex((c) => t >= c.drop - 0.32 && t <= c.drop + 0.42);

  return (
    <AbsoluteFill
      style={{
        background: `
          radial-gradient(circle at 1px 1px, rgba(42,38,34,.045) 1px, transparent 0) 0 0/7px 7px,
          radial-gradient(ellipse at 50% 45%, #FDFBF5 0%, ${C.paper} 62%, ${C.paperDeep} 100%)
        `,
        overflow: 'hidden',
        fontFamily: FONT.ui,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${camScale})`,
          transformOrigin: camOrigin,
        }}
      >
        <Terminal frame={frame} />
        <Editor
          frame={frame}
          sketch={clamp01((t - T.sketchFrom) / (T.sketchTo - T.sketchFrom))}
          tab={tab}
          tabProgress={tabProgress}
          playTime={playTime}
          activeScene={activeScene}
          sceneSat={sceneSat}
          clipDrops={STORY.clips.map((c) => t >= c.drop)}
          captionShown={captionShown}
          transDrop={t >= 8.1}
          undoFlash={t >= T.undo && t < T.undo + 0.35}
          satValue={satValue}
          zoomValue={zoomValue}
          beatMarks={t >= STORY.beatMarksFrom ? 1 : 0}
          exporting={t >= T.export && t < T.ding}
          done={t >= T.ding}
        />
        <TransFlash frame={frame} />

        {/* 小克 */}
        <Buddy
          x={b.x}
          y={b.y}
          mood={b.mood}
          scale={b.scale}
          opacity={b.opacity}
          facing={b.facing}
          frame={frame}
        />

        {/* 拖拽卡片 */}
        {dragging >= 0 &&
          (() => {
            const c = STORY.clips[dragging];
            const k = ease(t, c.drop - 0.32, c.drop + 0.42);
            const col = dragging % 2;
            const row = Math.floor(dragging / 2);
            return (
              <DragClip
                x={24 + col * 130 + 64 + (76 + dragging * 150 - (24 + col * 130 + 64)) * k}
                y={106 + row * 92 + 30 + (474 - (106 + row * 92 + 30)) * k}
                label={c.name}
                opacity={1 - ease(t, c.drop + 0.2, c.drop + 0.42)}
              />
            );
          })()}

        <GoBubble frame={frame} />
        <Undo frame={frame} />
        <BeatBadge frame={frame} />
        <Finale frame={frame} />
      </div>

      {/* 这两层不跟相机缩放，避免推近时被推出画面 / 压住预览 */}
      <SatSticker frame={frame} />
      <EndCard frame={frame} title={STORY.endTitle} sub={STORY.endSub} by={STORY.endBy} />
    </AbsoluteFill>
  );
};
