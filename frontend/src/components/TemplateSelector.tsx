import type { Template, Theme } from "../types";
import type { ElementKey } from "./CanvasEditor";
import ColorPickerDropdown from "./ColorPickerDropdown";

interface Props {
  template: Template;
  onTemplateChange: (t: Template) => void;
  theme: Theme;
  onThemeChange: (t: Theme) => void;
  selectedElement: ElementKey | null;
  onElementFontChange: (font: string) => void;
  showSlideNumbers: boolean;
  onShowSlideNumbersChange: (v: boolean) => void;
}

const TEMPLATES: { id: Template; label: string; preview: string }[] = [
  { id: "minimal", label: "Minimal", preview: "bg-white" },
  { id: "bold", label: "Bold", preview: "bg-indigo-600" },
  { id: "gradient", label: "Gradient", preview: "bg-gradient-to-br from-indigo-500 to-white" },
  { id: "dark", label: "Dark", preview: "bg-gray-900" },
  { id: "neon", label: "Neon", preview: "bg-black" },
  { id: "magazine", label: "Magazine", preview: "bg-white" },
  { id: "retro", label: "Retro", preview: "bg-amber-50" },
  { id: "glassmorphism", label: "Glass", preview: "bg-gradient-to-br from-purple-400 to-blue-300" },
];

const FONTS = [
  { id: "Inter", label: "Inter" },
  { id: "DM Sans", label: "DM Sans" },
  { id: "Montserrat", label: "Montserrat" },
  { id: "Playfair Display", label: "Playfair" },
  { id: "Cormorant Garamond", label: "Cormorant" },
  { id: "Roboto Slab", label: "Roboto Slab" },
  { id: "Bebas Neue", label: "Bebas Neue" },
  { id: "Righteous", label: "Righteous" },
  { id: "Caveat", label: "Caveat" },
  { id: "Dancing Script", label: "Dancing Script" },
  { id: "Pacifico", label: "Pacifico" },
  { id: "Alfa Slab One", label: "Alfa Slab One" },
  { id: "JetBrains Mono", label: "JetBrains Mono" },
  { id: "Nunito", label: "Nunito" },
  { id: "Quicksand", label: "Quicksand" },
];

const TEMPLATE_PRESETS: Record<string, { label: string; bg: string; text: string; accent: string }[]> = {
  minimal: [
    { label: "Classic", bg: "#ffffff", text: "#1a1a1a", accent: "#6366f1" },
    { label: "Cream", bg: "#faf7f2", text: "#2d2926", accent: "#c08552" },
    { label: "Ice", bg: "#f0f4ff", text: "#1e293b", accent: "#3b82f6" },
    { label: "Sage", bg: "#f1f5f0", text: "#1a2e1a", accent: "#4a7c59" },
  ],
  bold: [
    { label: "Electric", bg: "#ffffff", text: "#ffffff", accent: "#6366f1" },
    { label: "Sunset", bg: "#ffffff", text: "#ffffff", accent: "#f97316" },
    { label: "Berry", bg: "#ffffff", text: "#ffffff", accent: "#c026d3" },
    { label: "Ocean", bg: "#ffffff", text: "#ffffff", accent: "#0891b2" },
  ],
  gradient: [
    { label: "Twilight", bg: "#0f172a", text: "#e2e8f0", accent: "#8b5cf6" },
    { label: "Sunrise", bg: "#fffbeb", text: "#1c1917", accent: "#f97316" },
    { label: "Forest", bg: "#0a1f0a", text: "#d1fae5", accent: "#10b981" },
    { label: "Rose", bg: "#fff1f2", text: "#1c1917", accent: "#f43f5e" },
  ],
  dark: [
    { label: "Midnight", bg: "#0a0a0a", text: "#e5e5e5", accent: "#6366f1" },
    { label: "Charcoal", bg: "#171717", text: "#d4d4d4", accent: "#22d3ee" },
    { label: "Ember", bg: "#0c0a09", text: "#e7e5e4", accent: "#f97316" },
    { label: "Neon Green", bg: "#020617", text: "#e2e8f0", accent: "#a3e635" },
  ],
  neon: [
    { label: "Purple Glow", bg: "#0a0a0a", text: "#e5e5e5", accent: "#a855f7" },
    { label: "Cyan Glow", bg: "#0a0a0a", text: "#e5e5e5", accent: "#06b6d4" },
    { label: "Pink Glow", bg: "#0a0a0a", text: "#e5e5e5", accent: "#ec4899" },
    { label: "Green Glow", bg: "#0a0a0a", text: "#e5e5e5", accent: "#22c55e" },
  ],
  magazine: [
    { label: "Classic", bg: "#ffffff", text: "#1a1a1a", accent: "#1a1a1a" },
    { label: "Warm", bg: "#ffffff", text: "#292524", accent: "#b45309" },
    { label: "Royal", bg: "#ffffff", text: "#1e1b4b", accent: "#4338ca" },
    { label: "Rose", bg: "#ffffff", text: "#1c1917", accent: "#e11d48" },
  ],
  retro: [
    { label: "Vintage", bg: "#faf3e0", text: "#3d2c1e", accent: "#c67f3c" },
    { label: "Olive", bg: "#f5f0dc", text: "#2d3520", accent: "#6b7f3c" },
    { label: "Rust", bg: "#faf0e6", text: "#4a2020", accent: "#b44533" },
    { label: "Navy", bg: "#eee8d5", text: "#1b2838", accent: "#2e5090" },
  ],
  glassmorphism: [
    { label: "Aurora", bg: "#1a1a2e", text: "#ffffff", accent: "#6366f1" },
    { label: "Sunset", bg: "#2d1b33", text: "#ffffff", accent: "#f97316" },
    { label: "Ocean", bg: "#0c1929", text: "#ffffff", accent: "#06b6d4" },
    { label: "Forest", bg: "#0f1f0f", text: "#ffffff", accent: "#10b981" },
  ],
};

export default function TemplateSelector({
  template,
  onTemplateChange,
  theme,
  onThemeChange,
  selectedElement,
  onElementFontChange,
  showSlideNumbers,
  onShowSlideNumbersChange,
}: Props) {
  return (
    <div className="space-y-5">
      {/* Template grid */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Template
        </label>
        <div className="grid grid-cols-4 gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => onTemplateChange(t.id)}
              className={`rounded-lg p-3 text-center text-xs font-medium transition-all ${
                template === t.id
                  ? "ring-2 ring-indigo-500 ring-offset-2 ring-offset-gray-900"
                  : "hover:ring-1 hover:ring-gray-600"
              }`}
            >
              <div
                className={`w-full h-10 rounded mb-1.5 ${t.preview} border border-gray-700`}
              />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Font grid */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Font
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {FONTS.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                if (selectedElement) {
                  onElementFontChange(f.id);
                } else {
                  onThemeChange({ ...theme, font: f.id });
                }
              }}
              className={`px-3 py-2 rounded-md text-xs text-left transition-all ${
                theme.font === f.id
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
              style={{ fontFamily: `'${f.id}', sans-serif` }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Presets */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Quick Presets</label>
        <div className="flex gap-1.5 flex-wrap">
          {(TEMPLATE_PRESETS[template] || []).map((preset) => (
            <button
              key={preset.label}
              onClick={() => onThemeChange({ ...theme, bg_color: preset.bg, text_color: preset.text, accent_color: preset.accent })}
              className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-gray-800 text-gray-400 hover:bg-gray-700 border border-gray-700 transition-colors"
            >
              <span className="inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle" style={{ backgroundColor: preset.accent }} />
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Accent Color */}
      <ColorPickerDropdown
        label="Accent Color"
        color={theme.accent_color}
        onChange={(c) => onThemeChange({ ...theme, accent_color: c, show_accent: true })}
        allowNone
        isNone={!theme.show_accent}
        onNone={() => onThemeChange({ ...theme, show_accent: false })}
      />

      {/* Background */}
      <ColorPickerDropdown
        label="Background"
        color={theme.bg_color}
        onChange={(c) => onThemeChange({ ...theme, bg_color: c })}
      />

      {/* Text Color */}
      <ColorPickerDropdown
        label="Text Color"
        color={theme.text_color}
        onChange={(c) => onThemeChange({ ...theme, text_color: c })}
      />

      {/* Display options */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Display</label>
        <button
          onClick={() => onShowSlideNumbersChange(!showSlideNumbers)}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 transition-colors"
        >
          <span
            className={`relative inline-flex w-9 h-5 rounded-full transition-colors flex-shrink-0 ${
              showSlideNumbers ? "bg-indigo-600" : "bg-gray-700"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                showSlideNumbers ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </span>
          Slide numbers
        </button>
      </div>
    </div>
  );
}
