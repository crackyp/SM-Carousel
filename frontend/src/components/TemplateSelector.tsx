import type { Template, Theme } from "../types";

interface Props {
  template: Template;
  onTemplateChange: (t: Template) => void;
  theme: Theme;
  onThemeChange: (t: Theme) => void;
}

const TEMPLATES: { id: Template; label: string; preview: string }[] = [
  { id: "minimal", label: "Minimal", preview: "bg-white" },
  { id: "bold", label: "Bold", preview: "bg-indigo-600" },
  { id: "gradient", label: "Gradient", preview: "bg-gradient-to-br from-indigo-500 to-white" },
  { id: "dark", label: "Dark", preview: "bg-gray-900" },
];

const FONTS = [
  { id: "Inter", label: "Inter" },
  { id: "Playfair Display", label: "Playfair" },
  { id: "Space Grotesk", label: "Space Grotesk" },
  { id: "DM Sans", label: "DM Sans" },
  { id: "Outfit", label: "Outfit" },
  { id: "Sora", label: "Sora" },
  { id: "Crimson Text", label: "Crimson" },
  { id: "JetBrains Mono", label: "JetBrains Mono" },
  { id: "Bebas Neue", label: "Bebas Neue" },
  { id: "Poppins", label: "Poppins" },
];

const ACCENT_COLORS = [
  "#6366f1", // indigo
  "#ec4899", // pink
  "#f59e0b", // amber
  "#10b981", // emerald
  "#3b82f6", // blue
  "#ef4444", // red
  "#8b5cf6", // violet
  "#06b6d4", // cyan
];

export default function TemplateSelector({
  template,
  onTemplateChange,
  theme,
  onThemeChange,
}: Props) {
  return (
    <div className="space-y-5">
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

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Accent Color
        </label>
        <div className="flex gap-2 flex-wrap">
          {ACCENT_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => onThemeChange({ ...theme, accent_color: color })}
              className={`w-8 h-8 rounded-full transition-transform ${
                theme.accent_color === color
                  ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-gray-900"
                  : "hover:scale-105"
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Font
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {FONTS.map((f) => (
            <button
              key={f.id}
              onClick={() => onThemeChange({ ...theme, font: f.id })}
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

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Background
        </label>
        <div className="flex gap-2">
          <input
            type="color"
            value={theme.bg_color}
            onChange={(e) =>
              onThemeChange({ ...theme, bg_color: e.target.value })
            }
            className="w-10 h-10 rounded cursor-pointer bg-transparent"
          />
          <input
            type="text"
            value={theme.bg_color}
            onChange={(e) =>
              onThemeChange({ ...theme, bg_color: e.target.value })
            }
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1 text-sm text-white w-28 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Text Color
        </label>
        <div className="flex gap-2">
          <input
            type="color"
            value={theme.text_color}
            onChange={(e) =>
              onThemeChange({ ...theme, text_color: e.target.value })
            }
            className="w-10 h-10 rounded cursor-pointer bg-transparent"
          />
          <input
            type="text"
            value={theme.text_color}
            onChange={(e) =>
              onThemeChange({ ...theme, text_color: e.target.value })
            }
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1 text-sm text-white w-28 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
    </div>
  );
}
