import React, { useEffect, useState } from 'react';
import { Home, Briefcase, BookOpen, Shirt, Sparkles, ChevronLeft, ChevronRight, Settings, Lock } from 'lucide-react';
import { OUTFITS, REGION_NODES } from './data/regions';

type Tab = 'home' | 'travel' | 'book' | 'wardrobe';

interface StarParticle {
  id: number;
  x: number;
  y: number;
}

const STORAGE_KEY = 'starry-paws-save-v1';

interface SaveData {
  unlockedOutfits: string[];
  equippedOutfitId: string;
  stardust: number;
  mood: number;
}

function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      const unlocked = Array.isArray(parsed.unlockedOutfits) && parsed.unlockedOutfits.length > 0
        ? Array.from(new Set(['daily', ...parsed.unlockedOutfits]))
        : ['daily'];
      return {
        unlockedOutfits: unlocked,
        equippedOutfitId: parsed.equippedOutfitId && unlocked.includes(parsed.equippedOutfitId)
          ? parsed.equippedOutfitId
          : 'daily',
        stardust: typeof parsed.stardust === 'number' ? parsed.stardust : 150,
        mood: typeof parsed.mood === 'number' ? parsed.mood : 92,
      };
    }
  } catch {
    // 忽略损坏的本地存档，回退到默认新用户状态
  }
  return {
    unlockedOutfits: ['daily'],
    equippedOutfitId: 'daily',
    stardust: 150,
    mood: 92,
  };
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

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [bubble, setBubble] = useState('在呢，摸摸我~');
  const [particles, setParticles] = useState<StarParticle[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // 忽略隐私模式写入限制
    }
  }, [save]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  };

  const unlockedList = OUTFITS.filter((o) => save.unlockedOutfits.includes(o.id));
  const currentOutfit = OUTFITS.find((o) => o.id === save.equippedOutfitId) || OUTFITS[0];
  const currentUnlockedIndex = Math.max(0, unlockedList.findIndex((o) => o.id === currentOutfit.id));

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

  return (
    <div className="min-h-screen flex justify-center bg-[#F4ECD8]">
      <div className="w-full max-w-[430px] min-h-screen bg-[#FDF8EE] relative flex flex-col shadow-xl overflow-hidden">

        {/* 轻提示 Toast */}
        {toast && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#5A4634] text-white text-xs font-medium shadow-lg">
            {toast}
          </div>
        )}

        {/* 顶部栏 */}
        <header className="px-4 pt-5 pb-2 flex items-center justify-between">
          <div className="px-3 py-1.5 rounded-full journal-card text-xs font-medium text-[#D97706] flex items-center gap-1.5">
            <span>❄️ S1 · 初雪与灯火</span>
            <span className="text-[#9C8873]">剩12天</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-full journal-card text-xs font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#EAB308]" />
              <span>{save.stardust.toLocaleString()}</span>
            </div>
            <button className="p-1.5 rounded-full journal-card">
              <Settings className="w-4 h-4 text-[#5A4634]" />
            </button>
          </div>
        </header>

        {/* 主内容区 */}
        <main className="flex-1 px-5 pb-28 overflow-y-auto">
          {activeTab === 'home' && (
            <div className="flex flex-col items-center pt-3">
              <div className="px-5 py-2 rounded-full journal-card text-sm font-medium mb-3 animate-bounce">
                {bubble}
              </div>

              <div className="relative w-full flex items-center justify-center my-1">
                <button onClick={prevOutfit} className="p-2 rounded-full journal-card z-10 active:scale-90 transition shrink-0">
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* 严格 4:5 比例宠物展示框 */}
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
                已解锁 {unlockedList.length} / {OUTFITS.length} · 当前第 {currentUnlockedIndex + 1} 套
              </div>

              <div className="flex gap-3 mt-4">
                <div className="px-4 py-1.5 rounded-full journal-card text-xs font-medium">
                  😊 满足 {save.mood}%
                </div>
                <div className="px-4 py-1.5 rounded-full journal-card text-xs font-medium">
                  ⚡ 能量 80/100
                </div>
              </div>

              <button
                onClick={() => setActiveTab('travel')}
                className="mt-5 w-full py-3.5 rounded-full bg-[#EAB308] text-white font-bold text-base shadow-md active:scale-95 transition flex items-center justify-center gap-2"
              >
                <Briefcase className="w-5 h-5" />
                去旅行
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

              <div className="p-4 rounded-2xl journal-card">
                <div className="text-sm font-bold mb-3">🧳 旅行行囊 (3/3)</div>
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
              </div>

              <div className="p-4 rounded-2xl journal-card">
                <div className="text-sm font-bold mb-2">🎁 可能带回的纪念品</div>
                <div className="flex justify-between text-xs text-center">
                  {['🥟 菜品', '🗿 摆件', '📷 照片', '💎 碎片', '🦋 标本'].map((item) => (
                    <span key={item} className="px-2 py-1.5 rounded-lg bg-[#FDF8EE]">{item}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'book' && (
            <div className="pt-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">绒迹博物志</h2>
                <span className="text-xs px-2.5 py-1 rounded-full journal-card">节点 {REGION_NODES.length} 个</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {REGION_NODES.map((node) => (
                  <div key={node.id} className="p-3 rounded-2xl journal-card">
                    <div className="text-xs text-[#9C8873]">
                      {node.realm === 'space' ? '✨ 星际' : '🌍 ' + node.parent}
                    </div>
                    <div className="text-sm font-bold mt-0.5">{node.name}</div>
                    <div className="text-[11px] text-[#B45309] mt-2">未点亮 · 0/15</div>
                  </div>
                ))}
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
                      {/* 衣橱缩略图 4:5 比例 */}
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

        {/* 底部悬浮胶囊导航栏 */}
        <nav className="absolute bottom-4 left-4 right-4 h-16 rounded-full journal-card flex items-center justify-around px-2">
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
