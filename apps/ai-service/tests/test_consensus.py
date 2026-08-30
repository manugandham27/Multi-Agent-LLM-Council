import pytest
import asyncio
from app.models.schemas import NormalizedModelResponse, OptionSchema
from app.engine.consensus import calculate_consensus
from app.engine.disagreement import calculate_disagreement

def test_majority_voting_all_agree():
    responses = [
        NormalizedModelResponse(model="GPT", provider="openai", answer="B", confidence=0.99, reasoning="LIFO is stack.", latencyMs=500, status="success"),
        NormalizedModelResponse(model="Gemini", provider="google", answer="B", confidence=0.98, reasoning="Stack is LIFO.", latencyMs=450, status="success"),
        NormalizedModelResponse(model="Claude", provider="anthropic", answer="B", confidence=0.99, reasoning="Stack pushes and pops LIFO.", latencyMs=600, status="success"),
    ]
    level, entropy, counts = calculate_disagreement(responses)
    assert level == "LOW"
    assert counts["B"] == 3

@pytest.mark.asyncio
async def test_majority_voting_consensus():
    options = [
        OptionSchema(identifier="A", optionText="Queue"),
        OptionSchema(identifier="B", optionText="Stack"),
        OptionSchema(identifier="C", optionText="Array"),
    ]
    responses = [
        NormalizedModelResponse(model="GPT", provider="openai", answer="B", confidence=0.99, reasoning="LIFO is stack.", latencyMs=500, status="success"),
        NormalizedModelResponse(model="Gemini", provider="google", answer="B", confidence=0.98, reasoning="Stack is LIFO.", latencyMs=450, status="success"),
        NormalizedModelResponse(model="Claude", provider="anthropic", answer="A", confidence=0.70, reasoning="Queue is FIFO.", latencyMs=600, status="success"),
    ]
    consensus, _ = await calculate_consensus("Which is LIFO?", options, responses, strategy="MAJORITY")
    assert consensus.finalAnswer == "B"
    assert consensus.agreeingCount == 2
    assert consensus.totalCount == 3

def test_disagreement_split_vote():
    responses = [
        NormalizedModelResponse(model="GPT", provider="openai", answer="A", confidence=0.99, reasoning="A.", latencyMs=500, status="success"),
        NormalizedModelResponse(model="Gemini", provider="google", answer="A", confidence=0.98, reasoning="A.", latencyMs=450, status="success"),
        NormalizedModelResponse(model="Claude", provider="anthropic", answer="B", confidence=0.95, reasoning="B.", latencyMs=600, status="success"),
        NormalizedModelResponse(model="Llama", provider="ollama", answer="B", confidence=0.90, reasoning="B.", latencyMs=400, status="success"),
    ]
    level, entropy, counts = calculate_disagreement(responses)
    assert counts["A"] == 2
    assert counts["B"] == 2
    assert level in ("MEDIUM", "HIGH")
