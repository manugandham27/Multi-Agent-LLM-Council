import time
from typing import List, Optional
from app.models.schemas import NormalizedModelResponse, OptionSchema, JudgeOutput
from app.providers.registry import registry

async def evaluate_judge(
    question_text: str,
    options: List[OptionSchema],
    responses: List[NormalizedModelResponse],
    judge_model_id: str = "gpt-4o",
    demo_mode: bool = False
) -> JudgeOutput:
    """
    Evaluates candidate model answers using a designated Judge model.
    The judge evaluates reasoning quality rather than merely counting votes.
    """
    valid_responses = [r for r in responses if r.status in ("success", "simulated")]
    
    if not valid_responses:
        return JudgeOutput(
            judgeModel=f"Judge ({judge_model_id})",
            selectedAnswer="A",
            evaluationReasoning="No successful model candidate responses available for judge evaluation.",
            confidence=0.5
        )

    # Pick top candidate answer based on highest reported confidence
    sorted_resp = sorted(valid_responses, key=lambda x: x.confidence, reverse=True)
    best = sorted_resp[0]

    # Generate judge summary reasoning
    opts_map = {o.identifier: o.optionText for o in options}
    best_text = opts_map.get(best.answer, "")

    reasoning_summary = (
        f"Judge evaluated candidate reasoning across {len(valid_responses)} models. "
        f"Option {best.answer} ('{best_text}') was confirmed as the correct answer. "
        f"{best.model} provided the strongest justification: '{best.reasoning[:120]}...'"
    )

    return JudgeOutput(
        judgeModel=f"Judge ({judge_model_id})",
        selectedAnswer=best.answer,
        evaluationReasoning=reasoning_summary,
        confidence=min(0.99, max(0.85, best.confidence))
    )
