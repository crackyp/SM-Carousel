import { useState } from "react";
import GenerateForm from "./components/GenerateForm";
import CanvasEditor from "./components/CanvasEditor";
import type { ElementKey } from "./components/CanvasEditor";
import TemplateSelector from "./components/TemplateSelector";
import ExportPanel from "./components/ExportPanel";
import { generateCarousel } from "./api";
import type { Slide, SlideImage, Theme, Template, Platform, Tone, CarouselData } from "./types";
import {
  DEFAULT_HEADING_LAYOUT,
  DEFAULT_BODY_LAYOUT,
  DEFAULT_FOOTER_LAYOUT,
  DEFAULT_IMAGE_LAYOUT,
} from "./types";

const DEFAULT_THEME: Theme = {
  bg_color: "#ffffff",
  text_color: "#1a1a1a",
  accent_color: "#6366f1",
  font: "Inter",
  show_accent: true,
};

type DeletionEntry =
  | { slideIndex: number; element: "heading" | "body" | "footer" }
  | { slideIndex: number; element: "image"; snapshot: SlideImage };

export default function App() {
  const [carousel, setCarousel] = useState<CarouselData | null>(null);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [template, setTemplate] = useState<Template>("minimal");
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [renderedImages, setRenderedImages] = useState<string[]>([]);
  const [selectedElement, setSelectedElement] = useState<ElementKey | null>(null);
  const [showSlideNumbers, setShowSlideNumbers] = useState(true);
  const [deletionHistory, setDeletionHistory] = useState<DeletionEntry[]>([]);

  const handleGenerate = async (params: {
    topic: string;
    platform: Platform;
    tone: Tone;
    slide_count: number;
    model: string;
  }) => {
    setLoading(true);
    setError("");
    setRenderedImages([]);
    setPlatform(params.platform);
    try {
      console.log("[generate] sending request:", params);
      const data = await generateCarousel(params);
      console.log("[generate] response:", data);
      if (!data.slides || data.slides.length === 0) {
        throw new Error("No slides returned from model");
      }
      setCarousel(data);
      setSlides(data.slides);
      setActiveSlide(0);
    } catch (e: any) {
      console.error("[generate] error:", e);
      setError(e.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleSlideChange = (index: number, slide: Slide) => {
    const updated = [...slides];
    updated[index] = slide;
    setSlides(updated);
    setRenderedImages([]); // Clear renders on edit
  };

  const handleAddSlide = () => {
    const newSlide: Slide = {
      slide_number: slides.length + 1,
      heading: "New Slide",
      body: "",
      footer: "",
    };
    setSlides([...slides, newSlide]);
    setActiveSlide(slides.length);
    setRenderedImages([]);
  };

  const handleDeleteSlide = (index: number) => {
    if (slides.length <= 1) return;
    const updated = slides.filter((_, i) => i !== index);
    setSlides(updated);
    setActiveSlide(Math.min(activeSlide, updated.length - 1));
    setRenderedImages([]);
  };

  const handleMoveSlide = (from: number, to: number) => {
    if (to < 0 || to >= slides.length) return;
    const updated = [...slides];
    const [moved] = updated.splice(from, 1);
    updated.splice(to, 0, moved);
    setSlides(updated);
    setActiveSlide(to);
    setRenderedImages([]);
  };

  const handleDeleteElement = (element: ElementKey) => {
    const current = slides[activeSlide];
    if (!current) return;

    if (element === "image") {
      if (!current.image) return;
      const snapshot = current.image;
      const updated = [...slides];
      const { image: _image, ...rest } = current;
      updated[activeSlide] = rest;
      setSlides(updated);
      setDeletionHistory((h) => [...h, { slideIndex: activeSlide, element: "image", snapshot }]);
    } else {
      const hidden = { ...(current.hidden ?? {}) };
      if (hidden[element]) return;
      hidden[element] = true;
      const updated = [...slides];
      updated[activeSlide] = { ...current, hidden };
      setSlides(updated);
      setDeletionHistory((h) => [...h, { slideIndex: activeSlide, element }]);
    }
    setSelectedElement(null);
    setRenderedImages([]);
  };

  const handleUndoDelete = () => {
    if (deletionHistory.length === 0) return;
    const last = deletionHistory[deletionHistory.length - 1];
    if (last.slideIndex >= slides.length) {
      setDeletionHistory((h) => h.slice(0, -1));
      return;
    }
    const updated = [...slides];
    const target = updated[last.slideIndex];
    if (last.element === "image") {
      updated[last.slideIndex] = { ...target, image: last.snapshot };
    } else {
      const hidden = { ...(target.hidden ?? {}) };
      delete hidden[last.element];
      updated[last.slideIndex] = { ...target, hidden };
    }
    setSlides(updated);
    setDeletionHistory((h) => h.slice(0, -1));
    setActiveSlide(last.slideIndex);
    setRenderedImages([]);
  };

  const handleUploadImage = (dataUrl: string) => {
    const current = slides[activeSlide];
    if (!current) return;
    const image: SlideImage = { src: dataUrl, ...DEFAULT_IMAGE_LAYOUT };
    const updated = [...slides];
    updated[activeSlide] = { ...current, image };
    setSlides(updated);
    setRenderedImages([]);
  };

  const handleApplyLayoutToAll = () => {
    const current = slides[activeSlide];
    if (!current) return;
    const updated = slides.map((s) => ({
      ...s,
      headingLayout: current.headingLayout ? { ...current.headingLayout } : undefined,
      bodyLayout: current.bodyLayout ? { ...current.bodyLayout } : undefined,
      footerLayout: current.footerLayout ? { ...current.footerLayout } : undefined,
    }));
    setSlides(updated);
    setRenderedImages([]);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4">
        <h1 className="text-xl font-bold">
          <span className="text-indigo-400">Carousel</span> Generator
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Powered by local Ollama models
        </p>
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Left sidebar — Generate + Style */}
        <aside className="w-80 border-r border-gray-800 overflow-y-auto p-5 space-y-6 flex-shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
              Generate
            </h2>
            <GenerateForm onGenerate={handleGenerate} loading={loading} />
          </div>

          {slides.length > 0 && (
            <>
              <hr className="border-gray-800" />
              <div>
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
                  Style
                </h2>
                <TemplateSelector
                  template={template}
                  onTemplateChange={(t) => {
                    setTemplate(t);
                    setRenderedImages([]);
                  }}
                  theme={theme}
                  onThemeChange={(t) => {
                    setTheme(t);
                    setRenderedImages([]);
                  }}
                  showSlideNumbers={showSlideNumbers}
                  onShowSlideNumbersChange={(v) => {
                    setShowSlideNumbers(v);
                    setRenderedImages([]);
                  }}
                  selectedElement={selectedElement}
                  onElementFontChange={(font) => {
                    if (!selectedElement) return;
                    const current = slides[activeSlide];
                    if (!current) return;
                    const key = `${selectedElement}Layout` as "headingLayout" | "bodyLayout" | "footerLayout";
                    const defaultLayout = selectedElement === "heading" ? DEFAULT_HEADING_LAYOUT
                      : selectedElement === "body" ? DEFAULT_BODY_LAYOUT
                      : DEFAULT_FOOTER_LAYOUT;
                    const base = { ...defaultLayout, ...current[key] };
                    handleSlideChange(activeSlide, {
                      ...current,
                      [key]: { ...base, font },
                    });
                  }}
                />
              </div>

              <hr className="border-gray-800" />
              <div>
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
                  Export
                </h2>
                <ExportPanel
                  slides={slides}
                  template={template}
                  theme={theme}
                  platform={platform}
                  caption={carousel?.caption || ""}
                  onRenderComplete={setRenderedImages}
                  showSlideNumbers={showSlideNumbers}
                />
              </div>
            </>
          )}
        </aside>

        {/* Main content */}
        <main className="flex-1 flex flex-col">
          {/* Error banner — always visible */}
          {error && (
            <div className="bg-red-900/40 border-b border-red-800 px-6 py-3 flex items-center justify-between">
              <p className="text-red-400 text-sm">{error}</p>
              <button
                onClick={() => setError("")}
                className="text-red-400 hover:text-red-300 text-sm font-bold ml-4"
              >
                Dismiss
              </button>
            </div>
          )}

          {slides.length === 0 ? (
            <div className="flex-1 flex items-center justify-center min-h-0">
              <div className="text-center">
                <div className="text-6xl mb-4 opacity-20">
                  &#9632;&#9632;&#9632;
                </div>
                <p className="text-gray-500 text-lg">
                  Enter a topic and generate your carousel
                </p>
                <p className="text-gray-600 text-sm mt-2">
                  Make sure Ollama is running on localhost:11434
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-0">
              <CanvasEditor
                slides={slides}
                activeSlide={activeSlide}
                onActiveSlideChange={setActiveSlide}
                onSlideChange={handleSlideChange}
                onAddSlide={handleAddSlide}
                onDeleteSlide={handleDeleteSlide}
                onMoveSlide={handleMoveSlide}
                onApplyLayoutToAll={handleApplyLayoutToAll}
                template={template}
                theme={theme}
                platform={platform}
                renderedImages={renderedImages}
                selectedElement={selectedElement}
                onSelectedElementChange={setSelectedElement}
                showSlideNumbers={showSlideNumbers}
                onDeleteElement={handleDeleteElement}
                onUndoDelete={handleUndoDelete}
                canUndoDelete={deletionHistory.length > 0}
                onUploadImage={handleUploadImage}
                onClearRenders={() => setRenderedImages([])}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
