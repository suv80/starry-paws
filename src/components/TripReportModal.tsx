import type { TripReport } from "../types/game";

interface TripReportModalProps {
  report: TripReport;
  onClose: () => void;
}

export function TripReportModal({ report, onClose }: TripReportModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2E22]/35 p-4 backdrop-blur-[2px]">
      <div className="flex w-full max-w-[380px] flex-col gap-3.5 rounded-2xl border border-[#E5D7C1] bg-[#FDF8EE] p-4 shadow-lg">
        <header className="text-center">
          <div className="text-[11px] text-[#8C7660]">旅途归来</div>
          <h2 className="mt-0.5 text-base font-semibold text-[#5A4634]">{report.destinationName} 结算</h2>
        </header>

        {/* 基础收益 */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[#E5D7C1] bg-[#FAF4E8] p-2.5 text-center">
            <div className="text-[10px] text-[#8C7660]">获得星尘</div>
            <div className="mt-0.5 text-base font-semibold text-[#C16B3E]">+{report.stardustEarned}</div>
          </div>
          <div className="rounded-xl border border-[#E5D7C1] bg-[#FAF4E8] p-2.5 text-center">
            <div className="text-[10px] text-[#8C7660]">满足度提升</div>
            <div className="mt-0.5 text-base font-semibold text-[#5A4634]">+{report.moodGain}%</div>
          </div>
        </div>

        {/* 解锁新藏品 */}
        {report.unlockedCollectible && (
          <div className="flex items-center gap-3 rounded-xl border border-[#E5D7C1] bg-[#FAF4E8] p-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#EFE3CF] bg-[#F3E9D8]">
              {report.unlockedCollectible.image && (
                <img
                  src={report.unlockedCollectible.image}
                  alt={report.unlockedCollectible.title}
                  className="h-full w-full object-contain"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] text-[#C16B3E]">新收录藏品</div>
              <div className="truncate text-xs font-semibold text-[#5A4634]">{report.unlockedCollectible.title}</div>
              <div className="text-[10px] text-[#8C7660]">已收入博物志与今日手账</div>
            </div>
          </div>
        )}

        {/* 寄回新明信片 */}
        {report.newPostcard && (
          <div className="rounded-xl border border-[#E5D7C1] bg-[#FAF4E8] p-3">
            <div className="text-[10px] text-[#C16B3E]">收到新明信片</div>
            <div className="mt-0.5 text-xs font-semibold text-[#5A4634]">{report.newPostcard.title}</div>
            <div className="mt-0.5 text-[10px] text-[#8C7660]">前往信箱查收并领取星尘附件</div>
          </div>
        )}

        {report.consumedFoodName && (
          <p className="text-center text-[11px] text-[#8C7660]">本次旅途消耗了 1 份「{report.consumedFoodName}」</p>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-full bg-[#D98254] py-2.5 text-xs font-semibold text-white transition hover:bg-[#CA7448]"
        >
          收下包裹
        </button>
      </div>
    </div>
  );
}
