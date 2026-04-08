import type { Slide, Theme, Platform, Template, Tone } from "./types";

const BASE = "/api";

export async function fetchModels(): Promise<string[]> {
  const res = await fetch(`${BASE}/models`);
  if (!res.ok) throw new Error("Failed to fetch models");
  const data = await res.json();
  return data.models;
}

export async function generateCarousel(params: {
  topic: string;
  platform: Platform;
  tone: Tone;
  slide_count: number;
  model: string;
}) {
  const res = await fetch(`${BASE}/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Generation failed" }));
    throw new Error(err.detail);
  }
  return res.json();
}

export async function renderSlides(params: {
  slides: Slide[];
  template: Template;
  platform: Platform;
  theme: Theme;
  showSlideNumbers?: boolean;
}): Promise<string[]> {
  const res = await fetch(`${BASE}/render`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error("Render failed");
  const data = await res.json();
  return data.images;
}

export async function exportZip(params: {
  slides: Slide[];
  template: Template;
  platform: Platform;
  theme: Theme;
  showSlideNumbers?: boolean;
}): Promise<Blob> {
  const res = await fetch(`${BASE}/export/zip`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error("Export failed");
  return res.blob();
}
