import asyncio
import time
from typing import List, Dict
from app.models.schemas import (
    BenchmarkItem, ModelSelection, BenchmarkRunResponse, ModelBenchmarkSummary,
    SolveRequest
)
from app.providers.registry import registry
from app.engine.consensus import calculate_consensus

async def run_benchmark_suite(
    benchmark_id: str,
    questions: List[BenchmarkItem],
    selected_models: List[ModelSelection],
    consensus_strategy: str = "HYBRID",
    demo_mode: bool = False
) -> BenchmarkRunResponse:
    """
    Runs benchmark dataset across selected models in parallel and computes ensemble metrics.
    """
    start_time = time.time()
    
    # Track stats per model
    model_stats: Dict[str, Dict[str, Any]] = {}
    for m in selected_models:
        key = f"{m.provider}:{m.modelId}"
        model_stats[key] = {
            "modelId": m.modelId,
            "provider": m.provider,
            "displayName": m.displayName,
            "correctCount": 0,
            "totalLatencyMs": 0,
            "totalCost": 0.0,
            "failureCount": 0,
        }

    ensemble_correct = 0
    total_cost = 0.0

    for item in questions:
        # Run models in parallel for this question
        tasks = []
        for m in selected_models:
            provider = registry.get_provider(m.provider)
            if provider:
                tasks.append(
                    provider.generate(
                        model_id=m.modelId,
                        question_text=item.questionText,
                        options=item.options,
                        category=item.category,
                        timeout_seconds=10.0,
                        demo_mode=demo_mode
                    )
                )

        responses = await asyncio.gather(*tasks, return_exceptions=True)
        valid_responses = []

        for idx, resp in enumerate(responses):
            m = selected_models[idx]
            key = f"{m.provider}:{m.modelId}"

            if isinstance(resp, Exception) or not hasattr(resp, "answer"):
                model_stats[key]["failureCount"] += 1
            else:
                valid_responses.append(resp)
                model_stats[key]["totalLatencyMs"] += resp.latencyMs
                model_stats[key]["totalCost"] += resp.estimatedCost
                total_cost += resp.estimatedCost

                if resp.answer.strip().upper() == item.correctAnswer.strip().upper():
                    model_stats[key]["correctCount"] += 1

        # Calculate Ensemble Consensus for this benchmark question
        consensus, _ = await calculate_consensus(
            question_text=item.questionText,
            options=item.options,
            responses=valid_responses,
            strategy=consensus_strategy,
            demo_mode=demo_mode
        )

        if consensus.finalAnswer.strip().upper() == item.correctAnswer.strip().upper():
            ensemble_correct += 1

    total_q = len(questions) if questions else 1
    summaries: List[ModelBenchmarkSummary] = []
    single_model_accuracies = []

    for key, stats in model_stats.items():
        acc = round((stats["correctCount"] / total_q), 3)
        single_model_accuracies.append(acc)
        summaries.append(
            ModelBenchmarkSummary(
                modelId=stats["modelId"],
                provider=stats["provider"],
                accuracy=acc,
                avgLatencyMs=round(stats["totalLatencyMs"] / total_q, 1),
                totalCost=round(stats["totalCost"], 6),
                failureRate=round(stats["failureCount"] / total_q, 3)
            )
        )

    ensemble_acc = round((ensemble_correct / total_q), 3)
    avg_single_acc = (sum(single_model_accuracies) / len(single_model_accuracies)) if single_model_accuracies else 0.0
    accuracy_boost = round(max(0.0, ensemble_acc - avg_single_acc), 3)

    total_time_ms = int((time.time() - start_time) * 1000)

    return BenchmarkRunResponse(
        benchmarkId=benchmark_id,
        totalQuestions=len(questions),
        modelSummaries=summaries,
        ensembleAccuracy=ensemble_acc,
        ensembleAccuracyBoost=accuracy_boost,
        totalRunTimeMs=total_time_ms,
        totalCost=round(total_cost, 6)
    )
