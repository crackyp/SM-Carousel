export type TextAlign = "left" | "center" | "right";

export interface TextLayout {
  x: number;        // percentage from left (0-100)
  y: number;        // percentage from top (0-100)
  width: number;    // percentage width of the text box (5-100)
  size: number;     // font size in px (scaled in preview)
  align: TextAlign;
  bold: boolean;
  italic: boolean;
  opacity: number;  // 0-100
  font?: string;    // per-element font override (falls back to theme.font)
}

export interface SlideImage {
  src: string;      // data URL (base64-encoded image)
  x: number;        // percentage from left (0-100)
  y: number;        // percentage from top (0-100)
  width: number;    // percentage width (5-100)
  height: number;   // percentage height (5-100)
}

export interface SlideHidden {
  heading?: boolean;
  body?: boolean;
  footer?: boolean;
}

export interface Slide {
  slide_number: number;
  heading: string;
  body: string;
  footer: string;
  headingLayout?: TextLayout;
  bodyLayout?: TextLayout;
  footerLayout?: TextLayout;
  hidden?: SlideHidden;
  image?: SlideImage;
}

export interface CarouselData {
  title: string;
  caption: string;
  slides: Slide[];
}

export interface Theme {
  bg_color: string;
  text_color: string;
  accent_color: string;
  font: string;
  show_accent: boolean;
}

export type Platform = "instagram" | "linkedin" | "twitter";
export type Template = "minimal" | "bold" | "gradient" | "dark" | "neon" | "magazine" | "retro" | "glassmorphism";
export type Tone = "professional" | "casual" | "educational" | "inspirational";

export const DEFAULT_HEADING_LAYOUT: TextLayout = {
  x: 7, y: 35, width: 86, size: 42, align: "left", bold: true, italic: false, opacity: 100,
};
export const DEFAULT_BODY_LAYOUT: TextLayout = {
  x: 7, y: 55, width: 86, size: 20, align: "left", bold: false, italic: false, opacity: 75,
};
export const DEFAULT_FOOTER_LAYOUT: TextLayout = {
  x: 7, y: 90, width: 86, size: 14, align: "left", bold: true, italic: false, opacity: 70,
};

export const DEFAULT_IMAGE_LAYOUT = {
  x: 30, y: 30, width: 40, height: 40,
};
