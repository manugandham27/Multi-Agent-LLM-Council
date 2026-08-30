from typing import Dict, List, Any, Optional
from app.providers.base import LLMProvider
from app.providers.openai_provider import OpenAIProvider
from app.providers.gemini_provider import GeminiProvider
from app.providers.anthropic_provider import AnthropicProvider
from app.providers.deepseek_provider import DeepSeekProvider
from app.providers.mistral_provider import MistralProvider
from app.providers.ollama_provider import OllamaProvider

class ModelRegistry:
    def __init__(self):
        self._providers: Dict[str, LLMProvider] = {
            "openai": OpenAIProvider(),
            "google": GeminiProvider(),
            "anthropic": AnthropicProvider(),
            "deepseek": DeepSeekProvider(),
            "mistral": MistralProvider(),
            "ollama": OllamaProvider(),
        }

    def get_provider(self, name: str) -> Optional[LLMProvider]:
        return self._providers.get(name.lower())

    def list_all_models(self) -> List[Dict[str, Any]]:
        models = []
        for provider_name, provider in self._providers.items():
            for m in provider.get_available_models():
                models.append({
                    "provider": provider_name,
                    "modelId": m["modelId"],
                    "displayName": m["displayName"],
                    "costPer1kInputTokens": m.get("costIn", 0.0),
                    "costPer1kOutputTokens": m.get("costOut", 0.0),
                })
        return models

    async def health_check_all(self) -> Dict[str, bool]:
        results = {}
        for name, provider in self._providers.items():
            results[name] = await provider.health_check()
        return results

# Global registry instance
registry = ModelRegistry()
