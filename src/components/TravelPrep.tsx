import { useState } from "react";
import { TRAVEL_ITEMS } from "../data/catalog";
import type { ItemCategory, SaveState } from "../types/game";

interface TravelPrepProps {
  save: SaveState;
  onEquipItem: (itemId: string) => void;
  onDepart: () => void;
  onClose: () => void;
}

const SLOT_META: { key: ItemCategory; label: string }[] = [
  { key: "food", label: "便当" },
  { key: "charm", label: "护身符" },
  { key: "compass", label: "星际罗盘" },
];

const TAB_LABEL: Record<ItemCategory, string> = {
  food: "食物",
  charm: "道具",
  compass: "星际补给",
};

export function TravelPrep({ save, onEquipItem, onDepart, onClose }: TravelPrepProps) {
  const [activeCategory, setActiveCategory] = useState<ItemCategory>("food");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const filteredItems = TRAVEL_ITEMS.filter(
    (i) => i.category === activeCategory && ((save.inventory[i.id] ?? 0) > 0 || save.loadout[i.category] === i.id),
  );

  const hasFood = Boolean(save.loadout.food && (save.inventory[save.loadout.food] ?? 0) > 0);
  const missingCharm = !save.loadout.charm;
  const hasEnergy = save.energy >= (save.loadout.compass ? 25 : 12);
  const canDepart = hasEnergy && hasFood;

  const hintText = save.loadout.compass
    ? "行囊里装着星际罗盘，小家伙这次可能会飞向遥远的星域。"
    : save.loadout.charm
    ? "护身符在轻轻晃动，旅途或许会飘向更远的风物之城。"
    : "小家伙会根据便当的风味，自己决定这次要去哪里逛逛～";

  const handleDepartClick = () => {
    if (!canDepart) return;
    if (missingCharm) {
      setConfirmOpen(true);
      return;
    }
    onDepart();
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-base font-semibold text-[#5A4634]">行囊整备</h1>
        <div className="flex items-center gap-1.5 text-[11px] text-[#5A4634]">
          <span className="rounded-full border border-[#E5D7C1] bg-[#FAF4E8] px-2.5 py-0.5">星尘 {save.stardust}</span>
          <span className="rounded-full border border-[#E5D7C1] bg-[#FAF4E8] px-2.5 py-0.5">
            能量 {save.energy}/{save.maxEnergy}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭行囊整备"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5D7C1] bg-[#FAF4E8] text-sm leading-none text-[#5A4634] transition hover:bg-[#EFE4D1]"
          >
            ×
          </button>
        </div>
      </header>

      {/* 行囊线索卡 */}
      <section className="rounded-2xl border border-[#E5D7C1] bg-[#FAF4E8] p-3.5 shadow-2xs">
        <div className="text-xs font-semibold text-[#5A4634]">这次会去哪里？</div>
        <p className="mt-1 text-xs leading-relaxed text-[#7D6752]">{hintText}</p>
      </section>

      {/* 行囊三格 */}
      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-[#5A4634]">行囊格子</h2>
        <div className="grid grid-cols-3 gap-2.5">
          {SLOT_META.map((slot) => {
            const equippedId = save.loadout[slot.key];
            const item = TRAVEL_ITEMS.find((i) => i.id === equippedId);
            return (
              <button
                key={slot.key}
                type="button"
                onClick={() => setActiveCategory(slot.key)}
                className="flex flex-col items-center justify-between rounded-2xl border border-[#E5D7C1] bg-[#FAF4E8] p-3 text-center shadow-2xs"
              >
                <span className="text-xs font-medium text-[#5A4634]">{slot.label}</span>
                {item ? (
                  <>
                    <div className="my-2 h-14 w-14 overflow-hidden rounded-xl border border-[#E7D8C0] bg-[#EFE4D1]">
                      {item.image && <img src={item.image} alt={item.name} className="h-full w-full object-contain" />}
                    </div>
                    <span className="w-full truncate text-[11px] text-[#7D6752]">{item.name}</span>
                  </>
                ) : (
                  <div className="my-2 flex h-14 w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#D8C5AA] bg-[#FDF8EE] text-[#9A846D]">
                    <span className="text-lg leading-none">+</span>
                    <span className="mt-1 text-[10px]">{slot.key === "food" ? "必选" : "点击装配"}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 背包分类与物品 */}
      <section className="flex flex-col gap-2.5">
        <div className="grid grid-cols-3 gap-1.5 rounded-full border border-[#E5D7C1] bg-[#F5ECDC] p-1">
          {(["food", "charm", "compass"] as ItemCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full py-1.5 text-[11px] font-medium transition ${
                activeCategory === cat ? "bg-[#FDF8EE] text-[#5A4634] shadow-2xs" : "text-[#8C7660]"
              }`}
            >
              {TAB_LABEL[cat]}
            </button>
          ))}
        </div>

        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-3 gap-2.5">
            {filteredItems.map((item) => {
              const owned = save.inventory[item.id] ?? 0;
              const equipped = save.loadout[item.category] === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onEquipItem(item.id)}
                  className={`flex flex-col items-center rounded-2xl border p-2.5 text-center transition ${
                    equipped ? "border-[#D98254] bg-[#FFF4E8]" : "border-[#E5D7C1] bg-[#FAF4E8]"
                  }`}
                >
                  <div className="my-1.5 h-12 w-12 overflow-hidden rounded-xl border border-[#E7D8C0] bg-[#EFE4D1]">
                    {item.image && <img src={item.image} alt={item.name} className="h-full w-full object-contain" />}
                  </div>
                  <span className="w-full truncate text-[11px] font-medium text-[#5A4634]">{item.name}</span>
                  <span className="mt-0.5 text-[9px] text-[#8C7660]">拥有 {owned}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#DFCEB4] bg-[#FAF4E8] py-8 text-center text-xs text-[#8C7660]">
            当前分类暂无库存，可前往「小铺」补货
          </div>
        )}
      </section>

      {/* 出发按钮 */}
      <div className="pt-1">
        <button
          type="button"
          onClick={handleDepartClick}
          disabled={!canDepart}
          className="w-full rounded-full bg-[#D98254] py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#CA7448] active:scale-[0.99] disabled:opacity-45"
        >
          启程出发
        </button>
        <p className="mt-1.5 text-center text-[11px] text-[#8C7660]">
          {!hasFood
            ? "请先装配一份便当后再出发"
            : !hasEnergy
            ? "能量不足，回手账页摸一摸休息一下吧"
            : "出发后将自动揭示本次目的地"}
        </p>
      </div>

      {/* 未装配护身符提醒 */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2E22]/35 p-4 backdrop-blur-[2px]">
          <div className="flex w-full max-w-[340px] flex-col gap-3 rounded-2xl border border-[#E5D7C1] bg-[#FDF8EE] p-4 shadow-lg">
            <h3 className="text-sm font-semibold text-[#5A4634]">未装配护身符</h3>
            <p className="text-xs leading-relaxed text-[#7D6752]">便当已备好，但当前没有装配护身符，确定直接出发吗？</p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-full border border-[#E5D7C1] bg-[#FAF4E8] py-2 text-xs text-[#5A4634]"
              >
                再挑挑看
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  onDepart();
                }}
                className="rounded-full bg-[#D98254] py-2 text-xs font-medium text-white"
              >
                直接出发
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
