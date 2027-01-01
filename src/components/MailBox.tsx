import { useState } from "react";
import { POSTCARDS } from "../data/catalog";
import type { Postcard, SaveState } from "../types/game";

interface MailBoxProps {
  save: SaveState;
  onReadMail: (id: string) => void;
  onClaimMail: (card: Postcard) => void;
}

export function MailBox({ save, onReadMail, onClaimMail }: MailBoxProps) {
  const unlockedCards = POSTCARDS.filter((p) => save.unlockedMailIds.includes(p.id));
  const [selectedId, setSelectedId] = useState<string | null>(unlockedCards[0]?.id ?? null);
  const selected = unlockedCards.find((p) => p.id === selectedId) ?? unlockedCards[0] ?? null;

  const isSelectedRead = selected ? save.readMailIds.includes(selected.id) : false;
  const isSelectedClaimed = selected ? save.claimedMailIds.includes(selected.id) : false;

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="flex items-center justify-between">
        <h1 className="text-base font-semibold text-[#5A4634]">信箱与明信片</h1>
        <span className="rounded-full border border-[#E5D7C1] bg-[#FAF4E8] px-2.5 py-0.5 text-[11px] text-[#8C7660]">
          共 {unlockedCards.length} 封
        </span>
      </header>

      {selected && (
        <section className="flex flex-col gap-3 rounded-2xl border border-[#E5D7C1] bg-[#FAF4E8] p-4 shadow-2xs">
          <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-[#E7D8C0] bg-[#EFE4D1]">
            {selected.image && (
              <img src={selected.image} alt={selected.title} className="h-full w-full object-contain" />
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-semibold text-[#5A4634]">{selected.title}</div>
            <span className="shrink-0 text-[11px] text-[#8C7660]">
              {selected.date} · {selected.from}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[#7D6752]">{selected.message}</p>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-[#8C7660]">附件：星尘 +{selected.rewardStardust}</span>
            <button
              type="button"
              disabled={isSelectedClaimed}
              onClick={() => {
                if (!isSelectedRead) onReadMail(selected.id);
                onClaimMail(selected);
              }}
              className="rounded-full bg-[#D98254] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#CA7448] disabled:bg-[#E5D7C1] disabled:text-[#8C7660]"
            >
              {isSelectedClaimed ? "已领取" : "领取星尘"}
            </button>
          </div>
        </section>
      )}

      <section className="flex flex-col gap-2">
        {unlockedCards.map((card) => {
          const isRead = save.readMailIds.includes(card.id);
          const isClaimed = save.claimedMailIds.includes(card.id);
          const isActive = card.id === selected?.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                setSelectedId(card.id);
                if (!isRead) onReadMail(card.id);
              }}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                isActive ? "border-[#C98A5B] bg-[#FFF4E8]" : "border-[#E5D7C1] bg-[#FAF4E8]"
              }`}
            >
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#E7D8C0] bg-[#EFE4D1]">
                {card.image && <img src={card.image} alt={card.title} className="h-full w-full object-contain" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-semibold text-[#5A4634]">{card.title}</span>
                  {!isClaimed && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D98254]" />}
                </div>
                <div className="mt-0.5 text-[10px] text-[#8C7660]">
                  {card.date} · {card.from}
                </div>
              </div>
              <span className="shrink-0 text-[10px] text-[#8C7660]">{isClaimed ? "已收" : "待领"}</span>
            </button>
          );
        })}
      </section>
    </div>
  );
}
