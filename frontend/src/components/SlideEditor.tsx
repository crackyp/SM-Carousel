import type { Slide, TextLayout, TextAlign } from "../types";
import {
  DEFAULT_HEADING_LAYOUT,
  DEFAULT_BODY_LAYOUT,
  DEFAULT_FOOTER_LAYOUT,
} from "../types";

interface Props {
  slides: Slide[];
  activeSlide: number;
  onSlideChange: (index: number, slide: Slide) => void;
  onActiveSlideChange: (index: number) => void;
  onAddSlide: () => void;
  onDeleteSlide: (index: number) => void;
  onMoveSlide: (from: number, to: number) => void;
  onApplyLayoutToAll: () => void;
}

function LayoutControls({
  layout,
  defaultLayout,
  onChange,
}: {
  layout: TextLayout | undefined;
  defaultLayout: TextLayout;
  onChange: (l: TextLayout) => void;
}) {
  const l = { ...defaultLayout, ...layout };
  return (
    <div className="mt-1.5 space-y-1.5">
      {/* Alignment + Bold/Italic */}
      <div className="flex items-center gap-1">
        {(["left", "center", "right"] as TextAlign[]).map((a) => (
          <button
            key={a}
            onClick={() => onChange({ ...l, align: a })}
            className={`px-2 py-1 text-[10px] rounded transition-colors ${
              l.align === a
                ? "bg-indigo-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            {a === "left" ? "L" : a === "center" ? "C" : "R"}
          </button>
        ))}
        <div className="w-px h-5 bg-gray-700 mx-0.5" />
        <button
          onClick={() => onChange({ ...l, bold: !l.bold })}
          className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${
            l.bold
              ? "bg-indigo-600 text-white"
              : "bg-gray-800 text-gray-400 hover:bg-gray-700"
          }`}
        >
          B
        </button>
        <button
          onClick={() => onChange({ ...l, italic: !l.italic })}
          className={`px-2 py-1 text-[10px] italic rounded transition-colors ${
            l.italic
              ? "bg-indigo-600 text-white"
              : "bg-gray-800 text-gray-400 hover:bg-gray-700"
          }`}
        >
          I
        </button>
        <div className="w-px h-5 bg-gray-700 mx-0.5" />
        <label className="text-[10px] text-gray-500 flex-shrink-0">{l.opacity}%</label>
        <input
          type="range"
          min={10}
          max={100}
          value={l.opacity}
          onChange={(e) => onChange({ ...l, opacity: Number(e.target.value) })}
          className="flex-1 accent-indigo-500 h-1 min-w-0"
        />
      </div>

      {/* Position X */}
      <div className="flex items-center gap-2">
        <label className="text-[10px] text-gray-500 w-8 flex-shrink-0">X {l.x}%</label>
        <input
          type="range"
          min={0}
          max={100}
          value={l.x}
          onChange={(e) => onChange({ ...l, x: Number(e.target.value) })}
          className="flex-1 accent-indigo-500 h-1 min-w-0"
        />
      </div>

      {/* Position Y */}
      <div className="flex items-center gap-2">
        <label className="text-[10px] text-gray-500 w-8 flex-shrink-0">Y {l.y}%</label>
        <input
          type="range"
          min={0}
          max={100}
          value={l.y}
          onChange={(e) => onChange({ ...l, y: Number(e.target.value) })}
          className="flex-1 accent-indigo-500 h-1 min-w-0"
        />
      </div>

      {/* Font size */}
      <div className="flex items-center gap-2">
        <label className="text-[10px] text-gray-500 w-8 flex-shrink-0">{l.size}px</label>
        <input
          type="range"
          min={8}
          max={80}
          value={l.size}
          onChange={(e) => onChange({ ...l, size: Number(e.target.value) })}
          className="flex-1 accent-indigo-500 h-1 min-w-0"
        />
      </div>

      {/* Width */}
      <div className="flex items-center gap-2">
        <label className="text-[10px] text-gray-500 w-8 flex-shrink-0">W {l.width}%</label>
        <input
          type="range"
          min={5}
          max={100}
          value={l.width}
          onChange={(e) => onChange({ ...l, width: Number(e.target.value) })}
          className="flex-1 accent-indigo-500 h-1 min-w-0"
        />
      </div>
    </div>
  );
}

export default function SlideEditor({
  slides,
  activeSlide,
  onSlideChange,
  onActiveSlideChange,
  onAddSlide,
  onDeleteSlide,
  onMoveSlide,
  onApplyLayoutToAll,
}: Props) {
  const current = slides[activeSlide];
  if (!current) return null;

  const update = (patch: Partial<Slide>) =>
    onSlideChange(activeSlide, { ...current, ...patch });

  return (
    <div className="space-y-4">
      {/* Slide tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => onActiveSlideChange(i)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              i === activeSlide
                ? "bg-indigo-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            {i + 1}
          </button>
        ))}
        <button
          onClick={onAddSlide}
          className="flex-shrink-0 px-3 py-1.5 rounded-md text-xs font-medium bg-gray-800 text-gray-400 hover:bg-gray-700"
        >
          +
        </button>
      </div>

      {/* Move / Delete */}
      <div className="flex gap-2">
        <button
          onClick={() => onMoveSlide(activeSlide, activeSlide - 1)}
          disabled={activeSlide === 0}
          className="px-2 py-1 text-xs bg-gray-800 rounded disabled:opacity-30 hover:bg-gray-700"
        >
          Move Left
        </button>
        <button
          onClick={() => onMoveSlide(activeSlide, activeSlide + 1)}
          disabled={activeSlide === slides.length - 1}
          className="px-2 py-1 text-xs bg-gray-800 rounded disabled:opacity-30 hover:bg-gray-700"
        >
          Move Right
        </button>
        <button
          onClick={() => onDeleteSlide(activeSlide)}
          disabled={slides.length <= 1}
          className="px-2 py-1 text-xs bg-red-900/50 text-red-400 rounded disabled:opacity-30 hover:bg-red-900"
        >
          Delete Slide
        </button>
      </div>

      {/* Heading */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Heading
        </label>
        <input
          type="text"
          value={current.heading}
          onChange={(e) => update({ heading: e.target.value })}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <LayoutControls
          layout={current.headingLayout}
          defaultLayout={DEFAULT_HEADING_LAYOUT}
          onChange={(l) => update({ headingLayout: l })}
        />
      </div>

      {/* Body */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Body
        </label>
        <textarea
          value={current.body}
          onChange={(e) => update({ body: e.target.value })}
          rows={4}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />
        <LayoutControls
          layout={current.bodyLayout}
          defaultLayout={DEFAULT_BODY_LAYOUT}
          onChange={(l) => update({ bodyLayout: l })}
        />
      </div>

      {/* Footer */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Footer
        </label>
        <input
          type="text"
          value={current.footer}
          onChange={(e) => update({ footer: e.target.value })}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <LayoutControls
          layout={current.footerLayout}
          defaultLayout={DEFAULT_FOOTER_LAYOUT}
          onChange={(l) => update({ footerLayout: l })}
        />
      </div>

      {/* Apply layout to all */}
      {slides.length > 1 && (
        <button
          onClick={onApplyLayoutToAll}
          className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium py-2 rounded-lg border border-gray-700 transition-colors"
        >
          Apply layout to all slides
        </button>
      )}
    </div>
  );
}
