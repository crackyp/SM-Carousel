# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the app

- `start.bat` (Windows) or `start.sh` (bash) launches both backend and frontend. Ollama must be running at `localhost:11434`.
- Backend only: `cd backend && python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload` (FastAPI on :8000).
- Frontend only: `cd frontend && npm run dev` (Vite on :5173, proxies `/api` → :8000).
- Frontend build: `npm run build` (runs `tsc` then `vite build`). No lint or test scripts are configured.
- Backend deps: `pip install -r backend/requirements.txt` then `playwright install chromium` (the renderer launches headless Chromium).

The hardcoded Python path in `start.bat` (`C:\Users\porte\AppData\Local\Programs\Python\Python311\python.exe`) is user-specific — don't assume it's portable.

## Architecture

Three pieces work together: Ollama (content), FastAPI (orchestration + rendering), React (editor UI).

**Content generation flow.** `frontend` calls `POST /api/generate` → `backend/carousel_gen.py` builds a prompt and calls `backend/ollama_client.py` which hits a local Ollama HTTP API. The LLM returns a single JSON object (`{title, caption, slides[]}`), which `extract_json` pulls out of any surrounding markdown or prose. The backend never stores state — each request is independent.

**Rendering flow.** Slides are rendered to PNG server-side via Jinja2 + Playwright. `backend/renderer.py` loads an HTML template from `templates/` (sibling of `backend/`, resolved as `Path(__file__).parent.parent / "templates"`), injects slide content + theme + per-element `TextLayout` overrides, then screenshots each page with headless Chromium at platform-specific dimensions (Instagram 1080² square, LinkedIn/Twitter 1280×720 / 1200×675). PNGs come back base64-encoded for preview, or bundled as a ZIP for download. Playwright is called via `sync_playwright` inside `asyncio.to_thread` — on Windows the worker thread forces `WindowsProactorEventLoopPolicy` because the default `SelectorEventLoop` can't spawn subprocesses.

**Editor model.** `frontend/src/App.tsx` is the single stateful container. `CanvasEditor` is a live HTML preview (same templates, but rendered inline in the browser at ~47% scale — see `PREVIEW_SCALE`) with drag-to-move / drag-to-resize for each text element. A `Slide` carries three optional `TextLayout` objects (`headingLayout`, `bodyLayout`, `footerLayout`), each with percentage-based `x/y/width`, `size`, `align`, `bold`, `italic`, `opacity`, and optional `font`. Defaults live in `frontend/src/types.ts` AND `backend/renderer.py` — **these two sets of defaults must stay in sync**, otherwise the in-browser preview and server-rendered PNG will diverge.

**Template contract.** Each file in `templates/*.html` is a Jinja2 template that receives: `slide`, `theme` (`bg_color`, `text_color`, `accent_color`, `font`), `width`, `height`, `slide_index`, `total_slides`, `heading_layout`, `body_layout`, `footer_layout`, `show_slide_numbers`. Adding a new template = drop an HTML file in `templates/` AND add its name to the `Template` union in `frontend/src/types.ts` (and the selector list). Templates must be self-contained — all CSS inline, fonts loaded from Google Fonts via `@import`.

**Per-element fonts** override `theme.font` when set on a `TextLayout`. The selected element's font is edited via the left sidebar; `App.tsx` wires `onElementFontChange` back into the active slide's layout.

**Default model** is `gemma4:e2b` (see `GenerateRequest` in `main.py` and `carousel_gen.py`). `/api/models` lists whatever is installed locally.
