from typing import List
from app.models.schemas import ModelSelection

def get_routed_models(routing_mode: str = "BALANCED") -> List[ModelSelection]:
    """
    Selects default models based on routing mode: FAST, BALANCED, ACCURATE.
    """
    mode = routing_mode.upper() if routing_mode else "BALANCED"

    if mode == "FAST":
        return [
            ModelSelection(provider="openai", modelId="gpt-4o-mini", displayName="GPT-4o Mini"),
            ModelSelection(provider="google", modelId="gemini-1.5-flash", displayName="Gemini 1.5 Flash"),
        ]
    elif mode == "ACCURATE":
        return [
            ModelSelection(provider="openai", modelId="gpt-4o", displayName="GPT-4o"),
            ModelSelection(provider="google", modelId="gemini-1.5-pro", displayName="Gemini 1.5 Pro"),
            ModelSelection(provider="anthropic", modelId="claude-3-5-sonnet", displayName="Claude 3.5 Sonnet"),
            ModelSelection(provider="deepseek", modelId="deepseek-chat", displayName="DeepSeek V3"),
            ModelSelection(provider="mistral", modelId="mistral-large", displayName="Mistral Large 2"),
        ]
    else: # BALANCED (default)
        return [
            ModelSelection(provider="openai", modelId="gpt-4o", displayName="GPT-4o"),
            ModelSelection(provider="google", modelId="gemini-1.5-pro", displayName="Gemini 1.5 Pro"),
            ModelSelection(provider="anthropic", modelId="claude-3-5-sonnet", displayName="Claude 3.5 Sonnet"),
        ]
