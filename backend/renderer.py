import asyncio
import io
import zipfile
from pathlib import Path
from jinja2 import Environment, FileSystemLoader
from playwright.sync_api import sync_playwright

TEMPLATE_DIR = Path(__file__).parent.parent / "templates"

env = Environment(loader=FileSystemLoader(str(TEMPLATE_DIR)))

# Platform dimensions
DIMENSIONS = {
    "instagram": {"width": 1080, "height": 1080},
    "linkedin": {"width": 1280, "height": 720},
    "twitter": {"width": 1200, "height": 675},
}

DEFAULT_HEADING_LAYOUT = {"x": 7, "y": 35, "width": 86, "size": 42, "align": "left", "bold": True, "italic": False, "opacity": 100}
DEFAULT_BODY_LAYOUT = {"x": 7, "y": 55, "width": 86, "size": 20, "align": "left", "bold": False, "italic": False, "opacity": 75}
DEFAULT_FOOTER_LAYOUT = {"x": 7, "y": 90, "width": 86, "size": 14, "align": "left", "bold": True, "italic": False, "opacity": 70}


def render_slide_html(
    slide: dict,
    template_name: str,
    theme: dict,
    platform: str,
    slide_index: int,
    total_slides: int,
    show_slide_numbers: bool = True,
) -> str:
    """Render a single slide to HTML string."""
    template = env.get_template(f"{template_name}.html")
    dims = DIMENSIONS.get(platform, DIMENSIONS["instagram"])

    heading_layout = {**DEFAULT_HEADING_LAYOUT, **(slide.get("headingLayout") or {})}
    body_layout = {**DEFAULT_BODY_LAYOUT, **(slide.get("bodyLayout") or {})}
    footer_layout = {**DEFAULT_FOOTER_LAYOUT, **(slide.get("footerLayout") or {})}
    hidden = slide.get("hidden") or {}
    image = slide.get("image")
    show_accent = theme.get("show_accent", True)

    return template.render(
        slide=slide,
        theme=theme,
        width=dims["width"],
        height=dims["height"],
        slide_index=slide_index,
        total_slides=total_slides,
        heading_layout=heading_layout,
        body_layout=body_layout,
        footer_layout=footer_layout,
        show_slide_numbers=show_slide_numbers,
        hidden=hidden,
        image=image,
        show_accent=show_accent,
    )


def _render_pngs_sync(html_pages: list[str], width: int, height: int) -> list[bytes]:
    """Render HTML pages to PNGs using sync Playwright (runs in a thread)."""
    # On Windows, threads get a SelectorEventLoop which can't spawn subprocesses.
    # Playwright needs subprocess support, so force ProactorEventLoop.
    import sys
    if sys.platform == "win32":
        asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

    images = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(
            viewport={"width": width, "height": height},
            device_scale_factor=2,
        )
        for html in html_pages:
            page.set_content(html, wait_until="load")
            page.wait_for_timeout(500)
            png_bytes = page.screenshot(type="png")
            images.append(png_bytes)
        browser.close()
    return images


async def render_slides_to_png(
    slides: list[dict],
    template_name: str = "minimal",
    theme: dict | None = None,
    platform: str = "instagram",
    show_slide_numbers: bool = True,
) -> list[bytes]:
    """Render all slides to PNG images using Playwright."""
    if theme is None:
        theme = {
            "bg_color": "#ffffff",
            "text_color": "#1a1a1a",
            "accent_color": "#6366f1",
            "font": "Inter",
            "show_accent": True,
        }

    dims = DIMENSIONS.get(platform, DIMENSIONS["instagram"])
    total = len(slides)

    html_pages = []
    for i, slide in enumerate(slides):
        html = render_slide_html(slide, template_name, theme, platform, i, total, show_slide_numbers)
        html_pages.append(html)

    # Run sync Playwright in a thread to avoid event loop conflicts with uvicorn
    images = await asyncio.to_thread(
        _render_pngs_sync, html_pages, dims["width"], dims["height"]
    )
    return images


async def render_slides_to_zip(
    slides: list[dict],
    template_name: str = "minimal",
    theme: dict | None = None,
    platform: str = "instagram",
    show_slide_numbers: bool = True,
) -> bytes:
    """Render all slides and return a ZIP file as bytes."""
    images = await render_slides_to_png(slides, template_name, theme, platform, show_slide_numbers)

    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
        for i, img in enumerate(images):
            zf.writestr(f"slide_{i + 1:02d}.png", img)

    return zip_buffer.getvalue()
