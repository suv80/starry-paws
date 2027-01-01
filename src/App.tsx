import { useEffect, useState } from "react";
import { BottomNav } from "./components/BottomNav";
import { CodexView } from "./components/CodexView";
import { JournalHome } from "./components/JournalHome";
import { MailBox } from "./components/MailBox";
import { SettingsModal } from "./components/SettingsModal";
import { ShopView } from "./components/ShopView";
import { TravelPrep } from "./components/TravelPrep";
import { TripReportModal } from "./components/TripReportModal";
import {
  COLLECTIBLES,
  DESTINATIONS,
  INITIAL_SAVE,
  POSTCARDS,
  TRAVEL_ITEMS,
  pickDestinationByLoadout,
} from "./data/catalog";

import type { Postcard, SaveState, TabId, TravelItem, TripReport } from "./types/game";

const STORAGE_KEY = "starrypaws.workbench.v1";

function normalizeSave(parsed: Partial<SaveState>): SaveState {
  const merged: SaveState = {
    ...INITIAL_SAVE,
    ...parsed,
    loadout: {
      ...INITIAL_SAVE.loadout,
      ...(parsed.loadout ?? {}),
    },
    inventory: {
      ...INITIAL_SAVE.inventory,
      ...(parsed.inventory ?? {}),
    },
    unlockedMailIds: parsed.unlockedMailIds ?? INITIAL_SAVE.unlockedMailIds,
    readMailIds: parsed.readMailIds ?? [],
    claimedMailIds: parsed.claimedMailIds ?? [],
  };

  const validCollectibleIds = new Set(COLLECTIBLES.map((c) => c.id));
  const nextLoadout = { ...merged.loadout };
  (["food", "charm", "compass"] as const).forEach((slot) => {
    const id = nextLoadout[slot];
    if (id && (merged.inventory[id] ?? 0) <= 0) {
      nextLoadout[slot] = null;
    }
  });

  return {
    ...merged,
    loadout: nextLoadout,
    collectedIds: merged.collectedIds.filter((id) => validCollectibleIds.has(id)),
  };
}

function loadSave(): SaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SAVE;
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    return normalizeSave(parsed);
  } catch {
    return INITIAL_SAVE;
  }
}

export default function App() {
  const [save, setSave] = useState<SaveState>(() => loadSave());
  const [tab, setTab] = useState<TabId>("journal");
  const [prepOpen, setPrepOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tripReport, setTripReport] = useState<TripReport | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // 忽略存储配额限制
    }
  }, [save]);

  useEffect(() => {
    const hasModal = prepOpen || settingsOpen || Boolean(tripReport);
    if (!hasModal) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [prepOpen, settingsOpen, tripReport]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (save.petState !== "traveling" || !save.tripEndAt) return;
    const check = () => {
      if (save.tripEndAt && Date.now() >= save.tripEndAt) {
        setSave((prev) => ({ ...prev, petState: "returned" }));
      }
    };
    check();
    const timer = window.setInterval(check, 15000);
    return () => window.clearInterval(timer);
  }, [save.petState, save.tripEndAt]);

  const handlePetTap = () => {
    setSave((prev) => ({
      ...prev,
      mood: Math.min(100, prev.mood + 5),
      stardust: prev.stardust + 10,
      energy: Math.min(prev.maxEnergy, prev.energy + 2),
    }));
  };

  const handleEquipItem = (itemId: string) => {
    if (save.petState !== "home") return;
    const item = TRAVEL_ITEMS.find((i) => i.id === itemId);
    if (!item) return;

    setSave((prev) => {
      const owned = prev.inventory[item.id] ?? 0;

      // 再次点击已装配槽位：便当必选不可卸下；护身符/罗盘可取消装配
      if (prev.loadout[item.category] === item.id) {
        if (item.category === "food") return prev;
        return {
          ...prev,
          loadout: { ...prev.loadout, [item.category]: null },
        };
      }

      // 没库存时不允许在整备页直接购买/装配
      if (owned <= 0) return prev;

      return {
        ...prev,
        loadout: { ...prev.loadout, [item.category]: item.id },
      };
    });
  };

  const handleBuyItem = (item: TravelItem) => {
    if (save.stardust < item.cost) {
      setToast("星尘不足，还差一点点");
      return;
    }

    setSave((prev) => {
      if (prev.stardust < item.cost) return prev;
      return {
        ...prev,
        stardust: prev.stardust - item.cost,
        inventory: {
          ...prev.inventory,
          [item.id]: (prev.inventory[item.id] ?? 0) + 1,
        },
      };
    });

    setToast(`已购 ${item.name}`);
  };

  const handleReadMail = (id: string) => {
    setSave((prev) => (prev.readMailIds.includes(id) ? prev : { ...prev, readMailIds: [...prev.readMailIds, id] }));
  };

  const handleClaimMail = (card: Postcard) => {
    setSave((prev) => {
      if (prev.claimedMailIds.includes(card.id)) return prev;
      return {
        ...prev,
        stardust: prev.stardust + card.rewardStardust,
        claimedMailIds: [...prev.claimedMailIds, card.id],
      };
    });
  };

  const handleDepart = () => {
    if (save.petState !== "home") return;

    const foodId = save.loadout.food;
    if (!foodId || (save.inventory[foodId] ?? 0) <= 0) return;

    const chosenDest = pickDestinationByLoadout(save.loadout);
    if (save.energy < chosenDest.energyCost) return;

    const endAt = Date.now() + chosenDest.durationHours * 60 * 60 * 1000;
    const foodItem = TRAVEL_ITEMS.find((i) => i.id === foodId);

    let bonus = 0;
    if (foodId === "food-onigiri") bonus += 20;
    if (foodId === "food-pancake") bonus += 40;
    if (save.loadout.compass) bonus += 25;
    const moodGain = save.loadout.charm ? 15 : 10;

    setSave((prev) => {
      const nextInventory = { ...prev.inventory };
      const nextLoadout = { ...prev.loadout };

      (["food", "charm", "compass"] as const).forEach((slot) => {
        const id = prev.loadout[slot];
        if (!id) return;
        const nextCount = Math.max(0, (nextInventory[id] ?? 0) - 1);
        nextInventory[id] = nextCount;
        if (nextCount <= 0) {
          nextLoadout[slot] = null;
        }
      });

      return {
        ...prev,
        destinationId: chosenDest.id,
        energy: Math.max(0, prev.energy - chosenDest.energyCost),
        petState: "traveling",
        tripEndAt: endAt,
        inventory: nextInventory,
        loadout: nextLoadout,
        lastDepartFoodName: foodItem?.name ?? null,
        pendingTripBonus: bonus,
        pendingMoodGain: moodGain,
      };
    });

    setPrepOpen(false);
    setTab("journal");
  };

  const handleClaimTrip = () => {
    const dest = DESTINATIONS.find((d) => d.id === save.destinationId) ?? DESTINATIONS[0];
    const bonus = save.pendingTripBonus ?? 0;
    const stardustEarned = dest.baseStardust + bonus;
    const moodGain = save.pendingMoodGain ?? 10;

    const uncollectedDrops = dest.dropIds
      .filter((id) => !save.collectedIds.includes(id))
      .map((id) => COLLECTIBLES.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
    const unlockedCollectible = uncollectedDrops.length > 0 ? uncollectedDrops[0] : null;

    const lockedMails = dest.postcardIds
      .filter((id) => !save.unlockedMailIds.includes(id))
      .map((id) => POSTCARDS.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    const newPostcard = lockedMails.length > 0 ? lockedMails[0] : null;

    const consumedFoodName = save.lastDepartFoodName ?? null;

    setSave((prev) => ({
      ...prev,
      petState: "home",
      tripEndAt: null,
      stardust: prev.stardust + stardustEarned,
      mood: Math.min(100, prev.mood + moodGain),
      collectedIds: unlockedCollectible ? [...prev.collectedIds, unlockedCollectible.id] : prev.collectedIds,
      unlockedMailIds: newPostcard ? [...prev.unlockedMailIds, newPostcard.id] : prev.unlockedMailIds,
      lastDepartFoodName: null,
      pendingTripBonus: 0,
      pendingMoodGain: 10,
    }));

    setTripReport({
      destinationName: dest.name,
      stardustEarned,
      moodGain,
      unlockedCollectible,
      newPostcard,
      consumedFoodName,
    });
  };

  const handleSelectTab = (next: TabId) => {
    setTab(next);
  };

  const handleRenamePet = (name: string) => {
    setSave((prev) => ({ ...prev, petName: name }));
  };

  const handleImportSave = (data: SaveState) => {
    setSave(normalizeSave(data));
  };

  const handleResetSave = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSave(INITIAL_SAVE);
    setSettingsOpen(false);
    setPrepOpen(false);
    setTab("journal");
  };

  const unreadMailCount = save.unlockedMailIds.filter((id) => !save.claimedMailIds.includes(id)).length;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSave((prev) =>
        prev.energy >= prev.maxEnergy ? prev : { ...prev, energy: Math.min(prev.maxEnergy, prev.energy + 1) },
      );
    }, 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-screen justify-center bg-[#F5ECDC]">
      <div className="flex min-h-screen w-full max-w-[460px] flex-col border-x border-[#E5D7C1] bg-[#FDF8EE]">
        <main className="flex-1 overflow-y-auto">
          {tab === "journal" ? (
            <JournalHome
              save={save}
              onPetTap={handlePetTap}
              onOpenPrep={() => setPrepOpen(true)}
              onClaimTrip={handleClaimTrip}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          ) : tab === "mail" ? (
            <MailBox save={save} onReadMail={handleReadMail} onClaimMail={handleClaimMail} />
          ) : tab === "codex" ? (
            <CodexView save={save} />
          ) : (
            <ShopView save={save} onBuyItem={handleBuyItem} />
          )}
        </main>

        <BottomNav active={tab} unreadMailCount={unreadMailCount} onSelect={handleSelectTab} />
      </div>

      {prepOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden overscroll-none bg-[#3B2E22]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setPrepOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-[430px] overflow-y-auto overscroll-contain rounded-3xl border border-[#E5D7C1] bg-[#FDF8EE] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <TravelPrep
              save={save}
              onEquipItem={handleEquipItem}
              onDepart={handleDepart}
              onClose={() => setPrepOpen(false)}
            />
          </div>
        </div>
      )}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4">
          <div className="rounded-full border border-[#DFCEB4] bg-[#4D3B2C]/92 px-4 py-1.5 text-xs font-medium text-[#FDF8EE] shadow-md backdrop-blur-[2px]">
            {toast}
          </div>
        </div>
      )}

      {settingsOpen && (
        <SettingsModal
          save={save}
          onClose={() => setSettingsOpen(false)}
          onRenamePet={handleRenamePet}
          onImportSave={handleImportSave}
          onResetSave={handleResetSave}
        />
      )}

      {tripReport && <TripReportModal report={tripReport} onClose={() => setTripReport(null)} />}
    </div>
  );
}
