import { useEffect, useState } from "react";
import { TRAVEL_ITEMS } from "../data/catalog";
import type { ItemCategory, SaveState, TravelItem } from "../types/game";

interface ShopViewProps {
  save: SaveState;
  onBuyItem: (item: TravelItem) => void;
}

const CAT_LABEL: Record<ItemCategory, string> = {
  food: "食物",
  charm: "道具",
  compass: "星际补给",
};

export function ShopView({ save, onBuyItem }: ShopViewProps) {
  const [cat, setCat] = useState<ItemCategory>("food");
  const [toast, setToast] = useState<string | null>(null);
  const items = TRAVEL_ITEMS.filter((i) => i.category === cat);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 1600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="flex items-center justify-between">
        <h1 className="text-base font-semibold text-[#5A4634]">旅途小铺</h1>
        <span className="rounded-full border border-[#E5D7C1] bg-[#FAF4E8] px-3 py-1 text-xs font-semibold text-[#5A4634]">
          星尘 {save.stardust}
        </span>
      </header>

      <div className="grid grid-cols-3 gap-1.5 rounded-full border border-[#E5D7C1] bg-[#F5ECDC] p-1">
        {(["food", "charm", "compass"] as ItemCategory[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setCat(key)}
            className={`rounded-full py-1.5 text-[11px] font-medium transition ${
              cat === key ? "bg-[#FDF8EE] text-[#5A4634] shadow-2xs" : "text-[#8C7660]"
            }`}
          >
            {CAT_LABEL[key]}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2.5">
        {items.map((item) => {
          const owned = save.inventory[item.id] ?? 0;
          const canAfford = save.stardust >= item.cost;
          return (
            <article
              key={item.id}
              className="flex items-center gap-3 rounded-2xl border border-[#E5D7C1] bg-[#FAF4E8] p-3 shadow-2xs"
            >
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#E7D8C0] bg-[#EFE4D1]">
                {item.image && <img src={item.image} alt={item.name} className="h-full w-full object-contain" />}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-xs font-semibold text-[#5A4634]">{item.name}</span>
                  <span className="text-[10px] text-[#8C7660]">拥有 {owned}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#7D6752]">{item.desc}</p>
              </div>

              <button
                type="button"
                disabled={!canAfford}
                onClick={() => {
                  onBuyItem(item);
                  setToast(`已购入「${item.name}」`);
                }}
                className="shrink-0 rounded-full bg-[#D98254] px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#CA7448] disabled:bg-[#E5D7C1] disabled:text-[#8C7660]"
              >
                {item.cost} 购入
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
