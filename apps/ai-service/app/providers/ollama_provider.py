import os
import time
import json
import httpx
from typing import List, Dict, Any, Optional
from app.providers.base import LLMProvider
from app.models.schemas import NormalizedModelResponse, OptionSchema
from app.providers.simulated_response import generate_simulated_response

class OllamaProvider(LLMProvider):
    def __init__(self):
        self.base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

    def get_name(self) -> str:
        return "ollama"

    def get_available_models(self) -> List[Dict[str, Any]]:
        return [
            {"modelId": "llama3", "displayName": "Llama 3.1 8B (Local)", "costIn": 0.0, "costOut": 0.0},
        ]

    async def health_check(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=2.0) as client:
                res = await client.get(f"{self.base_url}/api/tags")
                return res.status_code == 200
        except Exception:
            return False

    async def generate(
        self,
        model_id: str,
        question_text: str,
        options: List[OptionSchema],
        category: Optional[str] = None,
        timeout_seconds: float = 15.0,
        demo_mode: bool = False
    ) -> NormalizedModelResponse:
        display_name = f"Ollama ({model_id})"
        
        if demo_mode:
            return generate_simulated_response("ollama", model_id, display_name, question_text, options, 0.0, 0.0)

        prompt = self.build_prompt(question_text, options)
        start_time = time.time()

        try:
            async with httpx.AsyncClient(timeout=timeout_seconds) as client:
                response = await client.post(
                    f"{self.base_url}/api/generate",
                    json={
                        "model": model_id,
                        "prompt": prompt,
                        "format": "json",
                        "stream": False
                    }
                )
                latency_ms = int((time.time() - start_time) * 1000)

                if response.status_code != 200:
                    return generate_simulated_response("ollama", model_id, display_name, question_text, options, 0.0, 0.0)

                data = response.json()
                raw_response = data.get("response", "{}")
                parsed = self.parse_json_response(raw_response)
                return NormalizedModelResponse(
                    model=display_name, provider="ollama",
                    answer=str(parsed.get("answer", "A")).upper().strip(),
                    confidence=float(parsed.get("confidence", 0.88)),
                    reasoning=str(parsed.get("reasoning", "")),
                    latencyMs=latency_ms, inputTokens=100, outputTokens=30,
                    estimatedCost=0.0, status="success"
                )
        except Exception:
            return generate_simulated_response("ollama", model_id, display_name, question_text, options, 0.0, 0.0)
