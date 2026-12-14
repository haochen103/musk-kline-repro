/**
 * 内容层：马斯克人生K线（金融终端竖屏复刻）
 * 参考片 142s / 1080x1920 / 30fps。此文件是唯一需要改动的内容入口：
 * 换人物、换年份、换事件，只改这里，画面引擎不动。
 */

export type Event = {year: string; title: string; desc: string};
export type Candle = {o: number; c: number; h: number; l: number; tag?: string};

export type Chapter = {
  id: string;
  at: number;        // 起始秒
  year: string;
  age: string;
  headline: string;  // 大字副标 "31岁·亿万套现不躺平"
  sub: string;       // 小字 "亿万级连续创业家·埃隆·马斯克"
  phase: string;     // 阶段 "硅谷阶段"
  price: number;
  change: number;    // 涨跌百分比
  delta: number;     // 涨跌额
  limit?: string;    // 涨停/跌停/天地板/2连板
  high: number;      // 历史最高
  vsIssue: number;   // 较发行价 %
  ma5: number;
  ma20: number;
  status: string;    // 交易中 / 仍在交易
  identity: string;  // 当前身份
  events: Event[];
  candles: Candle[]; // 本章新增蜡烛（归一化 0..1 价格位置）
  banner?: {t1: number; t2: number; text: string; sub: string; color: 'up' | 'down' | 'gold'};
  banner2?: {t1: number; t2: number; text: string; sub: string; color: 'up' | 'down' | 'gold'};
};

// 每根蜡烛用相对高度描述，引擎按全局价格轴映射到屏幕
const up = (o: number, c: number, tag?: string): Candle => ({o, c, h: c + 0.04, l: o - 0.04, tag});
const dn = (o: number, c: number, tag?: string): Candle => ({o, c, h: o + 0.04, l: c - 0.04, tag});

export const INTRO = {
  at: 0,
  dur: 9.6,
  l1: '如果把马斯克的一生',
  l2: '画成K线',
  l3: '会是什么样？',
  foot: '971.MSK · 人生指数 · 红涨绿跌',
};

export const PROFILE = {
  at: 4.2,
  code: '971.MSK',
  name: '硬核科技板块',
  rows: [
    ['发行价', '100.00'],
    ['上市', '1971年6月'],
    ['首战', '1995硅谷创业'],
    ['战绩', '改变世界六次'],
  ],
};

export const CHAPTERS: Chapter[] = [
  {
    id: 'study', at: 9.6,
    year: '1971', age: '6岁', headline: '南非开局', sub: '比勒陀利亚·工程师之家',
    phase: '求学阶段', price: 103.49, change: 3.49, delta: 3.49,
    high: 103, vsIssue: 3.5, ma5: 101.2, ma20: 100.0, status: '交易中',
    identity: '南非少年',
    events: [
      {year: '1971', title: '出生于南非比勒陀利亚', desc: '父亲工程师，母亲营养学家'},
      {year: '1980', title: '自学编程，9岁写下第一行代码', desc: '一台Commodore VIC-20'},
      {year: '1988', title: '考入斯坦福大学', desc: '两天后休学创业'},
    ],
    candles: [up(.05,.10), dn(.10,.07), up(.07,.14), up(.14,.19), dn(.19,.15), up(.15,.22,'开盘')],
    banner: {t1: 13.0, t2: 15.2, text: '开盘', sub: '1971 · 南非开局 · 首日 103.49', color: 'up'},
  },
  {
    id: 'silicon', at: 25.0,
    year: '1995', age: '24岁', headline: '硅谷创业少年', sub: '连续创业者·埃隆·马斯克',
    phase: '硅谷阶段', price: 133.48, change: 29.0, delta: 29.9,
    high: 155, vsIssue: 33.5, ma5: 120.4, ma20: 111.2, status: '交易中',
    identity: '硅谷创业少年',
    events: [
      {year: '1995', title: '创立Zip2，做城市指南', desc: '卖身康柏，套现2.2亿美元'},
      {year: '1999', title: '创立X.com，后更名PayPal', desc: 'eBay收购，套现1.8亿美元'},
      {year: '2002', title: '创建SpaceX', desc: '目标：把人类送上火星'},
    ],
    candles: [up(.22,.26), dn(.26,.21), up(.21,.30), up(.30,.36), dn(.36,.31), up(.31,.40,'码')],
    banner: {t1: 28.0, t2: 30.2, text: '码', sub: '1995 · 硅谷开局 · Zip2', color: 'gold'},
  },
  {
    id: 'cashout', at: 41.0,
    year: '2002', age: '31岁', headline: '亿万套现不躺平', sub: '亿万级连续创业家·埃隆·马斯克',
    phase: '硅谷阶段', price: 577.51, change: 108.94, delta: 301.11,
    limit: '涨停', high: 598, vsIssue: 478, ma5: 369.8, ma20: 250.4, status: '交易中',
    identity: '亿万级连续创业家',
    events: [
      {year: '2002', title: 'PayPal套现1.8亿美元', desc: '没有躺平，all in 火箭与电动车'},
      {year: '2004', title: '入主特斯拉，任董事长', desc: '押上全部身家'},
      {year: '2006', title: '猎鹰1号首飞', desc: '三次爆炸，第四次入轨'},
    ],
    candles: [up(.40,.46), up(.46,.53), dn(.53,.49), up(.49,.58), up(.58,.66), up(.66,.74,'付'), up(.74,.82,'箭'), up(.82,.90,'车'), up(.90,.94,'涨停')],
    banner: {t1: 44.0, t2: 46.3, text: '涨停', sub: '2002 · 套现不躺平 · 577.51', color: 'up'},
  },
  {
    id: 'gamble', at: 57.0,
    year: '2008', age: '37岁', headline: '平安夜史诗绝地翻盘', sub: '绝境逆袭掌舵人·埃隆·马斯克',
    phase: '豪赌阶段', price: 266.64, change: 93.22, delta: 128.64,
    limit: '天地板', high: 802, vsIssue: 167, ma5: 459.6, ma20: 341, status: '交易中',
    identity: '绝境逆袭掌舵人',
    events: [
      {year: '2008', title: '第四发入轨 + NASA 16亿救命单', desc: '最后一发猎鹰1号成功入轨'},
      {year: '2008', title: '三连炸 + 金融危机濒临破产', desc: '火箭三连坠毁，离破产仅撑3天'},
      {year: '2007', title: '猎鹰二号再度失控爆炸', desc: 'Roadster成本失控，媒体倒计时破产'},
    ],
    candles: [dn(.94,.86), dn(.86,.78,'至暗'), dn(.78,.70), dn(.70,.64), up(.64,.72), up(.72,.84), up(.84,.92,'绝地翻盘')],
    banner: {t1: 59.4, t2: 61.7, text: '至暗时刻', sub: '2008 · 三连炸 · 濒临破产', color: 'down'},
    banner2: {t1: 62.5, t2: 64.8, text: '绝地翻盘', sub: '2008平安夜 · 第四发入轨 · 16亿救命单', color: 'gold'},
  },
  {
    id: 'breakout', at: 74.0,
    year: '2014', age: '43岁', headline: '回收屡败遭做空', sub: '硅谷钢铁侠·埃隆·马斯克',
    phase: '突围阶段', price: 1021.03, change: -10.04, delta: -113.97,
    high: 1185, vsIssue: 921, ma5: 823, ma20: 454, status: '交易中',
    identity: '回收反复失败的硬核玩家',
    events: [
      {year: '2014', title: '猎鹰9号回收连续失败', desc: '六次尝试，六次坠海'},
      {year: '2015', title: '“疯狂的9 Tower”首次陆上回收', desc: '火箭垂直落回发射场'},
      {year: '2016', title: '星舰蓝图公布', desc: '移民火星的运输系统'},
    ],
    candles: [dn(.92,.88), up(.88,.94), dn(.94,.86), up(.86,.90), dn(.90,.82,'做空'), dn(.82,.76), up(.76,.84,'回收')],
    banner: {t1: 77.0, t2: 79.3, text: '疯狂的9 Tower', sub: '2015 · 猎鹰9号首次陆上回收', color: 'gold'},
  },
  {
    id: 'rich', at: 90.0,
    year: '2020', age: '49岁', headline: '主升浪·第2捷', sub: '世界首富·时代人物·埃隆·马斯克',
    phase: '首富阶段', price: 3820.00, change: 92.93, delta: 1840.08,
    limit: '2连板', high: 6960, vsIssue: 3720, ma5: 2644, ma20: 1082.2, status: '交易中',
    identity: '世界首富 · 时代人物',
    events: [
      {year: '2021', title: '五连板登顶全球首富', desc: '身家超3000亿美元封王'},
      {year: '2019', title: '中国超级工厂当年建成投产', desc: '上海速度，史诗级道歉打爆空头'},
      {year: '2018', title: 'Model 3 产能地狱 + SEC起诉', desc: '量产受阻，因有化推文被罚'},
    ],
    candles: [up(.84,.88), dn(.88,.84), up(.84,.90), up(.90,.95), dn(.95,.91), up(.91,.97,'涨停'), up(.97,.99,'2连板')],
    banner: {t1: 92.5, t2: 94.8, text: '主升浪 · 第2捷', sub: '纳入标普500 · 华尔街机构疯抢', color: 'up'},
  },
  {
    id: 'evap', at: 106.0,
    year: '2022', age: '51岁', headline: '吉尼斯财富蒸发纪录', sub: '风暴中心的孤勇者·埃隆·马斯克',
    phase: '首富阶段', price: 3530.84, change: -24.55, delta: -1149.16,
    high: 6960, vsIssue: 3431, ma5: 3488, ma20: 1428.5, status: '交易中',
    identity: '风暴中心的孤勇者',
    events: [
      {year: '2022', title: '收购推特，成吉尼斯财富蒸发纪录', desc: '身家单年蒸发超2000亿美元'},
      {year: '2022', title: '星舰首飞推迟，监管调查', desc: '多线作战，舆论风暴'},
      {year: '2023', title: '星舰首次整体试飞', desc: '升空后爆炸，但完成使命'},
    ],
    candles: [dn(.99,.94), dn(.94,.88,'蒸发'), dn(.88,.84), up(.84,.88), dn(.88,.82), dn(.82,.78)],
    banner: {t1: 108.5, t2: 110.8, text: '财富蒸发', sub: '2022 · 吉尼斯纪录 · 蒸发2000亿', color: 'down'},
  },
  {
    id: 'starship', at: 122.0,
    year: '2025', age: '54岁', headline: '走向风暴中心', sub: '政商风暴中心·埃隆·马斯克',
    phase: '星舰阶段', price: 7085.13, change: 41.2, delta: 2061.0,
    high: 8999, vsIssue: 7085, ma5: 7182.4, ma20: 4629.8, status: '仍在交易',
    identity: '横跨政商的争议首富',
    events: [
      {year: '2025', title: '政商风暴，抽身回归一线', desc: '深度介入政治，争议缠身'},
      {year: '2024', title: '星舰第五次飞行，筷子夹火箭', desc: '塔架机械臂成功回收助推器'},
      {year: '2026', title: '史诗主升 · 跨行星纪元', desc: '火星计划推进'},
    ],
    candles: [up(.78,.82), up(.82,.86), dn(.86,.83), up(.83,.88), up(.88,.92), dn(.92,.89), up(.89,.94,'星舰'), up(.94,.98,'封神')],
    banner: {t1: 125.0, t2: 127.4, text: '星舰纪元', sub: '筷子夹火箭 · 跨行星运输', color: 'gold'},
  },
];

export const FINALE = {
  at: 137.4,
  year: '2026',
  title: '史诗主升 · 跨行星纪元',
  price: 8848.88,
  change: 8748.9,
  kicker: '封神 2019—2026 · 主升年K',
  big: '狂哉，硅谷钢铁侠',
  big2: '孤注一掷穿牛熊，敢教人类向星海',
  quote: '——《马斯克K线人生 · 交易仍在继续》',
  report: {
    years: '55 年（仍在交易）',
    empire: '6 家',
    high: '8,999 点·2026',
    gain: '+8,749%',
    drawdown: '-81.8% · 2008危机',
    streak: '5 连板 · 登顶首富',
  },
  foot: '本作品仅作人物传记科普演绎，不构成任何投资建议。',
};

export const TABS = ['求学', '硅谷', '豪赌', '突围', '首富', '星舰'];
export const TAB_YEARS = ['1971', '1995', '2002', '2010', '2020', '2026'];
