import { useState } from "react";
import { COLLECTIBLES } from "../data/catalog";
import type { Collectible, CollectibleCategory, SaveState } from "../types/game";

interface CodexViewProps {
  save: SaveState;
}

const FILTER_TABS: { id: "all" | CollectibleCategory; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "photo", label: "照片" },
  { id: "recipe", label: "菜品" },
  { id: "specimen", label: "标本" },
  { id: "fragment", label: "碎片" },
];

const CATEGORY_LABEL: Record<CollectibleCategory, string> = {
  photo: "旅途照片",
  recipe: "风味配方",
  specimen: "自然标本",
  fragment: "星际碎片",
};

export function CodexView({ save }: CodexViewProps) {
  const [filter, setFilter] = useState<"all" | CollectibleCategory>("all");
  const [inspectItem, setInspectItem] = useState<Collectible | null>(null);

  const collectedAll = COLLECTIBLES.filter((c) => save.collectedIds.includes(c.id));
  const items = filter === "all" ? collectedAll : collectedAll.filter((c) => c.category === filter);

  const getTabCount = (tabId: "all" | CollectibleCategory) => {
    if (tabId === "all") {
      return {
        collected: collectedAll.length,
        total: COLLECTIBLES.length,
      };
    }
    return {
      collected: collectedAll.filter((c) => c.category === tabId).length,
      total: COLLECTIBLES.filter((c) => c.category === tabId).length,
    };
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="flex items-center justify-between">
        <h1 className="text-base font-semibold text-[#5A4634]">博物志图鉴</h1>
        <span className="rounded-full border border-[#E5D7C1] bg-[#FAF4E8] px-2.5 py-0.5 text-[11px] text-[#8C7660]">
          已收录 {collectedAll.length}/{COLLECTIBLES.length}
        </span>
      </header>

      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {FILTER_TABS.map((t) => {
          const { collected, total } = getTabCount(t.id);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`shrink-0 rounded-full border px-3 py-1 text-[11px] transition ${
                filter === t.id
                  ? "border-[#C98A5B] bg-[#C98A5B] text-white"
                  : "border-[#E5D7C1] bg-[#FAF4E8] text-[#7D6752]"
              }`}
            >
              {t.label} {collected}/{total}
            </button>
          );
        })}
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setInspectItem(item)}
              className="flex flex-col rounded-2xl border border-[#E2D2B8] bg-[#FAF4E8] p-2.5 text-left shadow-2xs transition hover:border-[#C98A5B]"
            >
              <div className="mb-2 aspect-square w-full overflow-hidden rounded-xl border border-[#E7D8C0] bg-[#EFE4D1]">
                {item.image && <img src={item.image} alt={item.title} className="h-full w-full object-contain" />}
              </div>
              <div className="truncate text-xs font-semibold text-[#5A4634]">{item.title}</div>
              <div className="mt-0.5 truncate text-[10px] text-[#8C7660]">
                {item.date} · {item.location}
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#DFCEB4] bg-[#FAF4E8] py-10 text-center text-xs text-[#8C7660]">
          该分类下暂无已收录藏品
        </div>
      )}

      {inspectItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2E22]/35 p-4 backdrop-blur-[2px]">
          <div className="flex w-full max-w-[360px] flex-col gap-3 rounded-2xl border border-[#E5D7C1] bg-[#FDF8EE] p-4 shadow-lg">
            <div className="aspect-square w-full overflow-hidden rounded-xl border border-[#E7D8C0] bg-[#EFE4D1]">
              {inspectItem.image && (
                <img src={inspectItem.image} alt={inspectItem.title} className="h-full w-full object-contain" />
              )}
            </div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#5A4634]">{inspectItem.title}</h3>
              <span className="rounded-full bg-[#F1DEC0] px-2 py-0.5 text-[10px] text-[#6D563F]">
                {CATEGORY_LABEL[inspectItem.category]}
              </span>
            </div>
            <div className="text-[11px] text-[#8C7660]">
              {inspectItem.date} · {inspectItem.location}
            </div>
            <button
              type="button"
              onClick={() => setInspectItem(null)}
              className="mt-1 w-full rounded-full bg-[#D98254] py-2 text-xs font-medium text-white"
            >
              关闭
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
