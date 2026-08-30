import time
import asyncio
import os
from typing import List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from app.models.schemas import (
    SolveRequest, SolveResponse, BenchmarkRunRequest, BenchmarkRunResponse,
    NormalizedModelResponse
)
from app.providers.registry import registry
from app.engine.router import get_routed_models
from app.engine.consensus import calculate_consensus
from app.engine.council import build_council_rounds
from app.engine.benchmark_runner import run_benchmark_suite

app = FastAPI(
    title="LLM Council AI Orchestration Service",
    description="Multi-LLM Consensus Engine, Judge Verifier, Benchmark Suite, and Adaptive Router",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    provider_status = await registry.health_check_all()
    demo_mode = os.getenv("DEMO_MODE", "true").lower() == "true"
    return {
        "status": "healthy",
        "service": "ai-orchestration-service",
        "demoModeActive": demo_mode,
        "providers": provider_status
    }

@app.get("/api/models")
def list_models():
    return registry.list_all_models()

@app.post("/api/orchestrate/solve", response_model=SolveResponse)
async def solve_question(req: SolveRequest):
    start_time = time.time()
    demo_mode = req.demoMode or (os.getenv("DEMO_MODE", "true").lower() == "true")

    # 1. Determine models to query (User selection or Adaptive Router)
    models_to_query = req.selectedModels
    if not models_to_query:
        models_to_query = get_routed_models(req.routingMode or "BALANCED")

    # 2. Execute parallel model queries with timeout
    async def fetch_model_response(m):
        provider = registry.get_provider(m.provider)
        display_name = m.displayName or f"{m.provider} ({m.modelId})"
        if not provider:
            return NormalizedModelResponse(
                model=display_name, provider=m.provider, answer="N/A", confidence=0.0,
                reasoning=f"Provider '{m.provider}' is not registered.", latencyMs=0,
                status="not_configured", errorMessage="Unregistered provider"
            )
        try:
            return await provider.generate(
                model_id=m.modelId,
                question_text=req.questionText,
                options=req.options,
                category=req.category,
                timeout_seconds=15.0,
                demo_mode=demo_mode
            )
        except asyncio.TimeoutError:
            return NormalizedModelResponse(
                model=display_name, provider=m.provider, answer="N/A", confidence=0.0,
                reasoning="Model execution timed out after 15 seconds.", latencyMs=15000,
                status="timeout", errorMessage="Request timeout"
            )
        except Exception as e:
            return NormalizedModelResponse(
                model=display_name, provider=m.provider, answer="N/A", confidence=0.0,
                reasoning=f"Provider error: {str(e)}", latencyMs=0,
                status="error", errorMessage=str(e)
            )

    tasks = [fetch_model_response(m) for m in models_to_query]
    model_responses: List[NormalizedModelResponse] = await asyncio.gather(*tasks)

    # 3. Calculate Consensus & Judge Evaluation
    strategy = req.consensusStrategy or "HYBRID"
    consensus, judge_result = await calculate_consensus(
        question_text=req.questionText,
        options=req.options,
        responses=model_responses,
        strategy=strategy,
        demo_mode=demo_mode
    )

    # 4. Optional Council Mode multi-round deliberation
    council_rounds = None
    if req.isCouncilMode and judge_result:
        council_rounds = build_council_rounds(
            question_text=req.questionText,
            options=req.options,
            responses=model_responses,
            judge_result=judge_result
        )

    execution_time_ms = int((time.time() - start_time) * 1000)

    return SolveResponse(
        questionText=req.questionText,
        category=req.category or "General Knowledge",
        routingMode=req.routingMode or "BALANCED",
        consensusStrategy=strategy,
        modelResponses=model_responses,
        consensus=consensus,
        judge=judge_result,
        councilRounds=council_rounds,
        executionTimeMs=execution_time_ms,
        demoModeActive=demo_mode
    )

@app.post("/api/benchmark/run", response_model=BenchmarkRunResponse)
async def run_benchmark(req: BenchmarkRunRequest):
    demo_mode = os.getenv("DEMO_MODE", "true").lower() == "true"
    return await run_benchmark_suite(
        benchmark_id=req.benchmarkId,
        questions=req.questions,
        selected_models=req.selectedModels,
        consensus_strategy=req.consensusStrategy or "HYBRID",
        demo_mode=demo_mode
    )
