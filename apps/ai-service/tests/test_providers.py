import pytest
from app.providers.base import LLMProvider
from app.providers.registry import ModelRegistry
from app.models.schemas import OptionSchema

def test_json_parser_clean():
    raw = '{"answer": "A", "confidence": 0.9, "reasoning": "Ok"}'
    parsed = LLMProvider.parse_json_response(raw)
    assert parsed["answer"] == "A"
    assert parsed["confidence"] == 0.9

def test_json_parser_markdown_fence():
    raw = '```json\n{"answer": "B", "confidence": 0.95, "reasoning": "Markdown test"}\n```'
    parsed = LLMProvider.parse_json_response(raw)
    assert parsed["answer"] == "B"

def test_json_parser_surrounding_text():
    raw = 'Here is the result:\n{"answer": "C", "confidence": 0.88, "reasoning": "Surrounding text"}\nHope this helps!'
    parsed = LLMProvider.parse_json_response(raw)
    assert parsed["answer"] == "C"

@pytest.mark.asyncio
async def test_registry_providers():
    reg = ModelRegistry()
    models = reg.list_all_models()
    assert len(models) >= 6
    openai_p = reg.get_provider("openai")
    assert openai_p is not None

@pytest.mark.asyncio
async def test_simulated_response_generation():
    reg = ModelRegistry()
    provider = reg.get_provider("openai")
    options = [OptionSchema(identifier="A", optionText="Stack"), OptionSchema(identifier="B", optionText="Queue")]
    resp = await provider.generate("gpt-4o", "Which structure is LIFO?", options, demo_mode=True)
    assert resp.status == "simulated"
    assert resp.answer in ("A", "B")
    assert resp.confidence > 0.0
