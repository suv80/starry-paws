export type RealmType = 'earth' | 'space';
export type NodeLevel = 'country' | 'city' | 'sector';

export interface RegionNode {
  id: string;
  name: string;
  parent: string;
  realm: RealmType;
  level: NodeLevel;
  dropWeight: number;
}

export const REGION_NODES: RegionNode[] = [
  // 中国（城市级）
  { id: 'city_cn_bj', name: '北京', parent: '中国', realm: 'earth', level: 'city', dropWeight: 10 },
  { id: 'city_cn_sh', name: '上海', parent: '中国', realm: 'earth', level: 'city', dropWeight: 10 },
  { id: 'city_cn_cd', name: '成都', parent: '中国', realm: 'earth', level: 'city', dropWeight: 10 },
  { id: 'city_cn_xa', name: '西安', parent: '中国', realm: 'earth', level: 'city', dropWeight: 10 },
  { id: 'city_cn_hz', name: '杭州', parent: '中国', realm: 'earth', level: 'city', dropWeight: 10 },
  // 全球热门国家/城市
  { id: 'city_jp_tyo', name: '东京', parent: '日本', realm: 'earth', level: 'city', dropWeight: 10 },
  { id: 'city_jp_kyo', name: '京都', parent: '日本', realm: 'earth', level: 'city', dropWeight: 10 },
  { id: 'country_gr', name: '希腊', parent: '欧洲', realm: 'earth', level: 'country', dropWeight: 12 },
  { id: 'city_fr_par', name: '巴黎', parent: '法国', realm: 'earth', level: 'city', dropWeight: 10 },
  { id: 'country_eg', name: '埃及', parent: '非洲', realm: 'earth', level: 'country', dropWeight: 10 },
  // 星际（占 20% 概率池）
  { id: 'sector_moon', name: '月海星域', parent: '星际', realm: 'space', level: 'sector', dropWeight: 10 },
  { id: 'sector_orion', name: '猎户星云', parent: '星际', realm: 'space', level: 'sector', dropWeight: 8 },
];

export interface Outfit {
  id: string;
  name: string;
  tag: string;
  emoji: string;
  unlockCost: number;   // 0 表示初始自带
  unlockHint: string;   // 解锁说明
}

export const OUTFITS: Outfit[] = [
  { id: 'daily', name: '日常', tag: '定版 · 初始套装', emoji: '🧸', unlockCost: 0, unlockHint: '初始解锁' },
  { id: 'lantern', name: '星夜守灯', tag: '图鉴第一套', emoji: '✨', unlockCost: 120, unlockHint: '120 星尘解锁' },
  { id: 'sanyang', name: '三阳开泰', tag: '羊年限定', emoji: '🏮', unlockCost: 300, unlockHint: '300 星尘解锁' },
  { id: 'shepherd', name: '牧羊小守', tag: '羊年限定', emoji: '🐏', unlockCost: 300, unlockHint: '300 星尘解锁' },
  { id: 'xmas_eve', name: '平安夜守灯', tag: '圣诞限定', emoji: '🎄', unlockCost: 360, unlockHint: '360 星尘解锁' },
  { id: 'xmas_morning', name: '圣诞清晨', tag: '圣诞限定', emoji: '🎁', unlockCost: 360, unlockHint: '360 星尘解锁' },
  { id: 'zeus', name: '宙斯 · 雷霆', tag: '希腊神话 · 第一套', emoji: '⚡', unlockCost: 500, unlockHint: '500 星尘解锁' },
  { id: 'athena', name: '雅典娜 · 智慧', tag: '希腊神话 · 第二套', emoji: '🦉', unlockCost: 500, unlockHint: '500 星尘解锁' },
  { id: 'apollo', name: '阿波罗 · 太阳', tag: '希腊神话 · 第三套', emoji: '☀️', unlockCost: 500, unlockHint: '500 星尘解锁' },
  { id: 'artemis', name: '阿尔忒弥斯 · 月亮', tag: '希腊神话 · 第四套', emoji: '🌙', unlockCost: 500, unlockHint: '500 星尘解锁' },
  { id: 'poseidon', name: '波塞冬 · 海洋', tag: '希腊神话 · 第五套', emoji: '🔱', unlockCost: 500, unlockHint: '500 星尘解锁' },
  { id: 'hades', name: '哈迪斯 · 冥界', tag: '希腊神话 · 第六套', emoji: '🖤', unlockCost: 500, unlockHint: '500 星尘解锁' },
  { id: 'hermes', name: '赫尔墨斯 · 信使', tag: '希腊神话 · 第七套', emoji: '💌', unlockCost: 500, unlockHint: '500 星尘解锁' },
  { id: 'aphrodite', name: '阿佛洛狄忒 · 爱与美', tag: '希腊神话 · 第八套', emoji: '🌹', unlockCost: 500, unlockHint: '500 星尘解锁' },
];
