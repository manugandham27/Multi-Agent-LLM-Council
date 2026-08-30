import pytest
from app.models.schemas import NormalizedModelResponse, OptionSchema, JudgeOutput
from app.engine.council import build_council_rounds

def test_build_council_rounds():
    options = [
        OptionSchema(identifier="A", optionText="Option A"),
        OptionSchema(identifier="B", optionText="Option B"),
    ]
    responses = [
        NormalizedModelResponse(model="GPT-4o", provider="openai", answer="B", confidence=0.98, reasoning="Valid reason.", latencyMs=300, status="success"),
        NormalizedModelResponse(model="Claude", provider="anthropic", answer="B", confidence=0.95, reasoning="Valid reason.", latencyMs=350, status="success"),
    ]
    judge = JudgeOutput(
        judgeModel="Judge (gpt-4o)",
        selectedAnswer="B",
        evaluationReasoning="Judge verdict.",
        confidence=0.98
    )

    rounds = build_council_rounds("Sample Question?", options, responses, judge)
    assert len(rounds) == 3
    assert rounds[0].roundNumber == 1
    assert rounds[0].title == "Independent Submissions"
    assert rounds[1].roundNumber == 2
    assert rounds[1].title == "Anonymized Peer Critique"
    assert rounds[2].roundNumber == 3
    assert rounds[2].title == "Judge Synthesis & Final Ruling"
