import os
import time
import json
import httpx
from typing import List, Dict, Any, Optional
from app.providers.base import LLMProvider
from app.models.schemas import NormalizedModelResponse, OptionSchema
from app.providers.simulated_response import generate_simulated_response

class AnthropicProvider(LLMProvider):
    def __init__(self):
        self.api_key = os.getenv("ANTHROPIC_API_KEY", "")

    def get_name(self) -> str:
        return "anthropic"

    def get_available_models(self) -> List[Dict[str, Any]]:
        return [
            {"modelId": "claude-3-5-sonnet", "displayName": "Claude 3.5 Sonnet", "costIn": 0.003, "costOut": 0.015},
            {"modelId": "claude-3-haiku", "displayName": "Claude 3 Haiku", "costIn": 0.00025, "costOut": 0.00125},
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
        display_name = f"Claude ({model_id})"
        
        if demo_mode or not self.api_key:
            return generate_simulated_response("anthropic", model_id, display_name, question_text, options, 0.003, 0.015)

        prompt = self.build_prompt(question_text, options)
        start_time = time.time()

        try:
            async with httpx.AsyncClient(timeout=timeout_seconds) as client:
                response = await client.post(
                    "https://api.anthropic.com/v1/messages",
                    headers={
                        "x-api-key": self.api_key,
                        "anthropic-version": "2023-06-01",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": model_id,
                        "max_tokens": 500,
                        "messages": [{"role": "user", "content": prompt}]
                    }
                )
                latency_ms = int((time.time() - start_time) * 1000)

                if response.status_code != 200:
                    return NormalizedModelResponse(
                        model=display_name, provider="anthropic", answer="N/A", confidence=0.0,
                        reasoning=f"Anthropic API Error {response.status_code}: {response.text}",
                        latencyMs=latency_ms, status="error", errorMessage=response.text
                    )

                data = response.json()
                text = data["content"][0]["text"]
                
                # Extract JSON substring if wrapped in markdown block
                if "```json" in text:
                    text = text.split("```json")[1].split("```")[0].strip()
                elif "```" in text:
                    text = text.split("```")[1].split("```")[0].strip()

                parsed = json.loads(text)
                usage = data.get("usage", {})
                in_tokens = usage.get("input_tokens", 100)
                out_tokens = usage.get("output_tokens", 40)
                cost = (in_tokens / 1000.0 * 0.003) + (out_tokens / 1000.0 * 0.015)

                return NormalizedModelResponse(
                    model=display_name, provider="anthropic",
                    answer=str(parsed.get("answer", "A")).upper().strip(),
                    confidence=float(parsed.get("confidence", 0.98)),
                    reasoning=str(parsed.get("reasoning", "")),
                    latencyMs=latency_ms, inputTokens=in_tokens, outputTokens=out_tokens,
                    estimatedCost=round(cost, 6), status="success"
                )
        except Exception:
            latency_ms = int((time.time() - start_time) * 1000)
            return generate_simulated_response("anthropic", model_id, display_name, question_text, options, 0.003, 0.015)
