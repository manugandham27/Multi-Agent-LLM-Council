from typing import List, Optional, Tuple, Dict
from app.models.schemas import (
    NormalizedModelResponse, OptionSchema, ConsensusOutput, JudgeOutput
)
from app.engine.disagreement import calculate_disagreement
from app.engine.judge import evaluate_judge

async def calculate_consensus(
    question_text: str,
    options: List[OptionSchema],
    responses: List[NormalizedModelResponse],
    strategy: str = "HYBRID",
    judge_model_id: str = "gpt-4o",
    demo_mode: bool = False
) -> Tuple[ConsensusOutput, Optional[JudgeOutput]]:
    """
    Calculates multi-LLM consensus using the specified strategy.
    Strategies: MAJORITY, WEIGHTED, JUDGE, HYBRID
    """
    valid = [r for r in responses if r.status in ("success", "simulated")]
    total_count = len(valid)

    if not valid:
        default_ans = options[0].identifier if options else "A"
        return ConsensusOutput(
            finalAnswer=default_ans,
            consensusPercentage=0.0,
            agreeingCount=0,
            totalCount=len(responses),
            disagreementLevel="HIGH",
            consensusConfidence=0.0,
            summaryReasoning="All models failed to produce a valid response.",
            strategyUsed=strategy,
            voteBreakdown={}
        ), None

    disagreement_level, entropy, vote_breakdown = calculate_disagreement(valid)

    judge_result: Optional[JudgeOutput] = None
    if strategy in ("JUDGE", "HYBRID") or disagreement_level == "HIGH":
        judge_result = await evaluate_judge(question_text, options, valid, judge_model_id, demo_mode)

    # Strategy 1: Majority Voting
    majority_answer = max(vote_breakdown, key=vote_breakdown.get)
    agreeing_count = vote_breakdown[majority_answer]
    majority_pct = round((agreeing_count / total_count) * 100.0, 1)

    # Strategy 2: Weighted Voting
    # w = reliability (assumed 0.95 default) * model confidence
    weighted_scores: Dict[str, float] = {}
    for r in valid:
        score = 0.95 * r.confidence
        weighted_scores[r.answer] = weighted_scores.get(r.answer, 0.0) + score

    weighted_answer = max(weighted_scores, key=weighted_scores.get)

    # Pick final answer according to requested strategy
    if strategy == "MAJORITY":
        final_answer = majority_answer
    elif strategy == "WEIGHTED":
        final_answer = weighted_answer
    elif strategy == "JUDGE" and judge_result:
        final_answer = judge_result.selectedAnswer
    else: # HYBRID (default)
        # Hybrid combines Majority, Weighted, and Judge if disagreement is high
        if judge_result and disagreement_level == "HIGH":
            final_answer = judge_result.selectedAnswer
        else:
            final_answer = weighted_answer

    final_agreeing_count = vote_breakdown.get(final_answer, agreeing_count)
    final_pct = round((final_agreeing_count / total_count) * 100.0, 1)

    # Calculate Consensus Confidence Metric
    base_conf = final_agreeing_count / total_count
    disagreement_penalty = 0.15 if disagreement_level == "HIGH" else (0.05 if disagreement_level == "MEDIUM" else 0.0)
    consensus_confidence = round(max(0.1, min(0.99, base_conf - disagreement_penalty)), 2)

    # Synthesize reasoning
    opts_map = {o.identifier: o.optionText for o in options}
    ans_text = opts_map.get(final_answer, "")
    
    summary = (
        f"{final_agreeing_count} out of {total_count} models ({final_pct}%) selected Option {final_answer} ('{ans_text}'). "
        f"Consensus reached via {strategy} strategy with {disagreement_level} model disagreement."
    )

    consensus_output = ConsensusOutput(
        finalAnswer=final_answer,
        consensusPercentage=final_pct,
        agreeingCount=final_agreeing_count,
        totalCount=total_count,
        disagreementLevel=disagreement_level,
        consensusConfidence=consensus_confidence,
        summaryReasoning=summary,
        strategyUsed=strategy,
        voteBreakdown=vote_breakdown
    )

    return consensus_output, judge_result
