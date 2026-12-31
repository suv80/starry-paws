import { REGION_NODES, type RegionNode } from './regions';

export type CategoryType = 'dish' | 'figurine' | 'photo' | 'fragment' | 'specimen';

export interface CollectibleItem {
  id: string;
  name: string;
  category: CategoryType;
  regionId: string;
  realm: 'earth' | 'space' | 'season';
  seasonId?: string;
  rarity: 'N' | 'R' | 'SR';
  emoji: string;
  lore: string;
}

export const CATEGORIES: { id: 'all' | CategoryType; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'dish', label: '菜品' },
  { id: 'figurine', label: '摆件' },
  { id: 'photo', label: '照片' },
  { id: 'fragment', label: '碎片' },
  { id: 'specimen', label: '标本' },
];

const CATEGORY_TEMPLATES: Record<
  CategoryType,
  { suffix: string; emoji: string; rarity: 'N' | 'R' | 'SR'; lorePrefix: string }
> = {
  dish: { suffix: '风味食谱', emoji: '🥟', rarity: 'N', lorePrefix: '旅途记下的地方餐桌记忆：' },
  figurine: { suffix: '神话摆件', emoji: '🗿', rarity: 'SR', lorePrefix: '微缩传说雕像，可摆入小窝：' },
  photo: { suffix: '拍立得打卡', emoji: '📷', rarity: 'R', lorePrefix: '胶片定格的瞬间：' },
  fragment: { suffix: '物质碎片', emoji: '💎', rarity: 'R', lorePrefix: '蕴含微光的收集样本：' },
  specimen: { suffix: '博物标本', emoji: '🦋', rarity: 'N', lorePrefix: '夹在手账里的自然/星体记录：' },
};

function buildRegionCollectibles(node: RegionNode): CollectibleItem[] {
  const cats: CategoryType[] = ['dish', 'figurine', 'photo', 'fragment', 'specimen'];
  return cats.map((category) => {
    const tpl = CATEGORY_TEMPLATES[category];
    return {
      id: `${node.id}_${category}`,
      name: `${node.name}·${tpl.suffix}`,
      category,
      regionId: node.id,
      realm: node.realm,
      rarity: tpl.rarity,
      emoji: tpl.emoji,
      lore: `${tpl.lorePrefix}${node.parent}「${node.name}」专属收录。`,
    };
  });
}

export const PERMANENT_COLLECTIBLES: CollectibleItem[] = REGION_NODES.flatMap(buildRegionCollectibles);

export const SEASON_S1_COLLECTIBLES: CollectibleItem[] = [
  {
    id: 's1_dish_ginger',
    name: '初雪姜饼屋',
    category: 'dish',
    regionId: 'season_s1',
    realm: 'season',
    seasonId: 'S1',
    rarity: 'R',
    emoji: '🍪',
    lore: 'S1 绝版限定：带着肉桂与糖霜香气的冬日点心。',
  },
  {
    id: 's1_fig_nutcracker',
    name: '灯火守卫玩偶',
    category: 'figurine',
    regionId: 'season_s1',
    realm: 'season',
    seasonId: 'S1',
    rarity: 'SR',
    emoji: '🏮',
    lore: 'S1 绝版限定：雪夜里替绒球指路的微缩摆件。',
  },
  {
    id: 's1_photo_aurora',
    name: '极光木屋胶片',
    category: 'photo',
    regionId: 'season_s1',
    realm: 'season',
    seasonId: 'S1',
    rarity: 'SR',
    emoji: '🌌',
    lore: 'S1 绝版限定：赛季结束后不再掉落的雪夜合影。',
  },
  {
    id: 's1_frag_ice',
    name: '初雪星晶',
    category: 'fragment',
    regionId: 'season_s1',
    realm: 'season',
    seasonId: 'S1',
    rarity: 'R',
    emoji: '❄️',
    lore: 'S1 绝版限定：融化极慢的冬日星尘结晶。',
  },
  {
    id: 's1_spec_holly',
    name: '冬青叶标本',
    category: 'specimen',
    regionId: 'season_s1',
    realm: 'season',
    seasonId: 'S1',
    rarity: 'N',
    emoji: '🌿',
    lore: 'S1 绝版限定：压在手账夹层里的节日绿意。',
  },
];

export const ALL_COLLECTIBLES: CollectibleItem[] = [
  ...PERMANENT_COLLECTIBLES,
  ...SEASON_S1_COLLECTIBLES,
];
