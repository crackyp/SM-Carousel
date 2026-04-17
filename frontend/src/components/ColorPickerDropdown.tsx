import { useState, useRef, useEffect } from "react";

interface ColorPickerDropdownProps {
  label: string;
  color: string;
  onChange: (color: string) => void;
  allowNone?: boolean;
  isNone?: boolean;
  onNone?: () => void;
}

const BASE_COLORS = [
  "#FFFFFF", "#1A1A1A", "#6366F1", "#3B82F6", "#06B6D4",
  "#10B981", "#F59E0B", "#EF4444", "#EC4899", "#8B5CF6",
];

const COLOR_MATRIX = [
  // Row 0: base
  ["#FFFFFF", "#1A1A1A", "#6366F1", "#3B82F6", "#06B6D4", "#10B981", "#F59E0B", "#EF4444", "#EC4899", "#8B5CF6"],
  // Row 1: light tint
  ["#F5F5F5", "#404040", "#A5A7F7", "#7CB3F9", "#5CD5E8", "#5DDEAD", "#FCD17E", "#F59090", "#F5A3C7", "#B794F6"],
  // Row 2: lighter tint
  ["#E5E5E5", "#666666", "#8183F4", "#5A9DF5", "#34C9DE", "#34D494", "#FBBC4E", "#F06B6B", "#F07AB3", "#A172F3"],
  // Row 3: dark shade
  ["#CCCCCC", "#0D0D0D", "#4749B8", "#2563EB", "#0490A6", "#0A8060", "#D97706", "#B91C1C", "#BE185D", "#6D28D9"],
  // Row 4: darker shade
  ["#999999", "#000000", "#312E81", "#1D4ED8", "#036B7D", "#065F46", "#A16207", "#7F1D1D", "#9D174D", "#5B21B6"],
];

const STANDARD_COLORS = [
  "#C00000", "#FF0000", "#FFC000", "#FFFF00", "#92D050",
  "#00B050", "#00B0F0", "#0070C0", "#002060", "#7030A0",
];

export default function ColorPickerDropdown({ label, color, onChange, allowNone, isNone, onNone }: ColorPickerDropdownProps) {
  const [open, setOpen] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [customHex, setCustomHex] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setShowCustom(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function handleSwatchClick(c: string) {
    onChange(c);
    setOpen(false);
    setShowCustom(false);
  }

  function handleCustomSubmit() {
    const val = customHex.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      onChange(val);
      setOpen(false);
      setShowCustom(false);
      setCustomHex("");
    }
  }

  return (
    <div className="relative" ref={ref}>
      {/* Trigger button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-gray-800 border border-gray-700 hover:bg-gray-750 hover:border-gray-600 transition-colors text-sm text-gray-300"
      >
        <span
          className="inline-block w-5 h-5 rounded-sm border border-gray-600 flex-shrink-0 relative overflow-hidden"
          style={{ backgroundColor: isNone ? "transparent" : color }}
        >
          {isNone && (
            <span
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(to top left, transparent calc(50% - 1px), #ef4444 calc(50% - 1px), #ef4444 calc(50% + 1px), transparent calc(50% + 1px))",
              }}
            />
          )}
        </span>
        <span className="flex-1 text-left">{label}</span>
        <svg
          className={`w-3.5 h-3.5 text-gray-500 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute left-0 mt-1 z-50 bg-gray-800 border border-gray-700 rounded-lg shadow-xl p-3 w-64">
          {/* None option */}
          {allowNone && onNone && (
            <button
              onClick={() => {
                onNone();
                setOpen(false);
                setShowCustom(false);
              }}
              className={`w-full flex items-center gap-2 px-2 py-1.5 mb-2 rounded text-xs transition-colors ${
                isNone
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-900 text-gray-300 hover:bg-gray-700"
              }`}
            >
              <span
                className="inline-block w-5 h-5 rounded-sm border border-gray-600 flex-shrink-0 relative overflow-hidden"
                style={{ backgroundColor: "transparent" }}
              >
                <span
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(to top left, transparent calc(50% - 1px), #ef4444 calc(50% - 1px), #ef4444 calc(50% + 1px), transparent calc(50% + 1px))",
                  }}
                />
              </span>
              None
            </button>
          )}

          {/* Theme Colors */}
          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Theme Colors</p>
          <div
            className="grid gap-0.5 mb-3"
            style={{ gridTemplateColumns: `repeat(${BASE_COLORS.length}, minmax(0, 1fr))` }}
          >
            {COLOR_MATRIX.map((row, rowIdx) =>
              row.map((c, colIdx) => (
                <button
                  key={`${rowIdx}-${colIdx}`}
                  onClick={() => handleSwatchClick(c)}
                  title={c}
                  className={`w-[22px] h-[22px] rounded-sm border border-gray-700 hover:scale-110 transition-transform ${
                    color.toLowerCase() === c.toLowerCase()
                      ? "ring-2 ring-white ring-offset-1 ring-offset-gray-800"
                      : ""
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))
            )}
          </div>

          {/* Standard Colors */}
          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Standard Colors</p>
          <div className="flex gap-0.5 mb-3">
            {STANDARD_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => handleSwatchClick(c)}
                title={c}
                className={`w-[22px] h-[22px] rounded-sm border border-gray-700 hover:scale-110 transition-transform ${
                  color.toLowerCase() === c.toLowerCase()
                    ? "ring-2 ring-white ring-offset-1 ring-offset-gray-800"
                    : ""
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          {/* Custom input */}
          {showCustom ? (
            <div className="flex gap-1.5 items-center">
              <input
                autoFocus
                type="text"
                placeholder="#000000"
                value={customHex}
                onChange={(e) => setCustomHex(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCustomSubmit();
                  if (e.key === "Escape") setShowCustom(false);
                }}
                className="flex-1 bg-gray-900 border border-gray-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                maxLength={7}
              />
              <button
                onClick={handleCustomSubmit}
                className="text-xs px-2 py-1 rounded bg-indigo-600 text-white hover:bg-indigo-500 transition-colors"
              >
                OK
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowCustom(true)}
              className="text-xs text-gray-400 hover:text-gray-200 transition-colors"
            >
              Custom...
            </button>
          )}
        </div>
      )}
    </div>
  );
}
