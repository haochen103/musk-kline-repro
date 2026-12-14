# 马斯克人生 K 线 · Remotion 复刻

用 Remotion 逐帧重绘的一支竖屏金融终端风格动效：把人物一生做成一根根年 K，价格数字滚动、蜡烛逐根生长、六个阶段依次点亮、大事记逐条浮现，最后收在「复盘报告」。

复刻对象为一支 142 秒 / 1080×1920 / 30fps 的参考动效。**画面全部由代码绘制**，未使用参考片的任何帧、音频或图像素材。

## 技术栈

- Remotion 4 + React 19 + TypeScript
- SVG / DOM 混合逐帧绘制（K 线、MA 均线、数字滚动、横幅冲击）
- 字体：Noto Sans SC（随仓库附带，SIL OFL）

## 快速开始

```bash
npm install
npm run dev        # 打开 Remotion Studio，可逐帧预览/调参
```

## 渲染

```bash
npm run render     # → out/video.mp4  (1080×1920 / 30fps / 142s)
npm run still      # → out/still.png  (单帧)
npm run typecheck  # 类型检查
```

也可手动指定：

```bash
npx remotion render src/index.ts MuskKline out/video.mp4 \
  --codec=h264 --fps=30 --width=1080 --height=1920
```

## 工程结构

```
src/
  index.ts       入口
  Root.tsx       Composition 注册（时长/帧率/尺寸）
  theme.ts       调色板、字体、画布常量（红涨绿跌遵循 A 股习惯）
  story.ts       ★ 内容层：八章的年份/价格/事件/蜡烛/大字，唯一需要改的内容入口
  Video.tsx      画面引擎：K线、报价栏、阶段标签、事件卡、开场、结尾
  ui.tsx         基础绘图组件（文字、色块、数字滚动、缓动）
  fonts.ts       字体加载
public/fonts/     Noto Sans SC 三档字重
```

## 改成你自己的片子

画面引擎与内容完全解耦。换人物/换主题只动 `src/story.ts`：

- `INTRO` / `PROFILE` —— 开场三行与档案卡
- `CHAPTERS[]` —— 每章的年份、标题、价格、涨跌、阶段、大事记、蜡烛
  - `up(o,c,tag)` / `dn(o,c,tag)` 生成红涨/绿跌蜡烛，数值为相对高度
  - `banner` / `banner2` 是该章大字横幅及出现时间
- `FINALE` —— 结尾金句与复盘数据
- `TABS` / `TAB_YEARS` —— 底部阶段标签

时间轴由每章的 `at`（起始秒）驱动，`theme.ts` 的 `DUR` 控制总时长。布局、字体、配色都不用动。

## 说明

本仓库只包含可复现的源码与字体，不含任何外部视频素材、账号凭证或签名链接。
画面为原创逐帧绘制，仅还原构图与动效节奏，不复制原片的音轨。
片中「人生指数」为叙事化表达，并非真实股票价格；人物事件为公开传记信息的概括演绎，不构成任何投资建议。

## License

字体遵循 SIL OFL。工程代码 MIT。
