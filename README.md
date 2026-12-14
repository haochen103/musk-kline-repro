# 小克剪视频 · Remotion 复刻

用 [Remotion](https://www.remotion.dev/) 把一段「手绘纸面 + 剪辑软件界面 + 小红方块角色」的 30 秒动效，逐帧还原成可编辑、可渲染的 React 工程。

整个片子不是视频切片，而是**纯代码生成**：所有窗口、线稿、字形、笔触抖动、角色动作、贴纸、彩带都由组件按帧绘制。

## 技术栈

- Remotion 4 + React 19 + TypeScript
- SVG 手绘线稿引擎（自写，见 `src/ink.tsx`）
- 字体：霞鹜马克笔 Gothic（中文）+ Kalam（数字/拉丁），随仓库附带

## 快速开始

```bash
npm install
npm run dev        # 打开 Remotion Studio，可逐帧预览/调参
```

## 渲染

```bash
npm run render     # → out/video.mp4  (1280×720 / 30fps / 30s)
npm run still      # → out/still.png  (单帧)
```

也可手动指定：

```bash
npx remotion render src/index.ts XiaokeEditor out/video.mp4 \
  --codec=h264 --fps=30 --width=1280 --height=720
```

## 工程结构

```
src/
  index.ts       入口
  Root.tsx       Composition 注册（时长/帧率/尺寸）
  theme.ts       调色板、字体、画布常量
  story.ts       ★ 分镜数据层：标题、素材、贴纸、时间点
  ink.tsx        手绘线稿引擎：wobble 抖动、逐笔描边、圆角框、手写文字
  scenes.tsx     四段素材插画（夜色/拉面/笑天/霓虹）
  character.tsx  小红方块「小克」角色与拖拽卡片
  terminal.tsx   开场代码终端
  editor.tsx     剪辑软件界面（素材面板/预览/调整/时间轴）
  overlays.tsx   开工气泡、撤销、饱和度拉满、卡点、彩带、结尾便签
  Video.tsx      主时间轴：相机推拉、角色走位、图层合成
public/fonts/     字体文件
```

## 改成你自己的片子

画面引擎与内容解耦。要改内容，只动 `src/story.ts`：

- `STORY.code` —— 开场终端里的代码/文案
- `STORY.clips` —— 素材片段的名字、拖入时间、时长
- `STORY.windowTitle` / `endTitle` / `endSub` / `endBy` —— 片头标题与结尾便签
- `T` —— 各关键动作的时间点（推近、拉远、导出、彩带……）

文字长度变化时，注意相应加宽 `editor.tsx` 里的面板常量（`MEDIA` / `ADJ` / `PHONE`）。

## 说明

本仓库只包含可复现的源码与字体，不含任何外部视频素材、账号凭证或签名链接。
画面为原创逐帧绘制，仅还原构图与动效节奏，不复制原片的音轨。

## License

字体遵循其各自开源许可（霞鹜字体系 OFL，Kalam 为 OFL）。工程代码 MIT。
