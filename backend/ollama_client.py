import httpx
import json
import re
from typing import Optional


OLLAMA_BASE = "http://localhost:11434"


async def list_models() -> list[str]:
    """Get available Ollama models."""
    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{OLLAMA_BASE}/api/tags")
        resp.raise_for_status()
        return [m["name"] for m in resp.json().get("models", [])]


async def generate(
    prompt: str,
    model: str = "gemma4:e2b",
    system: Optional[str] = None,
    temperature: float = 0.7,
) -> str:
    """Generate text from Ollama, returning the full response."""
    payload = {
        "model": model,
        "prompt": prompt,
        "stream": False,
        "options": {"temperature": temperature},
    }
    if system:
        payload["system"] = system

    async with httpx.AsyncClient(timeout=120.0) as client:
        resp = await client.post(f"{OLLAMA_BASE}/api/generate", json=payload)
        resp.raise_for_status()
        return resp.json()["response"]


def extract_json(text: str) -> dict:
    """Extract JSON from LLM response, handling markdown code fences."""
    # Try to find JSON in code fences first
    fence_match = re.search(r"```(?:json)?\s*\n?([\s\S]*?)\n?```", text)
    if fence_match:
        text = fence_match.group(1)

    # Try to find a JSON object
    brace_start = text.find("{")
    if brace_start == -1:
        raise ValueError("No JSON object found in response")

    # Find matching closing brace
    depth = 0
    for i in range(brace_start, len(text)):
        if text[i] == "{":
            depth += 1
        elif text[i] == "}":
            depth -= 1
            if depth == 0:
                return json.loads(text[brace_start : i + 1])

    raise ValueError("Unbalanced JSON in response")
