from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
import time
from app.models.schemas import NormalizedModelResponse, OptionSchema

class LLMProvider(ABC):
    """
    Abstract base class for all LLM Provider adapters.
    Ensures easy addition/removal of providers without touching core consensus logic.
    """

    @abstractmethod
    def get_name(self) -> str:
        """Returns the provider name e.g. 'openai', 'google', 'anthropic'."""
        pass

    @abstractmethod
    def get_available_models(self) -> List[Dict[str, Any]]:
        """Returns list of supported model configurations."""
        pass

    @abstractmethod
    async def generate(
        self,
        model_id: str,
        question_text: str,
        options: List[OptionSchema],
        category: Optional[str] = None,
        timeout_seconds: float = 15.0,
        demo_mode: bool = False
    ) -> NormalizedModelResponse:
        """
        Queries the model with normalized prompt, parses JSON output,
        and returns a NormalizedModelResponse.
        """
        pass

    @abstractmethod
    async def health_check(self) -> bool:
        """Returns True if provider API key/connection is configured and healthy."""
        pass

    def estimate_cost(self, model_id: str, input_tokens: int, output_tokens: int) -> float:
        """Calculates estimated USD cost based on token counts."""
        return 0.0

    @staticmethod
    def parse_json_response(raw_text: str) -> Dict[str, Any]:
        """
        Safely parses JSON response from raw model completion text,
        handling markdown codeblocks or surrounding explanatory text.
        """
        import json
        text = raw_text.strip()
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[1].split("```")[0].strip()

        start_idx = text.find("{")
        end_idx = text.rfind("}")
        if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
            text = text[start_idx:end_idx+1]

        return json.loads(text)

    def build_prompt(self, question_text: str, options: List[OptionSchema]) -> str:
        """Builds standardized MCQ prompt across all models."""
        opts_formatted = "\n".join([f"{o.identifier}. {o.optionText}" for o in options])
        return (
            "You are solving a multiple-choice question.\n\n"
            f"Question:\n{question_text}\n\n"
            f"Options:\n{opts_formatted}\n\n"
            "Analyze the question carefully.\n"
            "Return JSON output strictly adhering to this format:\n"
            "{\n"
            '  "answer": "B",\n'
            '  "confidence": 0.98,\n'
            '  "reasoning": "Detailed explanation here..."\n'
            "}\n\n"
            "CRITICAL: The answer MUST be ONLY one of the option identifiers (e.g., A, B, C, D). "
            "Confidence must be a float between 0.0 and 1.0."
        )
