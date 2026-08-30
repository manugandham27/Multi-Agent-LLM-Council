# LLM Council — System Architecture Documentation

## Overview
**LLM Council** is a production-grade multi-LLM consensus platform designed to query multiple AI models concurrently, calculate consensus using configurable algorithms, detect model disagreement, and provide transparent verified answers.

```
                        ┌────────────────────────────────────────┐
                        │        Next.js Web Frontend            │
                        │    (App Router, React, Tailwind CSS)   │
                        └──────────────────┬─────────────────────┘
                                           │ HTTP REST / SSE
                                           ▼
                        ┌────────────────────────────────────────┐
                        │        NestJS REST Backend API         │
                        │   (Auth Guards, Questions CRUD, SSE)   │
                        └──────────┬──────────────────┬──────────┘
                                   │                  │
                         Prisma    ▼                  ▼ HTTP REST
                  ┌──────────────────┐      ┌────────────────────┐
                  │ PostgreSQL DB    │      │ Python FastAPI     │
                  │ (Users, History, │      │ AI Service         │
                  │  Models, Bench)  │      │ (Providers, Engine,│
                  └──────────────────┘      │  Judge, Router)    │
                                            └─────────┬──────────┘
                                                      │ Parallel Async Calls
                                   ┌──────────────────┼──────────────────┐
                                   ▼                  ▼                  ▼
                               [OpenAI]           [Gemini]           [Claude] / [DeepSeek] / [Ollama]
```

## Architectural Components

### 1. Next.js Web Frontend (`apps/web`)
- **Framework**: Next.js 14 (App Router) + React 18 + TypeScript
- **Styling**: Tailwind CSS + Lucide Icons + Recharts
- **Pages**:
  - `/`: Landing page highlighting value proposition & live example.
  - `/solver`: MCQ Question Solver with adaptive routing, provider checklists, live response cards, and consensus verdict.
  - `/models`: Central model registry & latency/cost comparison table.
  - `/dashboard`: Analytics KPIs and ensemble accuracy graphs.
  - `/history` & `/history/[id]`: Solved question history and audit trail.
  - `/benchmarks`: Benchmark dataset creation, run execution, and comparative leaderboards.
  - `/settings`: Platform settings & demo mode toggles.

### 2. NestJS Backend API (`apps/api`)
- **Framework**: NestJS + Express + TypeScript
- **Modules**:
  - `AuthModule`: JWT authentication & bcrypt hashing.
  - `QuestionsModule`: Orchestrates questions with AI service, persists results via Prisma, exposes SSE streaming endpoint (`/solve/stream`).
  - `ModelsModule`: Model configuration management and health checks.
  - `AnalyticsModule`: Computes system KPIs and category performance.
  - `BenchmarksModule`: Handles benchmark uploads and execution runs.
  - `SettingsModule`: System settings CRUD.

### 3. Python FastAPI AI Service (`apps/ai-service`)
- **Framework**: Python 3.11 + FastAPI + Pydantic v2 + Asyncio
- **Provider Abstraction**:
  - Base class `LLMProvider` ensuring standardized prompt structure and JSON parsing.
  - Providers: OpenAI, Google Gemini, Anthropic Claude, DeepSeek, Mistral, Ollama/Local.
  - Simulated fallback: When API keys are missing or `DEMO_MODE=true`, returns deterministic mock responses with `status: "simulated"`.
- **Consensus Engine**:
  - Majority Voting
  - Weighted Voting ($w = \text{reliability} \times \text{confidence}$)
  - Judge Verifier Evaluation
  - Hybrid Consensus Strategy
  - 3-Round Council Mode Deliberation

### 4. Database Layer (`prisma/`)
- PostgreSQL database managed by Prisma ORM (`schema.prisma`).
- Models: `User`, `Question`, `QuestionOption`, `ModelConfig`, `ModelResponse`, `ConsensusResult`, `JudgeResult`, `Benchmark`, `BenchmarkQuestion`, `BenchmarkResult`, `UsageRecord`, `Setting`.
