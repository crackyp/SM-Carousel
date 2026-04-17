import { useState } from "react";
import { renderSlides, exportZip } from "../api";
import type { Slide, Theme, Template, Platform } from "../types";

interface Props {
  slides: Slide[];
  template: Template;
  theme: Theme;
  platform: Platform;
  caption: string;
  onRenderComplete: (images: string[]) => void;
  showSlideNumbers: boolean;
}

export default function ExportPanel({
  slides,
  template,
  theme,
  platform,
  caption,
  onRenderComplete,
  showSlideNumbers,
}: Props) {
  const [rendering, setRendering] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Force-commit any focused contentEditable before render/export, so the
  // in-flight edit flushes into React state before we serialize `slides`.
  // Runs on mouseDown (before click) so React flushes between the two events.
  const commitPendingEdit = () => {
    const el = document.activeElement;
    if (el instanceof HTMLElement && el.isContentEditable) {
      el.blur();
    }
  };

  const handleRender = async () => {
    setRendering(true);
    try {
      const images = await renderSlides({ slides, template, platform, theme, showSlideNumbers });
      onRenderComplete(images);
    } catch (e: any) {
      alert(`Render failed: ${e.message}`);
    } finally {
      setRendering(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await exportZip({ slides, template, platform, theme, showSlideNumbers });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "carousel.zip";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      alert(`Export failed: ${e.message}`);
    } finally {
      setExporting(false);
    }
  };

  const handleCopyCaption = () => {
    navigator.clipboard.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-3">
      <button
        onMouseDown={commitPendingEdit}
        onClick={handleRender}
        disabled={rendering || slides.length === 0}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
      >
        {rendering ? "Rendering..." : "Render Slides"}
      </button>

      <button
        onMouseDown={commitPendingEdit}
        onClick={handleExport}
        disabled={exporting || slides.length === 0}
        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
      >
        {exporting ? "Exporting..." : "Download ZIP"}
      </button>

      {caption && (
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Caption
          </label>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 text-sm text-gray-300 whitespace-pre-wrap max-h-32 overflow-y-auto">
            {caption}
          </div>
          <button
            onClick={handleCopyCaption}
            className="mt-1.5 text-xs text-indigo-400 hover:text-indigo-300"
          >
            {copied ? "Copied!" : "Copy caption"}
          </button>
        </div>
      )}
    </div>
  );
}
