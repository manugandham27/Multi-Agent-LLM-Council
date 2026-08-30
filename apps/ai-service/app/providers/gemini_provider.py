import os
import time
import json
import httpx
from typing import List, Dict, Any, Optional
from app.providers.base import LLMProvider
from app.models.schemas import NormalizedModelResponse, OptionSchema
from app.providers.simulated_response import generate_simulated_response

class GeminiProvider(LLMProvider):
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_API_KEY", "")

    def get_name(self) -> str:
        return "google"

    def get_available_models(self) -> List[Dict[str, Any]]:
        return [
            {"modelId": "gemini-1.5-pro", "displayName": "Gemini 1.5 Pro", "costIn": 0.00125, "costOut": 0.005},
            {"modelId": "gemini-1.5-flash", "displayName": "Gemini 1.5 Flash", "costIn": 0.000075, "costOut": 0.0003},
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
        display_name = f"Gemini ({model_id})"
        
        if demo_mode or not self.api_key:
            return generate_simulated_response("google", model_id, display_name, question_text, options, 0.00125, 0.005)

        prompt = self.build_prompt(question_text, options)
        start_time = time.time()

        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_id}:generateContent?key={self.api_key}"
            async with httpx.AsyncClient(timeout=timeout_seconds) as client:
                response = await client.post(
                    url,
                    json={
                        "contents": [{"parts": [{"text": prompt}]}],
                        "generationConfig": {"response_mime_type": "application/json"}
                    }
                )
                latency_ms = int((time.time() - start_time) * 1000)

                if response.status_code != 200:
                    return NormalizedModelResponse(
                        model=display_name, provider="google", answer="N/A", confidence=0.0,
                        reasoning=f"Gemini API Error {response.status_code}: {response.text}",
                        latencyMs=latency_ms, status="error", errorMessage=response.text
                    )

                data = response.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"]
                parsed = self.parse_json_response(text)
                
                in_tokens = data.get("usageMetadata", {}).get("promptTokenCount", 100)
                out_tokens = data.get("usageMetadata", {}).get("candidatesTokenCount", 40)
                cost = (in_tokens / 1000.0 * 0.00125) + (out_tokens / 1000.0 * 0.005)

                return NormalizedModelResponse(
                    model=display_name, provider="google",
                    answer=str(parsed.get("answer", "A")).upper().strip(),
                    confidence=float(parsed.get("confidence", 0.95)),
                    reasoning=str(parsed.get("reasoning", "")),
                    latencyMs=latency_ms, inputTokens=in_tokens, outputTokens=out_tokens,
                    estimatedCost=round(cost, 6), status="success"
                )
        except Exception:
            latency_ms = int((time.time() - start_time) * 1000)
            return generate_simulated_response("google", model_id, display_name, question_text, options, 0.00125, 0.005)
