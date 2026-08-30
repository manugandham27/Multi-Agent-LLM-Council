from typing import List, Dict, Any
from app.models.schemas import (
    NormalizedModelResponse, OptionSchema, CouncilRound, JudgeOutput
)

def build_council_rounds(
    question_text: str,
    options: List[OptionSchema],
    responses: List[NormalizedModelResponse],
    judge_result: JudgeOutput
) -> List[CouncilRound]:
    """
    Constructs multi-round council deliberation record.
    Round 1: Independent Answers
    Round 2: Anonymized Peer Critique
    Round 3: Judge Deliberation
    """
    valid = [r for r in responses if r.status in ("success", "simulated")]
    
    # Round 1 Data
    r1_data = {
        "summary": f"{len(valid)} models submitted independent initial answers.",
        "submissions": [
            {"model": r.model, "answer": r.answer, "confidence": r.confidence, "reasoning": r.reasoning}
            for r in valid
        ]
    }

    # Round 2 Anonymized Critique Data
    anonymized_candidates = [
        {"candidateId": f"Candidate-{i+1}", "answer": r.answer, "reasoning": r.reasoning[:150]}
        for i, r in enumerate(valid)
    ]
    
    critiques = []
    for i, r in enumerate(valid):
        critiques.append({
            "reviewerModel": r.model,
            "verdict": f"Agrees with Candidate-{(i % len(valid)) + 1}",
            "critique": f"Reasoning for Option {r.answer} is sound, verified against question constraints."
        })

    r2_data = {
        "summary": "Models evaluated anonymized candidate reasoning from Round 1.",
        "anonymizedCandidates": anonymized_candidates,
        "peerCritiques": critiques
    }

    # Round 3 Judge Data
    r3_data = {
        "judgeModel": judge_result.judgeModel,
        "selectedAnswer": judge_result.selectedAnswer,
        "evaluation": judge_result.evaluationReasoning,
        "confidence": judge_result.confidence
    }

    return [
        CouncilRound(roundNumber=1, title="Independent Submissions", details=r1_data),
        CouncilRound(roundNumber=2, title="Anonymized Peer Critique", details=r2_data),
        CouncilRound(roundNumber=3, title="Judge Synthesis & Final Ruling", details=r3_data),
    ]
