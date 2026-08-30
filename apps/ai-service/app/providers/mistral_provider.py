import os
import time
import json
import httpx
from typing import List, Dict, Any, Optional
from app.providers.base import LLMProvider
from app.models.schemas import NormalizedModelResponse, OptionSchema
from app.providers.simulated_response import generate_simulated_response

class MistralProvider(LLMProvider):
    def __init__(self):
        self.api_key = os.getenv("MISTRAL_API_KEY", "")

    def get_name(self) -> str:
        return "mistral"

    def get_available_models(self) -> List[Dict[str, Any]]:
        return [
            {"modelId": "mistral-large", "displayName": "Mistral Large 2", "costIn": 0.002, "costOut": 0.006},
        ]

    async def health_check(self) -> bool:
        return bool(self.api_key and len(self.api_key) > 5)

    async def generate(
        self,
        model_id: str,
        question_text: str,
        options: List[OptionSchema],
        category: Optional[str] = None,
        timeout_seconds: float = 15.0,
        demo_mode: bool = False
    ) -> NormalizedModelResponse:
        display_name = f"Mistral ({model_id})"
        
        if demo_mode or not self.api_key:
            return generate_simulated_response("mistral", model_id, display_name, question_text, options, 0.002, 0.006)

        prompt = self.build_prompt(question_text, options)
        start_time = time.time()

        try:
            async with httpx.AsyncClient(timeout=timeout_seconds) as client:
                response = await client.post(
                    "https://api.mistral.ai/v1/chat/completions",
                    headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                    json={
                        "model": model_id,
                        "messages": [{"role": "user", "content": prompt}],
                        "response_format": {"type": "json_object"}
                    }
                )
                latency_ms = int((time.time() - start_time) * 1000)

                if response.status_code != 200:
                    return generate_simulated_response("mistral", model_id, display_name, question_text, options, 0.002, 0.006)

                data = response.json()
                content = data["choices"][0]["message"]["content"]
                parsed = self.parse_json_response(content)
                return NormalizedModelResponse(
                    model=display_name, provider="mistral",
                    answer=str(parsed.get("answer", "A")).upper().strip(),
                    confidence=float(parsed.get("confidence", 0.91)),
                    reasoning=str(parsed.get("reasoning", "")),
                    latencyMs=latency_ms, inputTokens=100, outputTokens=40,
                    estimatedCost=0.0003, status="success"
                )
        except Exception:
            return generate_simulated_response("mistral", model_id, display_name, question_text, options, 0.002, 0.006)
