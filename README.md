# Social Media Carousel Generator

Generate polished social media carousels powered by local Ollama models. Enter a topic, pick a platform and tone, and the AI produces a multi-slide carousel that you can edit inline and export as PNG images.

## Requirements

- **Ollama** running locally (`ollama serve` on port 11434)
- **Python 3.11+** for the backend
- **Node.js 18+** for the frontend
- **Playwright** browser (installed automatically — requires Chromium)

## Quick Start

```bash
# Install backend dependencies
cd backend
pip install -r requirements.txt
playwright install chromium

# Install frontend dependencies
cd ../frontend
npm install

# Run both servers (from project root)
# Windows:
start.bat

# macOS/Linux:
./start.sh
```

Then open **http://localhost:5173** in your browser.

## Architecture

```
frontend/          React app (Vite + TypeScript)
backend/           FastAPI Python server
templates/         Jinja2 HTML templates for slide rendering
```

**Content generation:** frontend → POST /api/generate → Ollama → JSON carousel data

**Preview editing:** inline drag/resize of text elements in the browser

**Export:** Jinja2 + Playwright screenshots via `/api/render` → PNG ZIP download

## Features

- **AI-generated carousels** — topic, platform (Instagram/LinkedIn/Twitter), tone, and slide count
- **Live canvas editor** — drag to reposition, resize handles to adjust text boxes
- **Per-element formatting** — bold, italic, alignment, font size, opacity, per-element fonts
- **8 visual templates** — Minimal, Bold, Gradient, Dark, Neon, Magazine, Retro, Glassmorphism
- **Custom colors** — background, text, and accent color with custom hex input
- **Image upload** — PNG, APNG, JPG, GIF, WebP up to 8 MB
- **Accent bar** — horizontal rule above the heading, toggleable
- **Slide numbers** — toggle on/off per slide
- **Delete & undo** — remove any text element or image and restore it
- **Export** — rendered PNG images bundled in a ZIP

## Default Model

`gemma4:e2b` — configurable via the Generate form. Any model installed via `ollama pull <name>` will work.

## API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/generate` | POST | Generate a carousel from a topic |
| `/api/render` | POST | Render slides to PNG images |
| `/api/models` | GET | List installed Ollama models |
