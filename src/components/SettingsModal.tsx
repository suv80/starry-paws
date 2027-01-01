import { useState } from "react";
import type { SaveState } from "../types/game";

interface SettingsModalProps {
  save: SaveState;
  onClose: () => void;
  onRenamePet: (name: string) => void;
  onImportSave: (data: SaveState) => void;
  onResetSave: () => void;
}

export function SettingsModal({ save, onClose, onRenamePet, onImportSave, onResetSave }: SettingsModalProps) {
  const [nameInput, setNameInput] = useState(save.petName);
  const [importText, setImportText] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const handleSaveName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNotice("名字不能为空");
      return;
    }
    onRenamePet(trimmed);
    setNotice("已保存宠物名字");
  };

  const handleExport = () => {
    const json = JSON.stringify(save, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `starrypaws-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice("存档已导出为 JSON 文件");
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importText) as Partial<SaveState>;
      if (!parsed || typeof parsed.stardust !== "number") {
        setNotice("存档格式不正确");
        return;
      }
      onImportSave(parsed as SaveState);
      setImportText("");
      setNotice("存档已导入");
    } catch {
      setNotice("JSON 解析失败，请检查内容");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2E22]/35 p-4 backdrop-blur-[2px]">
      <div className="flex w-full max-w-[400px] flex-col gap-4 rounded-2xl border border-[#E5D7C1] bg-[#FDF8EE] p-4 shadow-lg">
        <header className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#5A4634]">设置与存档</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#E5D7C1] bg-[#FAF4E8] px-2.5 py-1 text-xs text-[#7D6752]"
          >
            关闭
          </button>
        </header>

        {/* 修改宠物名字 */}
        <section className="flex flex-col gap-1.5 rounded-xl border border-[#E5D7C1] bg-[#FAF4E8] p-3">
          <label className="text-xs font-medium text-[#5A4634]">宠物名字</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={12}
              className="min-w-0 flex-1 rounded-full border border-[#DFCEB4] bg-[#FDF8EE] px-3 py-1.5 text-xs text-[#5A4634] outline-none focus:border-[#C98A5B]"
            />
            <button
              type="button"
              onClick={handleSaveName}
              className="shrink-0 rounded-full bg-[#C98A5B] px-3.5 py-1.5 text-xs font-medium text-white"
            >
              保存
            </button>
          </div>
        </section>

        {/* 导出与导入 */}
        <section className="flex flex-col gap-2 rounded-xl border border-[#E5D7C1] bg-[#FAF4E8] p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5A4634]">本地存档</span>
            <button
              type="button"
              onClick={handleExport}
              className="rounded-full border border-[#DFCEB4] bg-[#FDF8EE] px-3 py-1 text-[11px] text-[#5A4634]"
            >
              导出 JSON
            </button>
          </div>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={3}
            placeholder="粘贴存档 JSON 内容后点击导入"
            className="w-full resize-none rounded-xl border border-[#DFCEB4] bg-[#FDF8EE] p-2 text-[11px] text-[#5A4634] outline-none focus:border-[#C98A5B]"
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onResetSave}
              className="rounded-full border border-[#E4B8AA] bg-[#FFF5F2] px-3 py-1.5 text-[11px] text-[#B25438]"
            >
              重置存档
            </button>
            <button
              type="button"
              onClick={handleImport}
              className="rounded-full bg-[#D98254] px-3.5 py-1.5 text-[11px] font-medium text-white"
            >
              导入覆盖
            </button>
          </div>
        </section>

        {notice && (
          <div className="rounded-xl bg-[#F3E5CE] px-3 py-2 text-center text-[11px] text-[#5A4634]">{notice}</div>
        )}
      </div>
    </div>
  );
}
