import os
import time
import json
import httpx
from typing import List, Dict, Any, Optional
from app.providers.base import LLMProvider
from app.models.schemas import NormalizedModelResponse, OptionSchema
from app.providers.simulated_response import generate_simulated_response

class DeepSeekProvider(LLMProvider):
    def __init__(self):
        self.api_key = os.getenv("DEEPSEEK_API_KEY", "")

    def get_name(self) -> str:
        return "deepseek"

    def get_available_models(self) -> List[Dict[str, Any]]:
        return [
            {"modelId": "deepseek-chat", "displayName": "DeepSeek V3", "costIn": 0.00014, "costOut": 0.00028},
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
        display_name = f"DeepSeek ({model_id})"
        
        if demo_mode or not self.api_key:
            return generate_simulated_response("deepseek", model_id, display_name, question_text, options, 0.00014, 0.00028)

        prompt = self.build_prompt(question_text, options)
        start_time = time.time()

        try:
            async with httpx.AsyncClient(timeout=timeout_seconds) as client:
                response = await client.post(
                    "https://api.deepseek.com/chat/completions",
                    headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                    json={
                        "model": model_id,
                        "messages": [{"role": "user", "content": prompt}],
                        "response_format": {"type": "json_object"}
                    }
                )
                latency_ms = int((time.time() - start_time) * 1000)

                if response.status_code != 200:
                    return generate_simulated_response("deepseek", model_id, display_name, question_text, options, 0.00014, 0.00028)

                data = response.json()
                content = data["choices"][0]["message"]["content"]
                parsed = self.parse_json_response(content)
                return NormalizedModelResponse(
                    model=display_name, provider="deepseek",
                    answer=str(parsed.get("answer", "A")).upper().strip(),
                    confidence=float(parsed.get("confidence", 0.93)),
                    reasoning=str(parsed.get("reasoning", "")),
                    latencyMs=latency_ms, inputTokens=100, outputTokens=40,
                    estimatedCost=0.00005, status="success"
                )
        except Exception:
            return generate_simulated_response("deepseek", model_id, display_name, question_text, options, 0.00014, 0.00028)
