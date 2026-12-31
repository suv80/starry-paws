import React, { useEffect, useMemo, useState } from 'react';
import {
  Home,
  Briefcase,
  BookOpen,
  Shirt,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Settings,
  Lock,
  CheckCircle2,
  Gift,
  X,
  RotateCcw,
} from 'lucide-react';
import { OUTFITS, REGION_NODES } from './data/regions';
import {
  ALL_COLLECTIBLES,
  CATEGORIES,
  PERMANENT_COLLECTIBLES,
  SEASON_S1_COLLECTIBLES,
  type CategoryType,
  type CollectibleItem,
} from './data/collectibles';

type Tab = 'home' | 'travel' | 'book' | 'wardrobe';
type BookRealmTab = 'earth' | 'space' | 'season';

interface StarParticle {
  id: number;
  x: number;
  y: number;
}

interface TravelState {
  active: boolean;
  targetRealm: 'earth' | 'space';
  targetRegionId: string;
  endsAt: number; // 时间戳 (ms)
}

interface SaveData {
  unlockedOutfits: string[];
  equippedOutfitId: string;
  stardust: number;
  mood: number;
  energy: number;
  unlockedCollectibles: Record<string, string>; // id -> 解锁日期
  travel: TravelState | null;
}

const STORAGE_KEY_V2 = 'starry-paws-save-v2';
const STORAGE_KEY_V1 = 'starry-paws-save-v1';
const TRIP_DURATION_MS = 60 * 1000; // MVP 体验版：60秒归来（正式版可改回小时级）

function defaultSave(): SaveData {
  return {
    unlockedOutfits: ['daily'],
    equippedOutfitId: 'daily',
    stardust: 150,
    mood: 92,
    energy: 80,
    unlockedCollectibles: {},
    travel: null,
  };
}

function loadSave(): SaveData {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const p = JSON.parse(rawV2) as Partial<SaveData>;
      const unlocked = Array.isArray(p.unlockedOutfits) && p.unlockedOutfits.length > 0
        ? Array.from(new Set(['daily', ...p.unlockedOutfits]))
        : ['daily'];
      return {
        unlockedOutfits: unlocked,
        equippedOutfitId: p.equippedOutfitId && unlocked.includes(p.equippedOutfitId) ? p.equippedOutfitId : 'daily',
        stardust: typeof p.stardust === 'number' ? p.stardust : 150,
        mood: typeof p.mood === 'number' ? p.mood : 92,
        energy: typeof p.energy === 'number' ? p.energy : 80,
        unlockedCollectibles: p.unlockedCollectibles && typeof p.unlockedCollectibles === 'object' ? p.unlockedCollectibles : {},
        travel: p.travel && typeof p.travel.endsAt === 'number' ? p.travel : null,
      };
    }
    const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const p = JSON.parse(rawV1) as Partial<SaveData>;
      const unlocked = Array.isArray(p.unlockedOutfits) && p.unlockedOutfits.length > 0
        ? Array.from(new Set(['daily', ...p.unlockedOutfits]))
        : ['daily'];
      return {
        ...defaultSave(),
        unlockedOutfits: unlocked,
        equippedOutfitId: p.equippedOutfitId && unlocked.includes(p.equippedOutfitId) ? p.equippedOutfitId : 'daily',
        stardust: typeof p.stardust === 'number' ? p.stardust : 150,
        mood: typeof p.mood === 'number' ? p.mood : 92,
      };
    }
  } catch {
    // 忽略损坏存档
  }
  return defaultSave();
}

function ItemIcon({ id, emoji, name, className }: { id: string; emoji: string; name: string; className?: string }) {
  const candidates = [`/items/${id}.jpeg`, `/items/${id}.jpg`, `/items/${id}.png`];
  const [extIndex, setExtIndex] = useState(0);

  if (extIndex >= candidates.length) {
    return <span className="text-2xl select-none">{emoji}</span>;
  }
  return (
    <img
      src={candidates[extIndex]}
      alt={name}
      onError={() => setExtIndex((i) => i + 1)}
      className={className}
      draggable={false}
    />
  );
}

function PetImage({ id, emoji, name, className }: { id: string; emoji: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div className="text-7xl select-none">{emoji}</div>;
  }
  return (
    <img
      src={`/pets/${id}.png`}
      alt={name}
      onError={() => setFailed(true)}
      className={className}
      draggable={false}
    />
  );
}

function formatDateShort(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [bubble, setBubble] = useState('在呢，摸摸我~');
  const [particles, setParticles] = useState<StarParticle[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [rewardModal, setRewardModal] = useState<{ regionName: string; items: CollectibleItem[]; stardustBonus: number } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // 图鉴筛选状态
  const [bookCategory, setBookCategory] = useState<'all' | CategoryType>('all');
  const [bookRealm, setBookRealm] = useState<BookRealmTab>('earth');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(save));
    } catch {
      // 忽略存储限制
    }
  }, [save]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  };

  const unlockedList = OUTFITS.filter((o) => save.unlockedOutfits.includes(o.id));
  const currentOutfit = OUTFITS.find((o) => o.id === save.equippedOutfitId) || OUTFITS[0];
  const currentUnlockedIndex = Math.max(0, unlockedList.findIndex((o) => o.id === currentOutfit.id));

  const remainingMs = save.travel?.active ? Math.max(0, save.travel.endsAt - now) : 0;
  const isTravelReady = Boolean(save.travel?.active && remainingMs === 0);

  const handlePetClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();

    setParticles((prev) => [...prev, { id, x, y }]);
    setSave((prev) => ({
      ...prev,
      stardust: prev.stardust + 1,
      mood: Math.min(100, prev.mood + 1),
    }));

    const lines = ['好舒服呀~', '肚子上的星星亮啦!', '想和你去旅行~', '蹭蹭你的手心✨'];
    setBubble(lines[Math.floor(Math.random() * lines.length)]);

    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 800);
  };

  const prevOutfit = () => {
    if (unlockedList.length <= 1) {
      showToast('去「衣橱」解锁更多服装吧~');
      return;
    }
    const nextIdx = (currentUnlockedIndex - 1 + unlockedList.length) % unlockedList.length;
    setSave((prev) => ({ ...prev, equippedOutfitId: unlockedList[nextIdx].id }));
  };

  const nextOutfit = () => {
    if (unlockedList.length <= 1) {
      showToast('去「衣橱」解锁更多服装吧~');
      return;
    }
    const nextIdx = (currentUnlockedIndex + 1) % unlockedList.length;
    setSave((prev) => ({ ...prev, equippedOutfitId: unlockedList[nextIdx].id }));
  };

  const handleOutfitCardClick = (outfitId: string) => {
    const target = OUTFITS.find((o) => o.id === outfitId);
    if (!target) return;

    if (save.unlockedOutfits.includes(target.id)) {
      setSave((prev) => ({ ...prev, equippedOutfitId: target.id }));
      setActiveTab('home');
      return;
    }

    if (save.stardust < target.unlockCost) {
      showToast(`星尘不足，还需要 ${target.unlockCost - save.stardust} 星尘`);
      return;
    }

    setSave((prev) => ({
      ...prev,
      stardust: prev.stardust - target.unlockCost,
      unlockedOutfits: [...prev.unlockedOutfits, target.id],
      equippedOutfitId: target.id,
    }));
    showToast(`已解锁「${target.name}」!`);
  };

  const startTravel = () => {
    if (save.travel?.active) {
      showToast('已经在旅途中啦~');
      return;
    }
    if (save.energy < 20) {
      showToast('能量不足 20，先摸摸宠物或稍后再出发');
      return;
    }

    // 80% 地球 / 20% 星际
    const targetRealm: 'earth' | 'space' = Math.random() < 0.8 ? 'earth' : 'space';
    const pool = REGION_NODES.filter((n) => n.realm === targetRealm);
    const totalWeight = pool.reduce((sum, n) => sum + n.dropWeight, 0);
    let r = Math.random() * totalWeight;
    let chosen = pool[0];
    for (const node of pool) {
      r -= node.dropWeight;
      if (r <= 0) {
        chosen = node;
        break;
      }
    }

    setSave((prev) => ({
      ...prev,
      energy: Math.max(0, prev.energy - 20),
      travel: {
        active: true,
        targetRealm,
        targetRegionId: chosen.id,
        endsAt: Date.now() + TRIP_DURATION_MS,
      },
    }));
    showToast(`出发前往 ${chosen.realm === 'space' ? '✨' : '🌍'} ${chosen.name}！`);
  };

  const claimTravel = () => {
    if (!save.travel?.active) return;
    const region = REGION_NODES.find((n) => n.id === save.travel?.targetRegionId) || REGION_NODES[0];
    const regionItems = PERMANENT_COLLECTIBLES.filter((c) => c.regionId === region.id);

    // 每次归来随机带回 2 件常驻物品
    const shuffled = [...regionItems].sort(() => Math.random() - 0.5);
    const picked: CollectibleItem[] = shuffled.slice(0, 2);

    // S1 绝版赛季掉落池（35% 概率额外带回 1 件）
    if (Math.random() < 0.35 && SEASON_S1_COLLECTIBLES.length > 0) {
      const s1Item = SEASON_S1_COLLECTIBLES[Math.floor(Math.random() * SEASON_S1_COLLECTIBLES.length)];
      picked.push(s1Item);
    }

    const today = formatDateShort();
    const stardustBonus = 35;

    setSave((prev) => {
      const nextUnlocked = { ...prev.unlockedCollectibles };
      for (const item of picked) {
        if (!nextUnlocked[item.id]) {
          nextUnlocked[item.id] = today;
        }
      }
      return {
        ...prev,
        stardust: prev.stardust + stardustBonus,
        energy: Math.min(100, prev.energy + 10),
        unlockedCollectibles: nextUnlocked,
        travel: null,
      };
    });

    setRewardModal({
      regionName: region.name,
      items: picked,
      stardustBonus,
    });
  };

  const bookItems = useMemo(() => {
    const base =
      bookRealm === 'season'
        ? SEASON_S1_COLLECTIBLES
        : PERMANENT_COLLECTIBLES.filter((c) => c.realm === bookRealm);
    const filtered =
      bookCategory === 'all'
        ? base
        : base.filter((c) => c.category === bookCategory);

    const rarityRank: Record<CollectibleItem['rarity'], number> = {
      SR: 0,
      R: 1,
      N: 2,
    };

    return [...filtered].sort((a, b) => {
      const aUnlocked = Boolean(save.unlockedCollectibles[a.id]);
      const bUnlocked = Boolean(save.unlockedCollectibles[b.id]);
      if (aUnlocked !== bUnlocked) return aUnlocked ? -1 : 1;
      if (rarityRank[a.rarity] !== rarityRank[b.rarity]) {
        return rarityRank[a.rarity] - rarityRank[b.rarity];
      }
      return a.name.localeCompare(b.name, 'zh-CN');
    });
  }, [bookCategory, bookRealm, save.unlockedCollectibles]);

  const unlockedBookCount = Object.keys(save.unlockedCollectibles).length;
  const bookPercent = Math.round((unlockedBookCount / ALL_COLLECTIBLES.length) * 100);

  const travelRegion = save.travel
    ? REGION_NODES.find((n) => n.id === save.travel?.targetRegionId)
    : undefined;

  return (
    <div className="h-[100dvh] w-full flex justify-center bg-[#F4ECD8] overflow-hidden">
      <div className="w-full max-w-[430px] h-full bg-[#FDF8EE] relative flex flex-col shadow-xl overflow-hidden">

        {toast && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#5A4634] text-white text-xs font-medium shadow-lg whitespace-nowrap">
            {toast}
          </div>
        )}

        {/* 固定顶部栏 */}
        <header className="shrink-0 px-4 pt-5 pb-2 flex items-center justify-between bg-[#FDF8EE] z-10">
          <div className="px-3 py-1.5 rounded-full journal-card text-xs font-medium text-[#D97706] flex items-center gap-1.5">
            <span>❄️ S1 · 初雪与灯火</span>
            <span className="text-[#9C8873]">剩12天</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-full journal-card text-xs font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#EAB308]" />
              <span>{save.stardust.toLocaleString()}</span>
            </div>
            <button onClick={() => setSettingsOpen(true)} className="p-1.5 rounded-full journal-card active:scale-95">
              <Settings className="w-4 h-4 text-[#5A4634]" />
            </button>
          </div>
        </header>

        {/* 中间独立滚动区域 */}
        <main className="flex-1 min-h-0 px-5 pb-24 overflow-y-auto overscroll-contain">
          {activeTab === 'home' && (
            <div className="flex flex-col items-center pt-3">
              <div className="px-5 py-2 rounded-full journal-card text-sm font-medium mb-3 animate-bounce">
                {save.travel?.active
                  ? isTravelReady
                    ? '我回来啦！快收礼物~'
                    : `正在「${travelRegion?.name || '远方'}」旅行中...`
                  : bubble}
              </div>

              <div className="relative w-full flex items-center justify-center my-1">
                <button onClick={prevOutfit} className="p-2 rounded-full journal-card z-10 active:scale-90 transition shrink-0">
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div
                  onClick={handlePetClick}
                  className="relative w-64 aspect-[4/5] mx-2 rounded-3xl bg-white/90 border-2 border-[#EFE5D1] flex flex-col items-center justify-center cursor-pointer active:scale-95 transition select-none overflow-hidden shadow-sm"
                >
                  <PetImage
                    key={currentOutfit.id}
                    id={currentOutfit.id}
                    emoji={currentOutfit.emoji}
                    name={currentOutfit.name}
                    className="w-full h-full object-cover"
                  />

                  {particles.map((p) => (
                    <span
                      key={p.id}
                      className="pointer-events-none absolute text-xl animate-ping"
                      style={{ left: p.x - 10, top: p.y - 10 }}
                    >
                      ✨
                    </span>
                  ))}
                </div>

                <button onClick={nextOutfit} className="p-2 rounded-full journal-card z-10 active:scale-90 transition shrink-0">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="text-sm font-bold mt-2">{currentOutfit.name}</div>
              <div className="text-xs text-[#9C8873] mt-0.5">
                已解锁 {unlockedList.length} / {OUTFITS.length} · 图鉴 {bookPercent}%
              </div>

              <div className="flex gap-3 mt-4">
                <div className="px-4 py-1.5 rounded-full journal-card text-xs font-medium">
                  😊 满足 {save.mood}%
                </div>
                <div className="px-4 py-1.5 rounded-full journal-card text-xs font-medium">
                  ⚡ 能量 {save.energy}/100
                </div>
              </div>

              <button
                onClick={() => setActiveTab('travel')}
                className="mt-5 w-full py-3.5 rounded-full bg-[#EAB308] text-white font-bold text-base shadow-md active:scale-95 transition flex items-center justify-center gap-2"
              >
                <Briefcase className="w-5 h-5" />
                {save.travel?.active ? (isTravelReady ? '收取旅行纪念品' : '查看旅行进度') : '去旅行'}
              </button>
            </div>
          )}

          {activeTab === 'travel' && (
            <div className="pt-4 space-y-4">
              <h2 className="text-lg font-bold text-center">准备出发</h2>

              <div className="p-3 rounded-2xl journal-card flex items-center justify-between text-xs font-bold">
                <span className="text-[#B45309]">🌍 地球航线 80%</span>
                <span className="text-[#4A4684]">✨ 星际探索 20%</span>
              </div>
              <div className="h-3 w-full rounded-full overflow-hidden flex border border-[#EFE5D1]">
                <div className="w-[80%] bg-[#D99B52]" />
                <div className="w-[20%] bg-[#4A4684]" />
              </div>

              <div className="p-4 rounded-2xl journal-card space-y-3">
                <div className="text-sm font-bold">🧳 旅行行囊 (3/3)</div>
                <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                  <div className="p-3 rounded-xl bg-[#FDF8EE] border border-[#EFE5D1]">
                    <div className="text-2xl mb-1">🍪</div>
                    <div className="font-medium">星光饼干</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FDF8EE] border border-[#EFE5D1]">
                    <div className="text-2xl mb-1">📷</div>
                    <div className="font-medium">胶片相机</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FDF8EE] border border-[#EFE5D1]">
                    <div className="text-2xl mb-1">🧣</div>
                    <div className="font-medium">小披风</div>
                  </div>
                </div>
                <div className="text-[11px] text-[#9C8873]">
                  S1 赛季期间归来有 35% 概率额外带回 1 件绝版限定纪念品。
                </div>
              </div>

              {!save.travel?.active ? (
                <button
                  onClick={startTravel}
                  className="w-full py-3.5 rounded-full bg-[#EAB308] text-white font-bold text-base shadow-md active:scale-95 transition flex items-center justify-center gap-2"
                >
                  <Briefcase className="w-5 h-5" />
                  挥手送它出发（测试 60s）
                </button>
              ) : (
                <div className="p-4 rounded-2xl journal-card space-y-3 text-center">
                  <div className="text-xs text-[#9C8873]">
                    目的地：{travelRegion?.realm === 'space' ? '✨ 星际' : '🌍 ' + travelRegion?.parent} · {travelRegion?.name}
                  </div>
                  <div className="text-2xl font-bold text-[#B45309]">
                    {isTravelReady ? '已抵达归途！' : `${Math.ceil(remainingMs / 1000)} 秒后归来`}
                  </div>
                  <button
                    onClick={claimTravel}
                    className={`w-full py-3 rounded-full font-bold text-sm transition flex items-center justify-center gap-2 ${
                      isTravelReady
                        ? 'bg-[#EAB308] text-white shadow-md active:scale-95'
                        : 'bg-[#FDF2D8] text-[#B45309] active:scale-95'
                    }`}
                  >
                    <Gift className="w-4 h-4" />
                    {isTravelReady ? '拆开纪念品并点亮图鉴' : '测试：提前召回结算'}
                  </button>
                </div>
              )}

              <div className="p-4 rounded-2xl journal-card">
                <div className="text-sm font-bold mb-2">🎁 五维纪念品池</div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {['🥟 菜品', '🗿 摆件', '📷 照片', '💎 碎片', '🦋 标本'].map((item) => (
                    <span key={item} className="px-2.5 py-1 rounded-lg bg-[#FDF8EE]">{item}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'book' && (
            <div className="pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">绒迹博物志</h2>
                <span className="text-xs px-2.5 py-1 rounded-full journal-card text-[#B45309] font-medium">
                  已点亮 {unlockedBookCount}/{ALL_COLLECTIBLES.length} ({bookPercent}%)
                </span>
              </div>

              {/* 航线/赛季切换 */}
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl journal-card text-xs font-medium">
                {[
                  { id: 'earth', label: '🌍 常驻地球' },
                  { id: 'space', label: '✨ 星际探索' },
                  { id: 'season', label: '❄️ S1绝版' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setBookRealm(t.id as BookRealmTab)}
                    className={`py-2 rounded-xl transition ${
                      bookRealm === t.id ? 'bg-[#FDF2D8] text-[#B45309] font-bold' : 'text-[#9C8873]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* 五维分类过滤 */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setBookCategory(c.id)}
                    className={`px-3 py-1 rounded-full text-xs shrink-0 transition ${
                      bookCategory === c.id
                        ? 'bg-[#EAB308] text-white font-bold'
                        : 'journal-card text-[#5A4634]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {bookItems.map((item) => {
                  const unlockedDate = save.unlockedCollectibles[item.id];
                  const isUnlocked = Boolean(unlockedDate);
                  return (
                    <div
                      key={item.id}
                      onClick={() => showToast(isUnlocked ? item.lore : '去旅行随机带回即可点亮')}
                      className={`p-2.5 rounded-2xl journal-card cursor-pointer active:scale-[0.98] transition flex flex-col ${
                        isUnlocked ? 'ring-1 ring-[#EAB308]/45 bg-white' : 'opacity-75 bg-[#FAF5EA]'
                      }`}
                    >
                      <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[#FDF8EE] border border-[#EFE5D1] flex items-center justify-center mb-2">
                        {isUnlocked ? (
                          <ItemIcon
                            id={item.id}
                            emoji={item.emoji}
                            name={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center text-[#9C8873] gap-1">
                            <span className="text-3xl opacity-55">❓</span>
                            <span className="text-[10px] tracking-wide">未点亮</span>
                          </div>
                        )}

                        <span
                          className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold backdrop-blur-xs ${
                            item.rarity === 'SR'
                              ? 'bg-[#FDF2D8]/95 text-[#B45309]'
                              : item.rarity === 'R'
                              ? 'bg-[#EEF2FF]/95 text-[#4A4684]'
                              : 'bg-white/90 text-[#7A6652]'
                          }`}
                        >
                          {item.rarity}
                        </span>

                        <span className="absolute top-1.5 right-1.5 p-1 rounded-full bg-white/90 shadow-xs">
                          {isUnlocked ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#D97706]" />
                          ) : (
                            <Lock className="w-3 h-3 text-[#9C8873]" />
                          )}
                        </span>
                      </div>

                      <div className="text-xs font-bold text-[#5A4634] truncate">
                        {isUnlocked ? item.name : '未点亮图鉴'}
                      </div>
                      <div className="text-[10px] text-[#9C8873] mt-0.5 truncate">
                        {isUnlocked ? `已收录 · ${unlockedDate}` : '旅途归来解锁'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'wardrobe' && (
            <div className="pt-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">宠物衣橱</h2>
                <span className="text-xs px-2.5 py-1 rounded-full journal-card text-[#B45309] font-medium">
                  已解锁 {unlockedList.length} / {OUTFITS.length}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {OUTFITS.map((o) => {
                  const unlocked = save.unlockedOutfits.includes(o.id);
                  const equipped = o.id === currentOutfit.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => handleOutfitCardClick(o.id)}
                      className={`p-3 rounded-2xl journal-card text-left transition active:scale-95 relative ${
                        equipped ? 'ring-2 ring-[#EAB308]' : ''
                      }`}
                    >
                      <div className="w-full aspect-[4/5] rounded-xl bg-[#FDF8EE] mb-2 overflow-hidden flex items-center justify-center relative">
                        <PetImage
                          id={o.id}
                          emoji={o.emoji}
                          name={o.name}
                          className={`w-full h-full object-cover ${unlocked ? '' : 'grayscale opacity-50'}`}
                        />
                        {!unlocked && (
                          <div className="absolute inset-0 bg-[#5A4634]/25 flex flex-col items-center justify-center text-white">
                            <div className="p-2 rounded-full bg-[#5A4634]/70 mb-1">
                              <Lock className="w-4 h-4" />
                            </div>
                            <span className="text-[11px] font-bold bg-[#5A4634]/70 px-2 py-0.5 rounded-full">
                              {o.unlockCost} 星尘
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="text-sm font-bold flex items-center justify-between">
                        <span>{o.name}</span>
                        {equipped && <span className="text-[10px] text-[#B45309]">穿着中</span>}
                      </div>
                      <div className="text-[11px] text-[#9C8873]">
                        {unlocked ? o.tag : o.unlockHint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </main>

        {/* 归来结算弹窗 */}
        {rewardModal && (
          <div className="absolute inset-0 z-40 bg-[#5A4634]/45 flex items-center justify-center p-5">
            <div className="w-full rounded-3xl bg-[#FDF8EE] border-2 border-[#EFE5D1] p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="text-base font-bold">🎁 归来收获 · {rewardModal.regionName}</div>
                <button onClick={() => setRewardModal(null)} className="p-1 rounded-full journal-card">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-[#B45309] font-medium">
                获得 +{rewardModal.stardustBonus} 星尘，以下纪念品已同步点亮博物志：
              </div>
              <div className="space-y-2">
                {rewardModal.items.map((item, idx) => (
                  <div key={`${item.id}-${idx}`} className="p-3 rounded-2xl journal-card flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#FDF8EE] border border-[#EFE5D1] flex items-center justify-center shrink-0"><ItemIcon id={item.id} emoji={item.emoji} name={item.name} className="w-full h-full object-cover" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold truncate">{item.name}</div>
                      <div className="text-[11px] text-[#9C8873]">
                        {item.realm === 'season' ? '❄️ S1 绝版限定' : item.realm === 'space' ? '✨ 星际' : '🌍 常驻'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  setRewardModal(null);
                  setActiveTab('book');
                }}
                className="w-full py-3 rounded-full bg-[#EAB308] text-white font-bold text-sm active:scale-95"
              >
                去博物志查看
              </button>
            </div>
          </div>
        )}

        {/* 简单设置/重置存档弹窗 */}
        {settingsOpen && (
          <div className="absolute inset-0 z-40 bg-[#5A4634]/45 flex items-center justify-center p-5">
            <div className="w-full rounded-3xl bg-[#FDF8EE] border-2 border-[#EFE5D1] p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="text-base font-bold">⚙️ 设置与存档</div>
                <button onClick={() => setSettingsOpen(false)} className="p-1 rounded-full journal-card">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-[#9C8873] leading-relaxed">
                当前采用浏览器本地存档（新用户初始 150 星尘、仅解锁「日常」1 套）。
              </div>
              <button
                onClick={() => {
                  localStorage.removeItem(STORAGE_KEY_V2);
                  localStorage.removeItem(STORAGE_KEY_V1);
                  setSave(defaultSave());
                  setSettingsOpen(false);
                  showToast('已重置为新用户初始存档');
                }}
                className="w-full py-2.5 rounded-full journal-card text-xs font-bold text-[#B45309] flex items-center justify-center gap-1.5 active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重置本地存档
              </button>
            </div>
          </div>
        )}

        {/* 永远固定在底部的悬浮胶囊导航栏 */}
        <nav className="absolute bottom-4 left-4 right-4 h-16 rounded-full journal-card flex items-center justify-around px-2 z-20 bg-white/95 backdrop-blur-sm">
          {[
            { id: 'home', label: '首页', icon: Home },
            { id: 'travel', label: '旅行', icon: Briefcase },
            { id: 'book', label: '图鉴', icon: BookOpen },
            { id: 'wardrobe', label: '衣橱', icon: Shirt },
          ].map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id as Tab)}
                className={`flex flex-col items-center justify-center w-16 h-12 rounded-full transition ${
                  active ? 'bg-[#FDF2D8] text-[#B45309] font-bold' : 'text-[#9C8873]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] mt-0.5">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
