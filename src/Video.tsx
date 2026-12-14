import React, {useEffect, useState} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {C, W, H, FPS, FONT} from './theme';
import {INTRO, PROFILE, CHAPTERS, FINALE, TABS, TAB_YEARS, type Chapter} from './story';
import {T, Bar, fmt, ease, clamp, rise} from './ui';
import {loadFonts} from './fonts';

/* ───────────────────────── K 线图 ───────────────────────── */

const CH_TOP = 520, CH_BOT = 1210, CH_L = 46, CH_R = 1034;

const CandleChart: React.FC<{chapter: Chapter; progress: number; allBefore: number}> = ({
  chapter, progress, allBefore,
}) => {
  const cs = chapter.candles;
  const visible = cs.slice(0, Math.ceil(progress * cs.length));
  const n = cs.length + 8;
  const step = (CH_R - CH_L - 60) / n;
  const start = CH_L + 30 + 7 * step;

  // 每章自适应纵轴：把本章蜡烛的相对高低映射到图表主体区间，蜡烛始终填满中部
  const vals = cs.flatMap((c) => [c.o, c.c, c.h, c.l]);
  const nlo = Math.min(...vals), nhi = Math.max(...vals);
  const span = Math.max(0.0001, nhi - nlo);
  const topY = CH_TOP + 78, botY = CH_BOT - 78;
  const Y = (v: number) => botY - ((v - nlo) / span) * (botY - topY);
  const priceAt = (f: number) => chapter.price * (0.80 + f * 0.32);

  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* 横向价格网格（每章刻度随价格派生） */}
      {[1, 0.72, 0.44, 0.16].map((f) => {
        const y = botY - f * (botY - topY);
        return (
          <React.Fragment key={f}>
            <div style={{position: 'absolute', left: CH_L, top: y, width: CH_R - CH_L,
              height: 1, background: C.lineSoft}} />
            <T x={CH_R - 4} y={y - 15} s={Math.round(priceAt(f)).toLocaleString()} size={20}
              color={C.dim} align="right" font={FONT.num} />
          </React.Fragment>
        );
      })}

      {/* 当前价虚线 */}
      {progress > .1 && (
        <>
          <div style={{position: 'absolute', left: CH_L, top: Y(nlo + span * .92),
            width: CH_R - CH_L, height: 1,
            borderTop: `1px dashed ${chapter.change >= 0 ? C.up : C.down}`, opacity: .8}} />
          <div style={{position: 'absolute', right: 6, top: Y(nlo + span * .92) - 15,
            background: chapter.change >= 0 ? C.up : C.down, padding: '2px 8px', borderRadius: 3,
            fontFamily: FONT.num, fontSize: 20, color: '#fff'}}>
            {fmt(chapter.price, 2)}
          </div>
        </>
      )}

      {/* 左侧历史蜡烛（前几章残留，压低处理） */}
      {Array.from({length: 7}).map((_, i) => {
        const v = nlo + span * (0.10 + (i % 4) * 0.07);
        const col = i % 3 !== 1 ? C.up : C.down;
        const x = CH_L + 30 + i * step;
        const y0 = Y(v), y1 = Y(v + span * 0.06);
        return (
          <div key={'h' + i} style={{position: 'absolute', left: x,
            top: Math.min(y0, y1), width: 11, height: Math.max(6, Math.abs(y1 - y0)),
            background: col, opacity: .45}} />
        );
      })}

      {/* 本章蜡烛逐根生长 */}
      {visible.map((c, i) => {
        const x = start + i * step;
        const o = Y(c.o), cl = Y(c.c), hi = Y(c.h), lo = Y(c.l);
        const col = c.c >= c.o ? C.up : C.down;
        const top = Math.min(o, cl), bot = Math.max(o, cl);
        return (
          <div key={i}>
            <div style={{position: 'absolute', left: x + 8, top: hi, width: 1.5,
              height: Math.max(2, lo - hi), background: col}} />
            <div style={{position: 'absolute', left: x, top, width: 17,
              height: Math.max(3, bot - top), background: col, opacity: .92}} />
            {c.tag && i === visible.length - 1 && (
              <T x={x - 34} y={top - 54} s={c.tag} size={26} color={C.goldLite}
                align="center" weight={700} />
            )}
          </div>
        );
      })}

      {/* MA5 黄线 / MA20 蓝线 */}
      <svg width={W} height={H - CH_TOP} viewBox={`0 ${CH_TOP} ${W} ${H - CH_TOP}`}
        style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {visible.length > 1 && (
          <>
            <polyline fill="none" stroke={C.yellow} strokeWidth={2.4}
              opacity={.85} points={visible.map((c, i) =>
                `${start + i * step + 8},${Y(c.c - span * 0.12)}`).join(' ')} />
            <polyline fill="none" stroke={C.blue} strokeWidth={2.2}
              opacity={.8} points={visible.map((c, i) =>
                `${start + i * step + 8},${Y(c.o - span * 0.28)}`).join(' ')} />
          </>
        )}
      </svg>
    </div>
  );
};

/* ───────────────────────── 顶部报价栏 ───────────────────────── */

const Header: React.FC<{ch: Chapter; shown: number; t: number}> = ({ch, shown, t}) => {
  const upC = ch.change >= 0;
  const col = upC ? C.up : C.down;
  const price = ch.price * ease(clamp(shown));
  return (
    <div>
      {/* 身份行 */}
      <Bar x={46} y={170} w={72} h={72} fill={C.avatar} r={10} />
      <T x={46} y={188} s="马" size={44} color="#fff" weight={700} align="center" />
      {/* 上面这行居中需要偏移，用绝对定位覆盖 */}
      <div style={{position: 'absolute', left: 46, top: 168, width: 72, height: 72,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: FONT.ui, fontSize: 44, fontWeight: 700, color: '#fff'}}>马</div>
      <T x={134} y={172} s="马斯克" size={44} weight={700} />
      <T x={136} y={228} s={`971.MSK · ${ch.phase}`} size={24} color={C.sub} />

      <div style={{position: 'absolute', left: 892, top: 186, display: 'flex', alignItems: 'center', gap: 8}}>
        <div style={{width: 12, height: 12, borderRadius: 6, background: C.down,
          boxShadow: `0 0 12px ${C.down}`}} />
        <div style={{fontFamily: FONT.ui, fontSize: 24, color: C.down}}>{ch.status}</div>
      </div>

      {/* 年份与标题 */}
      <T x={46} y={300} s={ch.year} size={76} color={C.gold} weight={700} font={FONT.num} />
      <T x={268} y={318} s={`${ch.age} · ${ch.headline}`} size={32} weight={700} />
      <T x={268} y={360} s={ch.sub} size={22} color={C.sub} />

      {/* 价格 */}
      {ch.limit && (
        <div style={{position: 'absolute', left: 668, top: 310, background: C.tagBg,
          padding: '6px 14px', borderRadius: 6, fontSize: 24, color: '#fff', fontWeight: 700}}>
          {ch.limit}
        </div>
      )}
      <div style={{position: 'absolute', left: ch.limit ? 790 : 636, top: 292,
        fontFamily: FONT.num, fontSize: ch.limit ? 62 : 74, fontWeight: 700, color: col,
        textShadow: `0 0 24px ${col}66`}}>
        {fmt(price, 2)}
      </div>
      <T x={ch.limit ? 800 : 648} y={382}
        s={`${upC ? '▲' : '▼'} ${upC ? '+' : ''}${ch.change.toFixed(2)}%  ${upC ? '+' : ''}${ch.delta.toFixed(2)}`}
        size={24} color={col} font={FONT.num} />

      {/* 副信息 */}
      <T x={46} y={412} s={`历史最高 ${fmt(ch.high, 0)}`} size={22} color={C.sub} />
      <T x={330} y={412} s={`较发行价 +${fmt(ch.vsIssue, 0)}%`} size={22} color={C.up} />

      {/* 分割条 */}
      <div style={{position: 'absolute', left: 46, top: 454, width: W - 92, height: 1,
        background: C.line}} />
      <T x={46} y={466} s="人生指数 · 年K" size={22} color={C.text} />
      <T x={252} y={466} s={`MA5 ${fmt(ch.ma5, 1)}`} size={21} color={C.gold} font={FONT.num} />
      <T x={430} y={466} s={`MA20 ${fmt(ch.ma20, 1)}`} size={21} color={C.blue} font={FONT.num} />
      <T x={W - 140} y={466} s="红涨 绿跌" size={22} color={C.sub} align="right" />
    </div>
  );
};

/* ───────────────────────── 阶段标签条 ───────────────────────── */

const StageTabs: React.FC<{active: number}> = ({active}) => (
  <div style={{position: 'absolute', left: 46, top: 1236, width: W - 92, display: 'flex'}}>
    {TABS.map((name, i) => (
      <div key={name} style={{flex: 1, textAlign: 'center', padding: '12px 0',
        background: i === active ? C.tabActive : C.tabBg,
        color: i === active ? '#1A1408' : C.sub,
        fontWeight: i === active ? 700 : 400, fontSize: 26}}>
        {name}
      </div>
    ))}
  </div>
);

/* ───────────────────────── 底部事件卡 ───────────────────────── */

const EventCard: React.FC<{ch: Chapter; frame: number; atFrame: number}> = ({ch, frame, atFrame}) => (
  <div>
    <T x={46} y={1306} s="当前身份" size={22} color={C.sub} />
    <T x={46} y={1342} s={ch.identity} size={44} weight={700} />
    <div style={{position: 'absolute', left: 46, top: 1402, width: 300, height: 2, background: C.gold}} />
    <T x={46} y={1422} s="大事记" size={24} color={C.goldLite} weight={700} />
    <div style={{position: 'absolute', left: 46, top: 1464, width: 4, height: 320, background: C.up, opacity: .85}} />
    {ch.events.map((e, i) => {
      const r = rise(frame, atFrame + 8 + i * 7, 10);
      return (
        <div key={i} style={{opacity: r.opacity, transform: `translateY(${r.y}px)`}}>
          <T x={68} y={1464 + i * 104} s={e.year} size={26} color={C.gold} font={FONT.num} />
          <T x={168} y={1462 + i * 104} s={e.title} size={29} weight={700} />
          <T x={168} y={1500 + i * 104} s={e.desc} size={21} color={C.sub} />
        </div>
      );
    })}
  </div>
);

const Ticker: React.FC<{frame: number; text: string}> = ({frame, text}) => {
  const x = W - ((frame * 3) % (W * 2));
  return (
    <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: 52,
      background: '#17151A', display: 'flex', alignItems: 'center', overflow: 'hidden'}}>
      <div style={{background: C.up, padding: '6px 14px', fontSize: 22, color: '#fff',
        fontWeight: 700, marginRight: 20}}>讯</div>
      <div style={{position: 'absolute', left: x, whiteSpace: 'nowrap', fontSize: 20, color: C.sub}}>
        {text}
      </div>
    </div>
  );
};

/* ───────────────────────── 开场 ───────────────────────── */

const Intro: React.FC<{frame: number}> = ({frame}) => {
  const a = rise(frame, 6, 14), b = rise(frame, 18, 14), c = rise(frame, 34, 14);
  const line = clamp((frame - 4) / 40);
  return (
    <div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}
        style={{position: 'absolute', inset: 0}}>
        <polyline fill="none" stroke={C.gold} strokeWidth={3} opacity={.55}
          points={Array.from({length: 30}).map((_, i) =>
            `${40 + i * 34},${1000 - Math.sin(i * .7) * 90 - i * 12 - (i > 20 ? (i - 20) * 24 : 0)}`).join(' ')}
          style={{strokeDasharray: 2400, strokeDashoffset: 2400 * (1 - line)}} />
      </svg>
      <div style={{opacity: a.opacity, transform: `translateY(${a.y}px)`}}>
      </div>
      <div style={{position: 'absolute', left: 0, top: 700, width: W, textAlign: 'center',
        fontFamily: FONT.ui, fontSize: 40, color: C.sub, opacity: a.opacity}}>
        {INTRO.l1}
      </div>
      <div style={{position: 'absolute', left: 0, top: 758, width: W, textAlign: 'center',
        fontFamily: FONT.ui, fontSize: 92, fontWeight: 700, color: C.up, opacity: b.opacity,
        textShadow: `0 0 30px ${C.up}55`}}>
        {INTRO.l2}
      </div>
      <div style={{position: 'absolute', left: 0, top: 886, width: W, textAlign: 'center',
        fontFamily: FONT.ui, fontSize: 56, fontWeight: 700, color: C.text, opacity: c.opacity}}>
        {INTRO.l3}
      </div>
      <div style={{position: 'absolute', left: 0, top: 990, width: W, textAlign: 'center',
        fontSize: 22, color: C.dim, opacity: c.opacity * .9}}>{INTRO.foot}</div>
    </div>
  );
};

/* ───────────────────────── 档案卡 ───────────────────────── */

const Profile: React.FC<{frame: number; atFrame: number}> = ({frame, atFrame}) => {
  const p = ease(clamp((frame - atFrame) / 16));
  return (
    <div style={{position: 'absolute', left: 60, top: 380, width: W - 120,
      background: C.panel, border: `1px solid ${C.line}`, borderRadius: 16, padding: 40,
      opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>
      <T x={0} y={0} s={`${PROFILE.code} · ${PROFILE.name}`} size={40} weight={700} />
      <div style={{position: 'absolute', left: 0, top: 66, width: '100%', height: 1, background: C.line}} />
      {PROFILE.rows.map(([k, v], i) => (
        <div key={k} style={{display: 'flex', justifyContent: 'space-between', marginTop: 34}}>
          <T x={0} y={i * 0} s={k} size={30} color={C.sub} />
          <T x={0} y={0} s={v} size={30} color={C.text} weight={700} />
        </div>
      ))}
    </div>
  );
};

/* ───────────────────────── 大字横幅 ───────────────────────── */

const Banner: React.FC<{frame: number; b: {t1: number; t2: number; text: string; sub: string; color: string}}> = ({
  frame, b,
}) => {
  const a = b.t1 * FPS, z = b.t2 * FPS;
  if (frame < a || frame > z + 12) return null;
  const p = clamp((frame - a) / 8), out = clamp((frame - z) / 10);
  const scale = 0.8 + ease(p) * 0.2;
  const col = b.color === 'up' ? C.up : b.color === 'down' ? C.down : C.gold;
  return (
    <div style={{position: 'absolute', left: 0, top: 690, width: W, textAlign: 'center',
      opacity: p * (1 - out), transform: `scale(${scale})`}}>
      <div style={{fontSize: b.text.length > 6 ? 82 : 116, fontWeight: 700, color: col,
        textShadow: `0 0 40px ${col}, 0 4px 0 #0008`, lineHeight: 1.1}}>{b.text}</div>
      <div style={{marginTop: 22, fontSize: 30, color: C.text, fontWeight: 500}}>{b.sub}</div>
    </div>
  );
};

/* ───────────────────────── 结尾 ───────────────────────── */

const Finale: React.FC<{frame: number}> = ({frame}) => {
  const at = FINALE.at * FPS;
  const a = ease(clamp((frame - at) / 14));
  const b = ease(clamp((frame - at - 16) / 14));
  const c = ease(clamp((frame - at - 34) / 16));
  return (
    <div style={{position: 'absolute', inset: 0, background: `${C.bg}F2`, opacity: a}}>
      <T x={46} y={540} s={FINALE.kicker} size={26} color={C.gold} />
      <div style={{position: 'absolute', left: 0, top: 596, width: W, textAlign: 'center',
        fontSize: 84, fontWeight: 700, color: C.gold, textShadow: `0 0 40px ${C.gold}66`,
        opacity: b}}>{FINALE.big}</div>
      <div style={{position: 'absolute', left: 0, top: 712, width: W, textAlign: 'center',
        fontSize: 38, fontWeight: 700, color: C.text, opacity: b}}>{FINALE.big2}</div>
      <div style={{position: 'absolute', left: 0, top: 776, width: W, textAlign: 'center',
        fontSize: 24, color: C.sub, opacity: b}}>{FINALE.quote}</div>

      <div style={{position: 'absolute', left: 46, top: 900, width: W - 92, height: 1, background: C.line}} />
      <T x={46} y={928} s="复盘报告" size={34} color={C.gold} weight={700} />
      <T x={46} y={984} s="971.MSK · 跨行星硬核龙头 · 1971—2026 全周期数据" size={20} color={C.sub} />
      {[
        ['挂牌年限', FINALE.report.years], ['缔造百亿帝国', FINALE.report.empire],
        ['历史最高点', FINALE.report.high], ['较发行价涨幅', FINALE.report.gain],
        ['极限回撤', FINALE.report.drawdown], ['最长连板纪录', FINALE.report.streak],
      ].map(([k, v], i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const x = 46 + col * 500, y = 1040 + row * 120;
        return (
          <div key={k} style={{opacity: c}}>
            <T x={x} y={y} s={k} size={22} color={C.sub} />
            <T x={x} y={y + 34} s={v} size={38} color={C.text} weight={700}
              font={v[0] === '+' || v[0] === '-' ? FONT.num : FONT.ui} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, bottom: 24, width: W, textAlign: 'center',
        fontSize: 18, color: C.dim, opacity: c}}>{FINALE.foot}</div>
    </div>
  );
};

/* ───────────────────────── 主合成 ───────────────────────── */

export const MuskKline: React.FC = () => {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender('loading fonts'));
  useEffect(() => { loadFonts().then(() => continueRender(handle)); }, [handle]);
  const t = frame / FPS;

  // 找到当前章节
  let idx = 0;
  for (let i = 0; i < CHAPTERS.length; i++) if (t >= CHAPTERS[i].at) idx = i;
  const ch = CHAPTERS[idx];
  const atFrame = ch.at * FPS;
  const nextAt = idx + 1 < CHAPTERS.length ? CHAPTERS[idx + 1].at : FINALE.at;
  const local = clamp((t - ch.at) / (nextAt - ch.at));
  const activeTab = idx <= 1 ? 0 : idx === 2 ? 1 : idx === 3 ? 2 : idx === 4 ? 3 : idx <= 6 ? 4 : 5;

  const showTerminal = t >= 9.6 && t < FINALE.at;
  const introP = 1 - ease(clamp((t - 8.4) / 1.2));
  const finalP = ease(clamp((t - FINALE.at) / .6));

  return (
    <AbsoluteFill style={{background: C.bg, fontFamily: FONT.ui}}>
      {/* 开场 */}
      {introP > 0 && <div style={{opacity: introP}}><Intro frame={frame} /></div>}

      {/* 终端主体 */}
      {showTerminal && (
        <div style={{opacity: 1 - finalP}}>
          <Header ch={ch} shown={local * 2} t={t} />
          <CandleChart chapter={ch} progress={local} allBefore={idx} />
          <StageTabs active={activeTab} />
          <EventCard ch={ch} frame={frame} atFrame={atFrame} />
          {ch.banner && <Banner frame={frame} b={ch.banner} />}
          {ch.banner2 && <Banner frame={frame} b={ch.banner2} />}
          <Ticker frame={frame} text="红涨绿跌 · 复盘均房 · 马斯克硬核创业史 · 本号仅作人物传记科普演绎" />
        </div>
      )}

      {/* 结尾 */}
      {t >= FINALE.at - .3 && <Finale frame={frame} />}
    </AbsoluteFill>
  );
};
