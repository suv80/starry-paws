import type { TabId } from "../types/game";

interface BottomNavProps {
  active: TabId;
  unreadMailCount?: number;
  travelDot?: boolean;
  onSelect: (tab: TabId) => void;
}

const NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: "journal", label: "手账" },
  { id: "travel", label: "启程" },
  { id: "mail", label: "信箱" },
  { id: "codex", label: "博物志" },
  { id: "shop", label: "小铺" },
];

function NavIcon({ id, active }: { id: TabId; active: boolean }) {
  const stroke = active ? "#5A4634" : "#8C7660";
  const fill = active ? "#EEDCC2" : "none";

  switch (id) {
    case "journal":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M5.5 4.5h11a2 2 0 0 1 2 2v13a1.5 1.5 0 0 1-1.5 1.5H6.5A2 2 0 0 1 4.5 19V6.5a2 2 0 0 1 2-2Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M8.5 4.5V21M11.5 8.5h4M11.5 12h3" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "travel":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M9 6.5a3 3 0 0 1 6 0V8H9V6.5Z" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="5.5" y="8" width="13" height="12" rx="3.5" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <path d="M8.5 12.5h7M12 10.5v4" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "mail":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <rect x="3.5" y="6" width="17" height="12" rx="2.5" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <path
            d="m4.5 7.5 7.5 5.5 7.5-5.5"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="17.5" cy="6.5" r="2" fill="#D98254" />
        </svg>
      );
    case "codex":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.2" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <path
            d="m15.2 8.8-1.6 4.8-4.8 1.6 1.6-4.8 4.8-1.6Z"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="1.1" fill={stroke} />
        </svg>
      );
    case "shop":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M4.5 9.5 6 5h12l1.5 4.5" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          <path
            d="M4.5 9.5a2.3 2.3 0 0 0 4.5 0 2.3 2.3 0 0 0 4.5 0 2.3 2.3 0 0 0 4.5 0"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M6 11.5V19.5h12v-8" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M10.5 19.5v-4.5h3v4.5" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
  }
}

export function BottomNav({ active, unreadMailCount = 0, travelDot = false, onSelect }: BottomNavProps) {
  return (
    <nav className="sticky bottom-0 z-20 grid grid-cols-5 border-t border-[#E6D7BF] bg-[#FAF3E6]/95 backdrop-blur">
      {NAV_ITEMS.map((item) => {
        const isActive = item.id === active;
        const showBadge = item.id === "mail" && unreadMailCount > 0;
        const showDot = item.id === "travel" && Boolean(travelDot) && !showBadge;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] transition ${
              isActive ? "bg-[#F3E5CE] font-semibold text-[#5A4634]" : "text-[#8C7660] hover:bg-[#F6ECDB]"
            }`}
          >
            <span
              className={`relative flex h-7 w-7 items-center justify-center rounded-xl transition ${
                isActive ? "-translate-y-0.5 bg-[#FDF8EE] shadow-2xs" : ""
              }`}
            >
              <NavIcon id={item.id} active={isActive} />
              {showBadge && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D98254] px-1 text-[9px] font-semibold text-white">
                  {unreadMailCount}
                </span>
              )}
              {showDot && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#D98254]" />}
            </span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
