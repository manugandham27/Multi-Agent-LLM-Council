import os
import time
import json
import httpx
from typing import List, Dict, Any, Optional
from app.providers.base import LLMProvider
from app.models.schemas import NormalizedModelResponse, OptionSchema
from app.providers.simulated_response import generate_simulated_response

class OpenAIProvider(LLMProvider):
    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY", "")
        self.base_url = "https://api.openai.com/v1"

    def get_name(self) -> str:
        return "openai"

    def get_available_models(self) -> List[Dict[str, Any]]:
        return [
            {"modelId": "gpt-4o", "displayName": "GPT-4o", "costIn": 0.0025, "costOut": 0.01},
            {"modelId": "gpt-4o-mini", "displayName": "GPT-4o Mini", "costIn": 0.00015, "costOut": 0.0006},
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
        display_name = f"GPT ({model_id})"
        
        if demo_mode or not self.api_key:
            return generate_simulated_response("openai", model_id, display_name, question_text, options, 0.0025, 0.01)

        prompt = self.build_prompt(question_text, options)
        start_time = time.time()

        try:
            async with httpx.AsyncClient(timeout=timeout_seconds) as client:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": model_id,
                        "messages": [{"role": "user", "content": prompt}],
                        "response_format": {"type": "json_object"},
                        "temperature": 0.1
                    }
                )
                latency_ms = int((time.time() - start_time) * 1000)

                if response.status_code != 200:
                    return NormalizedModelResponse(
                        model=display_name, provider="openai", answer="N/A", confidence=0.0,
                        reasoning=f"API Error {response.status_code}: {response.text}",
                        latencyMs=latency_ms, status="error", errorMessage=response.text
                    )

                data = response.json()
                content = data["choices"][0]["message"]["content"]
                parsed = self.parse_json_response(content)
                usage = data.get("usage", {})
                in_tokens = usage.get("prompt_tokens", 0)
                out_tokens = usage.get("completion_tokens", 0)
                cost = (in_tokens / 1000.0 * 0.0025) + (out_tokens / 1000.0 * 0.01)

                return NormalizedModelResponse(
                    model=display_name, provider="openai",
                    answer=str(parsed.get("answer", "A")).upper().strip(),
                    confidence=float(parsed.get("confidence", 0.9)),
                    reasoning=str(parsed.get("reasoning", "")),
                    latencyMs=latency_ms, inputTokens=in_tokens, outputTokens=out_tokens,
                    estimatedCost=round(cost, 6), status="success"
                )
        except Exception as err:
            latency_ms = int((time.time() - start_time) * 1000)
            return generate_simulated_response("openai", model_id, display_name, question_text, options, 0.0025, 0.01)
