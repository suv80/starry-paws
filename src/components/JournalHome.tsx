import { useEffect, useState } from "react";
import { COLLECTIBLES, DESTINATIONS, PET_ART } from "../data/catalog";
import type { Collectible, SaveState } from "../types/game";

interface JournalHomeProps {
  save: SaveState;
  onPetTap: () => void;
  onOpenPrep: () => void;
  onClaimTrip: () => void;
  onOpenSettings: () => void;
}

const CATEGORY_LABEL: Record<Collectible["category"], string> = {
  photo: "旅途照片",
  recipe: "风味配方",
  specimen: "自然标本",
  fragment: "星际碎片",
};

function formatRemaining(ms: number): string {
  const totalMin = Math.max(0, Math.ceil(ms / 60000));
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hours > 0) return `${hours} 小时 ${mins} 分`;
  return `${mins} 分钟`;
}

export function JournalHome({ save, onPetTap, onOpenPrep, onClaimTrip, onOpenSettings }: JournalHomeProps) {
  const [now, setNow] = useState(() => Date.now());
  const [inspectItem, setInspectItem] = useState<Collectible | null>(null);

  useEffect(() => {
    if (save.petState !== "traveling") return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [save.petState]);

  const destination = DESTINATIONS.find((d) => d.id === save.destinationId) ?? DESTINATIONS[0];
  const collected = COLLECTIBLES.filter((c) => save.collectedIds.includes(c.id));

  const totalMs = destination.durationHours * 60 * 60 * 1000;
  const remainingMs = save.petState === "traveling" && save.tripEndAt ? Math.max(0, save.tripEndAt - now) : 0;
  const progressPct =
    totalMs > 0 ? Math.min(100, Math.max(4, Math.round(((totalMs - remainingMs) / totalMs) * 100))) : 100;

  const statusLabel =
    save.petState === "traveling" ? `旅途中 · ${destination.name}` : save.petState === "returned" ? "包裹待拆" : "在家";

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* 顶栏状态 */}
      <header className="flex items-center justify-between gap-2 rounded-2xl border border-[#E5D7C1] bg-[#FAF4E8] px-3 py-2.5 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="relative h-10 w-10 shrink-0 rounded-full border border-[#DFCEB4] bg-[#F3E9D8]">
            <img src={PET_ART.avatar} alt={save.petName} className="h-full w-full rounded-full object-contain" />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-[#C98A5B] px-1.5 text-[9px] font-semibold text-white">
              Lv.{save.level}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-[#5A4634]">{save.petName}</span>
              <button
                type="button"
                onClick={onOpenSettings}
                className="rounded-full border border-[#E5D7C1] bg-[#FDF8EE] px-2 py-0.5 text-[10px] text-[#7D6752] hover:bg-[#F3E9D8]"
              >
                设置
              </button>
            </div>
            <div className="mt-0.5 inline-block rounded-full border border-[#E5D7C1] bg-[#FDF8EE] px-2 py-0.5 text-[10px] text-[#7D6752]">
              {statusLabel}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-right">
          <div className="rounded-xl border border-[#EDE0CA] bg-[#FDF8EE] px-2.5 py-1">
            <div className="text-xs font-semibold text-[#5A4634]">{save.stardust}</div>
            <div className="text-[9px] text-[#8C7660]">星尘</div>
          </div>
          <div className="rounded-xl border border-[#EDE0CA] bg-[#FDF8EE] px-2.5 py-1">
            <div className="text-xs font-semibold text-[#5A4634]">
              {save.energy}/{save.maxEnergy}
            </div>
            <div className="text-[9px] text-[#8C7660]">能量</div>
          </div>
        </div>
      </header>

      {/* 动态主任务卡 */}
      <section className="rounded-2xl border border-[#E5D7C1] bg-[#FAF4E8] p-4 shadow-2xs">
        {save.petState === "home" && (
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onPetTap}
              aria-label="宠物立绘点位"
              className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[#E2CDA9] bg-[#F3E9D8] transition active:scale-95"
            >
              <img src={PET_ART.home} alt={save.petName} className="h-full w-full object-contain" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-[#5A4634]">小家伙今天心情很好～</div>
              <p className="mt-1 text-xs leading-relaxed text-[#7D6752]">
                「暖洋洋的手账桌边，适合晒太阳，也适合翻翻地图呢。」
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onPetTap}
                  className="rounded-full bg-[#F1DEC0] px-3.5 py-1.5 text-xs font-medium text-[#5A4634] transition active:scale-95"
                >
                  摸一摸
                </button>
                <button
                  type="button"
                  onClick={onOpenPrep}
                  className="rounded-full bg-[#D98254] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#CA7448] active:scale-95"
                >
                  整备出发
                </button>
              </div>
              <div className="mt-2 text-[10px] text-[#8C7660]">满足度 {save.mood}%</div>
            </div>
          </div>
        )}

        {save.petState === "traveling" && (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#EFE3CF] bg-[#F3E9D8]">
                  <img src={PET_ART.traveling} alt={save.petName} className="h-full w-full object-contain" />
                </div>
                <span className="text-sm font-semibold text-[#5A4634]">正在前往 {destination.name}</span>
              </div>
              <span className="rounded-full bg-[#F1DEC0] px-2.5 py-0.5 text-[10px] text-[#5A4634]">
                {destination.regionLabel}
              </span>
            </div>
            <p className="text-xs text-[#7D6752]">{destination.flavor}</p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDE0CA]">
              <div className="h-full rounded-full bg-[#D98254] transition-all" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#8C7660]">
              <span>预计剩余 {formatRemaining(remainingMs)}</span>
              <button type="button" onClick={onClaimTrip} className="text-[#C16B3E] underline">
                提前召回/结算
              </button>
            </div>
          </div>
        )}

        {save.petState === "returned" && (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#EFE3CF] bg-[#F3E9D8]">
                <img src={PET_ART.returned} alt={save.petName} className="h-full w-full object-contain" />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#5A4634]">新旅途包裹已送达</div>
                <p className="mt-0.5 text-xs text-[#7D6752]">
                  {save.petName}从「{destination.name}」带回了明信片与星尘。
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClaimTrip}
              className="shrink-0 rounded-full bg-[#D98254] px-4 py-2 text-xs font-medium text-white active:scale-95"
            >
              拆开包裹
            </button>
          </div>
        )}
      </section>

      {/* 今日手账记录 */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#5A4634]">今日手账记录</h2>
          <span className="text-[11px] text-[#8C7660]">
            已收集 {collected.length}/{COLLECTIBLES.length}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {collected.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setInspectItem(item)}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E2D2B8] bg-[#FAF4E8] p-2.5 text-center shadow-2xs transition hover:border-[#C98A5B]"
            >
              <div className="mb-2 w-full truncate text-left text-xs font-semibold text-[#5A4634]">{item.title}</div>
              <div className="aspect-square w-full overflow-hidden rounded-xl border border-[#E7D8C0] bg-[#EFE4D1]">
                {item.image && <img src={item.image} alt={item.title} className="h-full w-full object-contain" />}
              </div>
              {item.tag && (
                <span className="mt-2 rounded-full bg-[#F1DEC0]/75 px-2 py-0.5 text-[9px] text-[#7D6752]">
                  {item.tag}
                </span>
              )}
              <div className="mt-2 w-full text-[10px] text-[#8C7660]">
                {item.date} · {item.location}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 藏品详情弹层 */}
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
            {inspectItem.tag && <div className="text-xs text-[#7D6752]">{inspectItem.tag}</div>}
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
