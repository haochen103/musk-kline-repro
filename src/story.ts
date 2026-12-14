/**
 * 分镜数据层。
 *
 * 复刻别人的片子 = 改这里的数据；
 * 用「提示词 + 自己的旁白稿」做自己的片子 = 也只改这里。
 * 画面引擎（editor / character / scenes / overlays）不需要动。
 */

export type ClipKind = 'night' | 'ramen' | 'shiba' | 'neon';

export type ClipDef = {
  kind: ClipKind;
  name: string;
  drop: number; // 拖入时间轴的时间（秒）
  duration: number; // 占时间轴长度（秒）
  previewFrom: number; // 预览切到该素材的时间
};

export type CaptionDef = {
  text: string;
  drop: number;
  name: string;
};

export type Story = {
  fps: number;
  duration: number;
  size: [number, number];
  windowTitle: string;
  terminalTitle: string;
  code: string[];
  clips: ClipDef[];
  captions: CaptionDef[];
  sliders: {label: string; value: number; at: number}[];
  beatMarksFrom: number;
  beatMarksTo: number;
  endTitle: string;
  endSub: string;
  endBy: string;
};

export const STORY: Story = {
  fps: 30,
  duration: 30,
  size: [1280, 720],
  windowTitle: '小克剪辑_最终版_打死不改(3).mp4',
  terminalTitle: '小克.js — 终端',
  code: [
    'const 剪辑软件 = 小克.写代码()',
    '剪辑软件.画出(时间轴, 预览, 面板)',
    '小克.钻进去()',
  ],
  clips: [
    {kind: 'night', name: '夜色.mp4', drop: 2.45, duration: 3.2, previewFrom: 2.45},
    {kind: 'ramen', name: '拉面.mp4', drop: 3.35, duration: 3.0, previewFrom: 3.35},
    {kind: 'shiba', name: '笑天.mp4', drop: 4.15, duration: 3.4, previewFrom: 4.15},
    {kind: 'neon', name: '小克跑进.mp4', drop: 4.95, duration: 4.2, previewFrom: 4.95},
  ],
  captions: [{text: '前方高能预警', drop: 10.5, name: '前方高能预警'}],
  sliders: [
    {label: '闪光', value: 0.3, at: 1.9},
    {label: '饱和度', value: 0.7, at: 2.0},
    {label: '缩放冲击', value: 0.0, at: 2.05},
    {label: '速度', value: 1.0, at: 2.1},
  ],
  beatMarksFrom: 21.0,
  beatMarksTo: 24.6,
  endTitle: '30 秒剪完',
  endSub: 'Opus 5.5',
  endBy: '—— 小克剪辑',
};

/** 关键时间点（秒），画面编排与配乐共用 */
export const T = {
  terminalIn: 0.0,
  code: [0.06, 0.42, 0.78],
  terminalShrink: 0.95,
  sketchFrom: 1.05,
  sketchTo: 2.12,
  buddyIn: 2.15,
  tabTrans: 6.5,
  transDrop: 7.3,
  tabText: 10.1,
  captionDrop: 10.5,
  undo: 12.3,
  pushIn: 13.2,
  pushHold: 14.4,
  satMax: 15.3,
  satSticker: 15.9,
  pullBack: 18.2,
  zoomHit: 20.1,
  export: 25.3,
  ding: 26.2,
  endcard: 27.4,
};
