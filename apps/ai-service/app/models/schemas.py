from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class OptionSchema(BaseModel):
    identifier: str = Field(..., description="Option identifier e.g. 'A', 'B', 'C', 'D'")
    optionText: str = Field(..., description="The option text e.g. 'Stack'")

class ModelSelection(BaseModel):
    provider: str
    modelId: str
    displayName: str

class SolveRequest(BaseModel):
    questionText: str
    options: List[OptionSchema]
    category: Optional[str] = "General Knowledge"
    routingMode: Optional[str] = "BALANCED" # "FAST" | "BALANCED" | "ACCURATE"
    consensusStrategy: Optional[str] = "HYBRID" # "MAJORITY" | "WEIGHTED" | "JUDGE" | "HYBRID"
    selectedModels: Optional[List[ModelSelection]] = None
    isCouncilMode: Optional[bool] = False
    demoMode: Optional[bool] = False

class NormalizedModelResponse(BaseModel):
    model: str
    provider: str
    answer: str
    confidence: float
    reasoning: str
    latencyMs: int
    inputTokens: int = 0
    outputTokens: int = 0
    estimatedCost: float = 0.0
    status: str = "success" # "success" | "timeout" | "error" | "not_configured" | "simulated"
    errorMessage: Optional[str] = None

class ConsensusOutput(BaseModel):
    finalAnswer: str
    consensusPercentage: float
    agreeingCount: int
    totalCount: int
    disagreementLevel: str # "LOW" | "MEDIUM" | "HIGH"
    consensusConfidence: float
    summaryReasoning: str
    strategyUsed: str
    voteBreakdown: Dict[str, int]

class JudgeOutput(BaseModel):
    judgeModel: str
    selectedAnswer: str
    evaluationReasoning: str
    confidence: float

class CouncilRound(BaseModel):
    roundNumber: int
    title: str
    details: Dict[str, Any]

class SolveResponse(BaseModel):
    questionText: str
    category: str
    routingMode: str
    consensusStrategy: str
    modelResponses: List[NormalizedModelResponse]
    consensus: ConsensusOutput
    judge: Optional[JudgeOutput] = None
    councilRounds: Optional[List[CouncilRound]] = None
    executionTimeMs: int
    demoModeActive: bool = False

class BenchmarkItem(BaseModel):
    questionText: str
    options: List[OptionSchema]
    correctAnswer: str
    category: Optional[str] = "General Knowledge"

class BenchmarkRunRequest(BaseModel):
    benchmarkId: str
    questions: List[BenchmarkItem]
    selectedModels: List[ModelSelection]
    consensusStrategy: Optional[str] = "HYBRID"

class ModelBenchmarkSummary(BaseModel):
    modelId: str
    provider: str
    accuracy: float
    avgLatencyMs: float
    totalCost: float
    failureRate: float

class BenchmarkRunResponse(BaseModel):
    benchmarkId: str
    totalQuestions: int
    modelSummaries: List[ModelBenchmarkSummary]
    ensembleAccuracy: float
    ensembleAccuracyBoost: float
    totalRunTimeMs: int
    totalCost: float
