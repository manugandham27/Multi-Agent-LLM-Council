import pytest
from app.models.schemas import NormalizedModelResponse, OptionSchema
from app.engine.judge import evaluate_judge

@pytest.mark.asyncio
async def test_evaluate_judge_with_responses():
    options = [
        OptionSchema(identifier="A", optionText="Queue"),
        OptionSchema(identifier="B", optionText="Stack"),
    ]
    responses = [
        NormalizedModelResponse(model="GPT-4o", provider="openai", answer="B", confidence=0.99, reasoning="Stack is LIFO.", latencyMs=300, status="success"),
        NormalizedModelResponse(model="Gemini", provider="google", answer="A", confidence=0.85, reasoning="Queue is FIFO.", latencyMs=250, status="success"),
    ]
    judge_result = await evaluate_judge("Which is LIFO?", options, responses, "gpt-4o", True)
    assert judge_result is not None
    assert judge_result.selectedAnswer == "B"
    assert judge_result.confidence == 0.99
    assert "Judge evaluated candidate reasoning" in judge_result.evaluationReasoning

@pytest.mark.asyncio
async def test_evaluate_judge_empty_responses():
    options = [OptionSchema(identifier="A", optionText="Default")]
    judge_result = await evaluate_judge("Empty test", options, [], "gpt-4o", True)
    assert judge_result.selectedAnswer == "A"
    assert judge_result.confidence == 0.5
