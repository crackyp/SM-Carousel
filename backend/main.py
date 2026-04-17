import base64
import traceback
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel

from carousel_gen import generate_carousel
from renderer import render_slides_to_png, render_slides_to_zip, render_slide_html
from ollama_client import list_models

app = FastAPI(title="Carousel Generator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Models ──────────────────────────────────────────────────────


class GenerateRequest(BaseModel):
    topic: str
    platform: str = "instagram"
    tone: str = "professional"
    slide_count: int = 7
    model: str = "gemma4:e2b"


class RenderRequest(BaseModel):
    slides: list[dict]
    template: str = "minimal"
    platform: str = "instagram"
    theme: dict | None = None
    showSlideNumbers: bool = True


class SlidePreviewRequest(BaseModel):
    slide: dict
    template: str = "minimal"
    platform: str = "instagram"
    theme: dict | None = None
    slide_index: int = 0
    total_slides: int = 1
    showSlideNumbers: bool = True


# ── Endpoints ───────────────────────────────────────────────────


@app.get("/api/models")
async def get_models():
    """List available Ollama models."""
    try:
        models = await list_models()
        return {"models": models}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Cannot reach Ollama: {e}")


@app.post("/api/generate")
async def api_generate(req: GenerateRequest):
    """Generate carousel content from a topic."""
    try:
        result = await generate_carousel(
            topic=req.topic,
            platform=req.platform,
            tone=req.tone,
            slide_count=req.slide_count,
            model=req.model,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/render")
async def api_render(req: RenderRequest):
    """Render slides to PNG images, returned as base64."""
    try:
        slides_dicts = [s if isinstance(s, dict) else s for s in req.slides]
        images = await render_slides_to_png(
            slides=slides_dicts,
            template_name=req.template,
            theme=req.theme,
            platform=req.platform,
            show_slide_numbers=req.showSlideNumbers,
        )
        return {
            "images": [base64.b64encode(img).decode() for img in images],
        }
    except Exception as e:
        tb = traceback.format_exc()
        print(f"[render error] {tb}")
        raise HTTPException(status_code=500, detail=f"{type(e).__name__}: {e}")


@app.post("/api/export/zip")
async def api_export_zip(req: RenderRequest):
    """Export slides as a ZIP of PNGs."""
    try:
        slides_dicts = [s if isinstance(s, dict) else s for s in req.slides]
        zip_bytes = await render_slides_to_zip(
            slides=slides_dicts,
            template_name=req.template,
            theme=req.theme,
            platform=req.platform,
            show_slide_numbers=req.showSlideNumbers,
        )
        return Response(
            content=zip_bytes,
            media_type="application/zip",
            headers={"Content-Disposition": "attachment; filename=carousel.zip"},
        )
    except Exception as e:
        tb = traceback.format_exc()
        print(f"[export error] {tb}")
        raise HTTPException(status_code=500, detail=f"{type(e).__name__}: {e}")


@app.post("/api/preview-html")
async def api_preview_html(req: SlidePreviewRequest):
    """Return rendered HTML for a single slide (for live preview)."""
    theme = req.theme or {
        "bg_color": "#ffffff",
        "text_color": "#1a1a1a",
        "accent_color": "#6366f1",
        "font": "Inter",
        "show_accent": True,
    }
    html = render_slide_html(
        slide=req.slide,
        template_name=req.template,
        theme=theme,
        platform=req.platform,
        slide_index=req.slide_index,
        total_slides=req.total_slides,
        show_slide_numbers=req.showSlideNumbers,
    )
    return Response(content=html, media_type="text/html")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
