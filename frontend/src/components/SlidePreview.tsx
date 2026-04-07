import type { Slide, Theme, Template, Platform, TextLayout } from "../types";
import {
  DEFAULT_HEADING_LAYOUT,
  DEFAULT_BODY_LAYOUT,
  DEFAULT_FOOTER_LAYOUT,
} from "../types";

interface Props {
  slides: Slide[];
  activeSlide: number;
  onActiveSlideChange: (index: number) => void;
  renderedImages: string[];
  template: Template;
  theme: Theme;
  platform: Platform;
}

const PLATFORM_RATIOS: Record<Platform, string> = {
  instagram: "aspect-square",
  linkedin: "aspect-video",
  twitter: "aspect-video",
};

export default function SlidePreview({
  slides,
  activeSlide,
  onActiveSlideChange,
  renderedImages,
  template,
  theme,
  platform,
}: Props) {
  const current = slides[activeSlide];
  if (!current) return null;

  const hasRendered = renderedImages.length > 0;
  const currentImage = renderedImages[activeSlide];

  return (
    <div className="space-y-4">
      {/* Main preview */}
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
          <LivePreview
            slide={current}
            theme={theme}
            template={template}
            slideIndex={activeSlide}
            totalSlides={slides.length}
          />
        )}
      </div>

      {/* Thumbnail strip */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {slides.map((slide, i) => (
          <button
            key={i}
            onClick={() => onActiveSlideChange(i)}
            className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-all ${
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
        ))}
      </div>
    </div>
  );
}

// Scale factor: the preview container is roughly 512px, but slides are 1080px.
// We use percentages for position so it scales naturally. Font sizes need scaling.
const PREVIEW_SCALE = 0.47; // ~512/1080

function LivePreview({
  slide,
  theme,
  template,
  slideIndex,
  totalSlides,
}: {
  slide: Slide;
  theme: Theme;
  template: Template;
  slideIndex: number;
  totalSlides: number;
}) {
  const bgStyle =
    template === "bold"
      ? { background: theme.accent_color, color: theme.text_color }
      : template === "gradient"
      ? {
          background: `linear-gradient(135deg, ${theme.accent_color}, ${theme.bg_color})`,
          color: theme.text_color,
        }
      : { background: theme.bg_color, color: theme.text_color };

  const hl = { ...DEFAULT_HEADING_LAYOUT, ...slide.headingLayout };
  const bl = { ...DEFAULT_BODY_LAYOUT, ...slide.bodyLayout };
  const fl = { ...DEFAULT_FOOTER_LAYOUT, ...slide.footerLayout };

  const textStyle = (l: typeof hl, extra?: React.CSSProperties): React.CSSProperties => ({
    left: l.align === "right" ? undefined : `${l.x}%`,
    right: l.align === "right" ? `${l.x}%` : undefined,
    top: `${l.y}%`,
    fontSize: `${l.size * PREVIEW_SCALE}px`,
    textAlign: l.align,
    fontWeight: l.bold ? 900 : 400,
    fontStyle: l.italic ? "italic" : "normal",
    opacity: l.opacity / 100,
    maxWidth: `${100 - l.x - 5}%`,
    ...extra,
  });

  return (
    <div
      className="w-full h-full relative overflow-hidden"
      style={{ ...bgStyle, fontFamily: `'${theme.font}', sans-serif` }}
    >
      {/* Slide number */}
      <div
        className="absolute font-semibold opacity-50"
        style={{
          top: "3.5%",
          right: "5%",
          fontSize: `${12 * PREVIEW_SCALE}px`,
          color: theme.accent_color,
        }}
      >
        {slideIndex + 1} / {totalSlides}
      </div>

      {/* Accent bar */}
      <div
        className="absolute rounded"
        style={{
          left: hl.align === "center" ? "50%" : hl.align === "right" ? undefined : `${hl.x}%`,
          right: hl.align === "right" ? `${hl.x}%` : undefined,
          transform: hl.align === "center" ? "translateX(-50%)" : undefined,
          top: `${hl.y - 5}%`,
          width: "5%",
          height: "0.4%",
          background: theme.accent_color,
        }}
      />

      {/* Heading */}
      <div className="absolute leading-tight" style={textStyle(hl)}>
        {slide.heading || "Slide heading..."}
      </div>

      {/* Body */}
      {slide.body && (
        <div
          className="absolute leading-relaxed whitespace-pre-line"
          style={textStyle(bl)}
        >
          {slide.body}
        </div>
      )}

      {/* Footer */}
      {slide.footer && (
        <div
          className="absolute"
          style={textStyle(fl, { color: theme.accent_color })}
        >
          {slide.footer}
        </div>
      )}
    </div>
  );
}
