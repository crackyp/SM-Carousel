from ollama_client import generate, extract_json


SYSTEM_PROMPT = """You are a social media content expert. You create engaging carousel content.
You MUST respond with valid JSON only — no extra text before or after the JSON.
"""

CAROUSEL_PROMPT = """Create a {platform} carousel about: {topic}

Tone: {tone}
Number of slides: {slide_count}

Return a JSON object with this exact structure:
{{
  "title": "carousel title",
  "caption": "post caption with hashtags",
  "slides": [
    {{
      "slide_number": 1,
      "heading": "Hook / attention-grabbing title (slide 1 is always the cover)",
      "body": "supporting text (2-3 short lines max)",
      "footer": "optional small text or tip"
    }}
  ]
}}

Rules:
- Slide 1 is the COVER — big bold hook, minimal body text
- Last slide is always a CTA (call to action) — "Follow for more", "Save this", etc.
- Middle slides each cover ONE key point
- Keep text SHORT — carousels are visual, not essays
- heading should be punchy and bold
- body should be 2-3 concise bullet points or short sentences
- footer is optional — use for tips, stats, or small annotations
- Return ONLY the JSON, no other text
"""


async def generate_carousel(
    topic: str,
    platform: str = "linkedin",
    tone: str = "professional",
    slide_count: int = 7,
    model: str = "gemma4:e2b",
) -> dict:
    """Generate carousel content using Ollama."""
    prompt = CAROUSEL_PROMPT.format(
        topic=topic,
        platform=platform,
        tone=tone,
        slide_count=slide_count,
    )

    response = await generate(prompt, model=model, system=SYSTEM_PROMPT)
    data = extract_json(response)

    # Validate structure
    if "slides" not in data:
        raise ValueError("Response missing 'slides' array")

    for i, slide in enumerate(data["slides"]):
        slide.setdefault("slide_number", i + 1)
        slide.setdefault("heading", "")
        slide.setdefault("body", "")
        slide.setdefault("footer", "")

    data.setdefault("title", topic)
    data.setdefault("caption", "")

    return data
