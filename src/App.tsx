import React, { useState } from 'react';
import { Home, Briefcase, BookOpen, Shirt, Sparkles, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { OUTFITS, REGION_NODES } from './data/regions';

type Tab = 'home' | 'travel' | 'book' | 'wardrobe';

interface StarParticle {
  id: number;
  x: number;
  y: number;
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
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [outfitIndex, setOutfitIndex] = useState(0);
  const [mood, setMood] = useState(92);
  const [stardust, setStardust] = useState(1280);
  const [bubble, setBubble] = useState('在呢，摸摸我~');
  const [particles, setParticles] = useState<StarParticle[]>([]);

  const currentOutfit = OUTFITS[outfitIndex];

  const handlePetClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();

    setParticles((prev) => [...prev, { id, x, y }]);
    setStardust((s) => s + 1);
    setMood((m) => Math.min(100, m + 1));

    const lines = ['好舒服呀~', '肚子上的星星亮啦!', '想和你去旅行~', '蹭蹭你的手心✨'];
    setBubble(lines[Math.floor(Math.random() * lines.length)]);

    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 800);
  };

  const prevOutfit = () => setOutfitIndex((i) => (i - 1 + OUTFITS.length) % OUTFITS.length);
  const nextOutfit = () => setOutfitIndex((i) => (i + 1) % OUTFITS.length);

  return (
    <div className="min-h-screen flex justify-center bg-[#F4ECD8]">
      <div className="w-full max-w-[430px] min-h-screen bg-[#FDF8EE] relative flex flex-col shadow-xl overflow-hidden">
        
        {/* 顶部栏 */}
        <header className="px-4 pt-5 pb-2 flex items-center justify-between">
          <div className="px-3 py-1.5 rounded-full journal-card text-xs font-medium text-[#D97706] flex items-center gap-1.5">
            <span>❄️ S1 · 初雪与灯火</span>
            <span className="text-[#9C8873]">剩12天</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-full journal-card text-xs font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#EAB308]" />
              <span>{stardust.toLocaleString()}</span>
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
                {currentOutfit.tag} · ({outfitIndex + 1} / {OUTFITS.length})
              </div>

              <div className="flex gap-3 mt-4">
                <div className="px-4 py-1.5 rounded-full journal-card text-xs font-medium">
                  😊 满足 {mood}%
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
              <h2 className="text-lg font-bold">宠物衣橱 ({OUTFITS.length})</h2>
              <div className="grid grid-cols-2 gap-3">
                {OUTFITS.map((o, idx) => (
                  <button
                    key={o.id}
                    onClick={() => { setOutfitIndex(idx); setActiveTab('home'); }}
                    className={`p-3 rounded-2xl journal-card text-left transition active:scale-95 ${
                      idx === outfitIndex ? 'ring-2 ring-[#EAB308]' : ''
                    }`}
                  >
                    {/* 衣橱缩略图也同步 4:5 比例 */}
                    <div className="w-full aspect-[4/5] rounded-xl bg-[#FDF8EE] mb-2 overflow-hidden flex items-center justify-center">
                      <PetImage id={o.id} emoji={o.emoji} name={o.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="text-sm font-bold">{o.name}</div>
                    <div className="text-[11px] text-[#9C8873]">{o.tag}</div>
                  </button>
                ))}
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
