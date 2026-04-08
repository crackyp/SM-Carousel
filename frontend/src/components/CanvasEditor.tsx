import { useState, useRef, useCallback, useEffect } from "react";
import type { Slide, Theme, Template, Platform, TextLayout } from "../types";
import {
  DEFAULT_HEADING_LAYOUT,
  DEFAULT_BODY_LAYOUT,
  DEFAULT_FOOTER_LAYOUT,
} from "../types";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PREVIEW_SCALE = 0.47; // ~512/1080 — same as SlidePreview

const PLATFORM_RATIOS: Record<Platform, string> = {
  instagram: "aspect-square",
  linkedin: "aspect-video",
  twitter: "aspect-video",
};

const FONT_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 44, 48, 54, 60, 72, 96];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ElementKey = "heading" | "body" | "footer";

type DragMode = "move" | "resize-r" | "resize-b" | "resize-br";

interface DragState {
  element: ElementKey;
  mode: DragMode;
  startMouseX: number;
  startMouseY: number;
  startLayoutX: number;
  startLayoutY: number;
  startLayoutW: number;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface Props {
  slides: Slide[];
  activeSlide: number;
  onActiveSlideChange: (index: number) => void;
  onSlideChange: (index: number, slide: Slide) => void;
  onAddSlide: () => void;
  onDeleteSlide: (index: number) => void;
  onMoveSlide: (from: number, to: number) => void;
  onApplyLayoutToAll: () => void;
  template: Template;
  theme: Theme;
  platform: Platform;
  renderedImages: string[];
  selectedElement: ElementKey | null;
  onSelectedElementChange: (el: ElementKey | null) => void;
  showSlideNumbers: boolean;
}

// ---------------------------------------------------------------------------
// Toolbar button helper
// ---------------------------------------------------------------------------

function ToolbarBtn({
  active,
  disabled,
  onClick,
  children,
  title,
  className = "",
}: {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  title?: string;
  className?: string;
}) {
  return (
    <button
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`w-7 h-7 flex items-center justify-center rounded text-xs font-semibold transition-colors
        ${disabled ? "opacity-30 cursor-not-allowed" : "cursor-pointer"}
        ${active ? "bg-indigo-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}
        ${className}`}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// elementStyle — compute CSS for a text element on the canvas
// ---------------------------------------------------------------------------

function elementStyle(
  l: TextLayout,
  themeFont: string,
  extra?: React.CSSProperties,
): React.CSSProperties {
  return {
    left: l.align === "right" ? undefined : `${l.x}%`,
    right: l.align === "right" ? `${l.x}%` : undefined,
    top: `${l.y}%`,
    width: `${l.width}%`,
    fontSize: `${l.size * PREVIEW_SCALE}px`,
    textAlign: l.align,
    fontWeight: l.bold ? 900 : 400,
    fontStyle: l.italic ? "italic" : "normal",
    opacity: l.opacity / 100,
    fontFamily: `'${l.font || themeFont}', sans-serif`,
    ...extra,
  };
}

// ---------------------------------------------------------------------------
// InteractiveBox — standalone component (stable identity across renders)
// ---------------------------------------------------------------------------

interface InteractiveBoxProps {
  el: ElementKey;
  layout: TextLayout;
  text: string;
  themeFont: string;
  refObj: React.RefObject<HTMLDivElement | null>;
  extraStyle?: React.CSSProperties;
  extraClass?: string;
  isSelected: boolean;
  isEditing: boolean;
  onStartDrag: (e: React.MouseEvent, el: ElementKey, mode?: DragMode) => void;
  onElementClick: (e: React.MouseEvent, el: ElementKey) => void;
  onElementDoubleClick: (e: React.MouseEvent, el: ElementKey) => void;
  onCommitEdit: (el: ElementKey) => void;
  onEditKeyDown: (e: React.KeyboardEvent, el: ElementKey) => void;
}

function InteractiveBox({
  el,
  layout,
  text,
  themeFont,
  refObj,
  extraStyle,
  extraClass,
  isSelected,
  isEditing,
  onStartDrag,
  onElementClick,
  onElementDoubleClick,
  onCommitEdit,
  onEditKeyDown,
}: InteractiveBoxProps) {
  const borderClass = isEditing
    ? "outline outline-2 outline-indigo-400"
    : isSelected
    ? "outline outline-2 outline-indigo-500"
    : "outline outline-1 outline-dashed outline-transparent hover:outline-gray-400";

  const handleSize = 8;
  const handleStyle: React.CSSProperties = {
    position: "absolute",
    width: handleSize,
    height: handleSize,
    background: "#6366f1",
    border: "1px solid #fff",
    borderRadius: 1,
    zIndex: 20,
  };

  return (
    <div
      className={`absolute leading-tight select-none ${borderClass} rounded ${extraClass ?? ""}`}
      style={{
        ...elementStyle(layout, themeFont, extraStyle),
        cursor: isEditing ? "text" : "grab",
        userSelect: isEditing ? "text" : "none",
        minWidth: "2em",
        minHeight: "1em",
        padding: "2px 4px",
        boxSizing: "border-box",
      }}
      onMouseDown={(e) => {
        if (!isEditing) onStartDrag(e, el, "move");
      }}
      onClick={(e) => onElementClick(e, el)}
      onDoubleClick={(e) => onElementDoubleClick(e, el)}
    >
      {isEditing ? (
        <div
          ref={refObj}
          contentEditable
          suppressContentEditableWarning
          onBlur={() => onCommitEdit(el)}
          onKeyDown={(e) => onEditKeyDown(e, el)}
          className="outline-none whitespace-pre-wrap"
          style={{ minWidth: "4em", minHeight: "1em" }}
        />
      ) : (
        <span className="pointer-events-none whitespace-pre-wrap">
          {text || <span className="opacity-30 italic">Double-click to edit</span>}
        </span>
      )}

      {/* Resize handles — only when selected and not editing */}
      {isSelected && !isEditing && (
        <>
          <div
            style={{ ...handleStyle, top: -handleSize / 2, left: -handleSize / 2, cursor: "nwse-resize" }}
            onMouseDown={(e) => { e.stopPropagation(); onStartDrag(e, el, "move"); }}
          />
          <div
            style={{ ...handleStyle, top: -handleSize / 2, right: -handleSize / 2, cursor: "nesw-resize" }}
            onMouseDown={(e) => { e.stopPropagation(); onStartDrag(e, el, "resize-r"); }}
          />
          <div
            style={{ ...handleStyle, bottom: -handleSize / 2, left: -handleSize / 2, cursor: "nesw-resize" }}
            onMouseDown={(e) => { e.stopPropagation(); onStartDrag(e, el, "move"); }}
          />
          <div
            style={{ ...handleStyle, bottom: -handleSize / 2, right: -handleSize / 2, cursor: "nwse-resize" }}
            onMouseDown={(e) => { e.stopPropagation(); onStartDrag(e, el, "resize-r"); }}
          />
          <div
            style={{ ...handleStyle, top: "50%", right: -handleSize / 2, transform: "translateY(-50%)", cursor: "ew-resize" }}
            onMouseDown={(e) => { e.stopPropagation(); onStartDrag(e, el, "resize-r"); }}
          />
          <div
            style={{ ...handleStyle, top: "50%", left: -handleSize / 2, transform: "translateY(-50%)", cursor: "ew-resize" }}
            onMouseDown={(e) => { e.stopPropagation(); onStartDrag(e, el, "move"); }}
          />
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function CanvasEditor({
  slides,
  activeSlide,
  onActiveSlideChange,
  onSlideChange,
  onAddSlide,
  onDeleteSlide,
  onMoveSlide,
  onApplyLayoutToAll,
  template,
  theme,
  platform,
  renderedImages,
  selectedElement,
  onSelectedElementChange,
  showSlideNumbers,
}: Props) {
  const [editingElement, setEditingElement] = useState<ElementKey | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [sizeDropdownOpen, setSizeDropdownOpen] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const sizeDropdownRef = useRef<HTMLDivElement>(null);

  const current = slides[activeSlide];
  const hasRendered = renderedImages.length > 0;
  const currentImage = renderedImages[activeSlide];

  // Derived layouts (merge defaults with per-slide overrides)
  const hl = { ...DEFAULT_HEADING_LAYOUT, ...current?.headingLayout };
  const bl = { ...DEFAULT_BODY_LAYOUT, ...current?.bodyLayout };
  const fl = { ...DEFAULT_FOOTER_LAYOUT, ...current?.footerLayout };

  function layoutFor(el: ElementKey) {
    return el === "heading" ? hl : el === "body" ? bl : fl;
  }

  function updateLayout(el: ElementKey, patch: Partial<TextLayout>) {
    if (!current) return;
    const key = `${el}Layout` as "headingLayout" | "bodyLayout" | "footerLayout";
    const base = layoutFor(el);
    onSlideChange(activeSlide, {
      ...current,
      [key]: { ...base, ...patch },
    });
  }

  function updateText(el: ElementKey, text: string) {
    if (!current) return;
    onSlideChange(activeSlide, { ...current, [el]: text });
  }

  // Close size dropdown on outside click
  useEffect(() => {
    if (!sizeDropdownOpen) return;
    function handleClick(e: MouseEvent) {
      if (sizeDropdownRef.current && !sizeDropdownRef.current.contains(e.target as Node)) {
        setSizeDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [sizeDropdownOpen]);

  // ------------------------------------------------------------------
  // Drag handling
  // ------------------------------------------------------------------

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragState || !canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const deltaX = e.clientX - dragState.startMouseX;
      const deltaY = e.clientY - dragState.startMouseY;
      const dxPct = (deltaX / rect.width) * 100;
      const dyPct = (deltaY / rect.height) * 100;

      if (dragState.mode === "move") {
        const newX = Math.min(95, Math.max(0, dragState.startLayoutX + dxPct));
        const newY = Math.min(95, Math.max(0, dragState.startLayoutY + dyPct));
        updateLayout(dragState.element, { x: Math.round(newX), y: Math.round(newY) });
      } else {
        const isRight = dragState.mode === "resize-r" || dragState.mode === "resize-br";
        if (isRight) {
          const newW = Math.min(100 - dragState.startLayoutX, Math.max(5, dragState.startLayoutW + dxPct));
          updateLayout(dragState.element, { width: Math.round(newW) });
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dragState, activeSlide, current]
  );

  const handleMouseUp = useCallback(() => {
    setDragState(null);
  }, []);

  useEffect(() => {
    if (dragState) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragState, handleMouseMove, handleMouseUp]);

  // ------------------------------------------------------------------
  // contentEditable sync: push current text into DOM on element switch
  // ------------------------------------------------------------------

  useEffect(() => {
    if (!editingElement || !current) return;
    const ref =
      editingElement === "heading"
        ? headingRef
        : editingElement === "body"
        ? bodyRef
        : footerRef;
    if (ref.current && ref.current.textContent !== current[editingElement]) {
      ref.current.textContent = current[editingElement];
    }
    ref.current?.focus();
  }, [editingElement]); // only re-sync when we enter a new element

  // ------------------------------------------------------------------
  // Element event handlers
  // ------------------------------------------------------------------

  const startDrag = useCallback(
    (e: React.MouseEvent, el: ElementKey, mode: DragMode = "move") => {
      if (editingElement === el) return;
      e.preventDefault();
      e.stopPropagation();
      const layout = el === "heading" ? hl : el === "body" ? bl : fl;
      onSelectedElementChange(el);
      setDragState({
        element: el,
        mode,
        startMouseX: e.clientX,
        startMouseY: e.clientY,
        startLayoutX: layout.x,
        startLayoutY: layout.y,
        startLayoutW: layout.width,
      });
    },
    [editingElement, hl, bl, fl, onSelectedElementChange]
  );

  const handleElementClick = useCallback(
    (e: React.MouseEvent, el: ElementKey) => {
      e.stopPropagation();
      if (editingElement !== el) {
        onSelectedElementChange(el);
      }
    },
    [editingElement, onSelectedElementChange]
  );

  const handleElementDoubleClick = useCallback(
    (e: React.MouseEvent, el: ElementKey) => {
      e.stopPropagation();
      onSelectedElementChange(el);
      setEditingElement(el);
    },
    [onSelectedElementChange]
  );

  const commitEdit = useCallback(
    (el: ElementKey) => {
      const ref =
        el === "heading" ? headingRef : el === "body" ? bodyRef : footerRef;
      const text = ref.current?.textContent ?? "";
      updateText(el, text);
      setEditingElement(null);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeSlide, current]
  );

  const handleEditKeyDown = useCallback(
    (e: React.KeyboardEvent, el: ElementKey) => {
      if (e.key === "Escape") {
        e.preventDefault();
        commitEdit(el);
      }
      if (e.key === "Enter" && el !== "body") {
        e.preventDefault();
        commitEdit(el);
      }
    },
    [commitEdit]
  );

  function handleCanvasClick() {
    if (editingElement) {
      commitEdit(editingElement);
    }
    onSelectedElementChange(null);
  }

  // ------------------------------------------------------------------
  // Toolbar action helpers
  // ------------------------------------------------------------------

  const sel = selectedElement;
  const selLayout = sel ? layoutFor(sel) : null;
  const isDisabled = !sel;

  function tb(patch: Partial<TextLayout>) {
    if (!sel) return;
    updateLayout(sel, patch);
  }

  // Background style (same logic as SlidePreview LivePreview)
  const bgStyle =
    template === "bold"
      ? { background: theme.accent_color, color: theme.text_color }
      : template === "gradient"
      ? {
          background: `linear-gradient(135deg, ${theme.accent_color}, ${theme.bg_color})`,
          color: theme.text_color,
        }
      : template === "neon"
      ? { background: "#0a0a0a", color: theme.accent_color }
      : template === "magazine"
      ? { background: "#ffffff", color: theme.text_color }
      : template === "retro"
      ? { background: "#faf3e0", color: theme.text_color }
      : template === "glassmorphism"
      ? {
          background: `linear-gradient(135deg, ${theme.accent_color}88, ${theme.bg_color})`,
          color: theme.text_color,
        }
      : { background: theme.bg_color, color: theme.text_color };

  if (!current) return null;

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------

  return (
    <div className="flex flex-col h-full">
      {/* ── Formatting toolbar ── */}
      <div className="flex-shrink-0 px-4 py-2 border-b border-gray-800">
        <div className="bg-gray-800/90 border border-gray-700 rounded-lg px-3 py-1.5 flex items-center gap-1.5 flex-wrap">
          {/* Bold */}
          <ToolbarBtn
            active={selLayout?.bold}
            disabled={isDisabled}
            onClick={() => tb({ bold: !selLayout?.bold })}
            title="Bold"
          >
            <span className="font-bold">B</span>
          </ToolbarBtn>

          {/* Italic */}
          <ToolbarBtn
            active={selLayout?.italic}
            disabled={isDisabled}
            onClick={() => tb({ italic: !selLayout?.italic })}
            title="Italic"
          >
            <span className="italic">I</span>
          </ToolbarBtn>

          {/* Divider */}
          <div className="w-px h-5 bg-gray-600 mx-0.5" />

          {/* Alignment */}
          <ToolbarBtn
            active={selLayout?.align === "left"}
            disabled={isDisabled}
            onClick={() => tb({ align: "left" })}
            title="Align Left"
          >
            ≡
          </ToolbarBtn>
          <ToolbarBtn
            active={selLayout?.align === "center"}
            disabled={isDisabled}
            onClick={() => tb({ align: "center" })}
            title="Align Center"
          >
            ☰
          </ToolbarBtn>
          <ToolbarBtn
            active={selLayout?.align === "right"}
            disabled={isDisabled}
            onClick={() => tb({ align: "right" })}
            title="Align Right"
          >
            ≡
          </ToolbarBtn>

          {/* Divider */}
          <div className="w-px h-5 bg-gray-600 mx-0.5" />

          {/* Font size with dropdown */}
          <span className="text-[10px] text-gray-400 flex-shrink-0">Size</span>
          <button
            disabled={isDisabled}
            onClick={() => tb({ size: Math.max(8, (selLayout?.size ?? 20) - 1) })}
            className={`w-6 h-7 flex items-center justify-center rounded text-sm bg-gray-700 text-gray-300 hover:bg-gray-600
              ${isDisabled ? "opacity-30 cursor-not-allowed" : ""}`}
          >
            −
          </button>
          <div className="relative" ref={sizeDropdownRef}>
            <button
              disabled={isDisabled}
              onClick={() => !isDisabled && setSizeDropdownOpen((v) => !v)}
              className={`w-14 h-7 flex items-center justify-between px-2 text-xs rounded bg-gray-700 border border-gray-600 text-white
                ${isDisabled ? "opacity-30 cursor-not-allowed" : "hover:bg-gray-650 cursor-pointer"}`}
            >
              <span>{selLayout?.size ?? ""}</span>
              <svg className={`w-3 h-3 text-gray-400 transition-transform ${sizeDropdownOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {sizeDropdownOpen && !isDisabled && (
              <div className="absolute top-full left-0 mt-1 z-50 bg-gray-800 border border-gray-700 rounded-lg shadow-xl py-1 w-20 max-h-52 overflow-y-auto">
                {FONT_SIZES.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      tb({ size: s });
                      setSizeDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-1 text-left text-xs transition-colors ${
                      selLayout?.size === s
                        ? "bg-indigo-600 text-white"
                        : "text-gray-300 hover:bg-gray-700"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            disabled={isDisabled}
            onClick={() => tb({ size: Math.min(120, (selLayout?.size ?? 20) + 1) })}
            className={`w-6 h-7 flex items-center justify-center rounded text-sm bg-gray-700 text-gray-300 hover:bg-gray-600
              ${isDisabled ? "opacity-30 cursor-not-allowed" : ""}`}
          >
            +
          </button>

          {/* Divider */}
          <div className="w-px h-5 bg-gray-600 mx-0.5" />

          {/* Opacity */}
          <span className="text-[10px] text-gray-400 flex-shrink-0">
            Opacity {selLayout ? `${selLayout.opacity}%` : ""}
          </span>
          <input
            type="range"
            min={10}
            max={100}
            disabled={isDisabled}
            value={selLayout?.opacity ?? 100}
            onChange={(e) => tb({ opacity: Number(e.target.value) })}
            className={`w-20 accent-indigo-500 h-1 ${isDisabled ? "opacity-30" : ""}`}
          />

          {/* Spacer */}
          <div className="flex-1" />

          {/* Apply to all */}
          {slides.length > 1 && (
            <button
              onClick={onApplyLayoutToAll}
              className="px-3 py-1 text-xs rounded bg-gray-700 text-gray-300 hover:bg-gray-600 border border-gray-600 transition-colors flex-shrink-0"
            >
              Apply to All Slides
            </button>
          )}
        </div>
      </div>

      {/* ── Canvas area ── */}
      <div className="flex-1 flex items-center justify-center p-4 min-h-0 overflow-auto">
        <div className="w-full max-w-lg">
          <div
            className={`relative w-full ${PLATFORM_RATIOS[platform]} rounded-xl overflow-hidden border border-gray-700`}
          >
            {hasRendered && currentImage ? (
              <img
                src={`data:image/png;base64,${currentImage}`}
                alt={`Slide ${activeSlide + 1}`}
                className="w-full h-full object-contain"
              />
            ) : (
              <div
                ref={canvasRef}
                className="w-full h-full relative overflow-hidden"
                style={{ ...bgStyle, fontFamily: `'${theme.font}', sans-serif` }}
                onClick={handleCanvasClick}
              >
                {/* Slide number */}
                {showSlideNumbers && (
                  <div
                    className="absolute font-semibold opacity-50 pointer-events-none"
                    style={{
                      top: "3.5%",
                      right: "5%",
                      fontSize: `${12 * PREVIEW_SCALE}px`,
                      color: theme.accent_color,
                    }}
                  >
                    {activeSlide + 1} / {slides.length}
                  </div>
                )}

                {/* Accent bar */}
                <div
                  className="absolute rounded pointer-events-none"
                  style={{
                    left:
                      hl.align === "center"
                        ? "50%"
                        : hl.align === "right"
                        ? undefined
                        : `${hl.x}%`,
                    right: hl.align === "right" ? `${hl.x}%` : undefined,
                    transform: hl.align === "center" ? "translateX(-50%)" : undefined,
                    top: `${hl.y - 5}%`,
                    width: "5%",
                    height: "0.4%",
                    background: theme.accent_color,
                  }}
                />

                {/* Heading */}
                <InteractiveBox
                  el="heading"
                  layout={hl}
                  text={current.heading}
                  themeFont={theme.font}
                  refObj={headingRef}
                  extraClass="leading-tight"
                  isSelected={selectedElement === "heading"}
                  isEditing={editingElement === "heading"}
                  onStartDrag={startDrag}
                  onElementClick={handleElementClick}
                  onElementDoubleClick={handleElementDoubleClick}
                  onCommitEdit={commitEdit}
                  onEditKeyDown={handleEditKeyDown}
                />

                {/* Body */}
                <InteractiveBox
                  el="body"
                  layout={bl}
                  text={current.body}
                  themeFont={theme.font}
                  refObj={bodyRef}
                  extraClass="leading-relaxed"
                  isSelected={selectedElement === "body"}
                  isEditing={editingElement === "body"}
                  onStartDrag={startDrag}
                  onElementClick={handleElementClick}
                  onElementDoubleClick={handleElementDoubleClick}
                  onCommitEdit={commitEdit}
                  onEditKeyDown={handleEditKeyDown}
                />

                {/* Footer */}
                <InteractiveBox
                  el="footer"
                  layout={fl}
                  text={current.footer}
                  themeFont={theme.font}
                  refObj={footerRef}
                  extraStyle={{ color: theme.accent_color }}
                  isSelected={selectedElement === "footer"}
                  isEditing={editingElement === "footer"}
                  onStartDrag={startDrag}
                  onElementClick={handleElementClick}
                  onElementDoubleClick={handleElementDoubleClick}
                  onCommitEdit={commitEdit}
                  onEditKeyDown={handleEditKeyDown}
                />
              </div>
            )}
          </div>

          {/* ── Hint text ── */}
          {!hasRendered && !selectedElement && (
            <p className="text-center text-xs text-gray-600 mt-2">
              Click a text element to select · Double-click to edit · Drag to reposition
            </p>
          )}
          {!hasRendered && selectedElement && (
            <p className="text-center text-xs text-gray-500 mt-2">
              <span className="capitalize">{selectedElement}</span> selected — use toolbar above to format
            </p>
          )}
        </div>
      </div>

      {/* ── Slide management bar ── */}
      <div className="flex-shrink-0 border-t border-gray-800 px-4 py-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {slides.map((slide, i) => (
            <div key={i} className="relative flex-shrink-0 group">
              <button
                onClick={() => onActiveSlideChange(i)}
                className={`w-16 h-16 rounded-md overflow-hidden border-2 transition-all ${
                  i === activeSlide
                    ? "border-indigo-500"
                    : "border-gray-700 hover:border-gray-500"
                }`}
              >
                {hasRendered && renderedImages[i] ? (
                  <img
                    src={`data:image/png;base64,${renderedImages[i]}`}
                    alt={`Thumb ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-[10px] font-bold"
                    style={{ background: theme.bg_color, color: theme.text_color }}
                  >
                    {i + 1}
                  </div>
                )}
              </button>

              {i === activeSlide && (
                <>
                  <button
                    onClick={() => onDeleteSlide(i)}
                    disabled={slides.length <= 1}
                    title="Delete slide"
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-700 hover:bg-red-600
                      text-white text-[9px] flex items-center justify-center leading-none
                      disabled:opacity-30 disabled:cursor-not-allowed shadow"
                  >
                    ×
                  </button>
                  <button
                    onClick={() => onMoveSlide(i, i - 1)}
                    disabled={i === 0}
                    title="Move left"
                    className="absolute bottom-0 left-0 w-5 h-5 rounded-sm bg-gray-800/80 hover:bg-gray-700
                      text-white text-[10px] flex items-center justify-center
                      disabled:opacity-20 disabled:cursor-not-allowed"
                  >
                    ‹
                  </button>
                  <button
                    onClick={() => onMoveSlide(i, i + 1)}
                    disabled={i === slides.length - 1}
                    title="Move right"
                    className="absolute bottom-0 right-0 w-5 h-5 rounded-sm bg-gray-800/80 hover:bg-gray-700
                      text-white text-[10px] flex items-center justify-center
                      disabled:opacity-20 disabled:cursor-not-allowed"
                  >
                    ›
                  </button>
                </>
              )}
            </div>
          ))}

          <button
            onClick={onAddSlide}
            title="Add slide"
            className="flex-shrink-0 w-16 h-16 rounded-md border-2 border-dashed border-gray-700
              hover:border-indigo-500 text-gray-500 hover:text-indigo-400 text-xl
              flex items-center justify-center transition-colors"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}
