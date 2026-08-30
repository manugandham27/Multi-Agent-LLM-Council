# 🏛️ Multi-Agent LLM Council

<div align="center">

### *Ask multiple AI models. Compare their reasoning. Reach a transparent consensus.*

[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2014-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Vercel](https://img.shields.io/badge/Vercel-Live_Production-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://web-psi-six-97.vercel.app)
[![NestJS](https://img.shields.io/badge/Backend-NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![FastAPI](https://img.shields.io/badge/AI_Service-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Prisma](https://img.shields.io/badge/ORM-Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

[Live Demo](https://web-psi-six-97.vercel.app) • [Features](#-key-features) • [Architecture](#-system-architecture) • [Quickstart](#-quickstart-guide) • [Consensus Methodology](#-consensus-engine)

</div>

---

> [!TIP]
> **🌐 Live Production Web Application**: Experience the deployed application live on Vercel at **[https://web-psi-six-97.vercel.app](https://web-psi-six-97.vercel.app)**!

> [!IMPORTANT]
> **Multi-Agent LLM Council** is an enterprise-grade AI ensemble platform that queries multiple leading LLM providers (OpenAI GPT, Google Gemini, Anthropic Claude, DeepSeek, Mistral, and local Ollama models) in parallel, measures vote entropy/disagreement, executes weighted consensus algorithms, and invokes an independent Judge verifier to eliminate single-model hallucinations.

---

## 📖 About The Project

**Multi-Agent LLM Council** was built to solve the fundamental reliability problem in modern Artificial Intelligence: **single-model hallucinations and domain bias**. 

By orchestrating an ensemble of competing LLM models in parallel, the platform executes a 3-round peer-critique protocol—enabling models to independently evaluate candidate answers, critique anonymized reasoning, measure vote entropy ($\text{Entropy} \ge 0.70$), and synthesize a final verified consensus verdict via an independent Judge.

### Key Capabilities:
- **Multi-LLM Parallel Execution**: Queries OpenAI (`gpt-4o`), Google (`gemini-1.5-pro`), Anthropic (`claude-3-5-sonnet`), DeepSeek (`deepseek-chat`), Mistral, and local Ollama (`llama3`).
- **Mathematical Consensus Engine**: Combines Weighted Voting ($w = R_m \times C_m$), Shannon Entropy disagreement metrics, and Majority Rule.
- **3-Round Deliberation Protocol**: Round 1 (Submissions) $\rightarrow$ Round 2 (Anonymized Peer Critique) $\rightarrow$ Round 3 (Judge Synthesis).
- **Interactive Deliberation Node Convergence Animation**: Real-time visual canvas tracking model data streams converging into the consensus engine.
- **Model Intelligence Index & Benchmark Lab**: Empirical leaderboard and dataset evaluator calculating accuracy boosts over single model baselines.

---

## 📸 How It Works — At a Glance

```
                                  [ User Submits MCQ Question ]
                                                │
                                                ▼
                        ┌───────────────────────────────────────────────┐
                        │      Adaptive Router & Orchestrator           │
                        └───────┬───────────────┬───────────────┬───────┘
                                │               │               │
                                ▼               ▼               ▼
                           ┌─────────┐     ┌─────────┐     ┌─────────┐
                           │ OpenAI  │     │ Gemini  │     │ Claude  │ ... (DeepSeek/Mistral/Ollama)
                           └────┬────┘     └────┬────┘     └────┬────┘
                                │               │               │
                                └───────────────┼───────────────┘
                                                ▼
                        ┌───────────────────────────────────────────────┐
                        │    Disagreement Entropy & Vote Counter        │
                        └───────────────────────┬───────────────────────┘
                                                │
                                                ▼
                        ┌───────────────────────────────────────────────┐
                        │   Hybrid Consensus Engine + Judge Verifier    │
                        └───────────────────────┬───────────────────────┘
                                                │
                                                ▼
                                    [ 🏆 Final Verified Verdict ]
```

---

## ✨ Key Features

| Feature | Description |
| :--- | :--- |
| **🤖 Multi-Provider Support** | Connects OpenAI (`gpt-4o`), Google (`gemini-1.5-pro`), Anthropic (`claude-3-5-sonnet`), DeepSeek (`deepseek-chat`), Mistral, and local Ollama (`llama3`). |
| **⚡ Async Parallel Execution** | Concurrent non-blocking requests (`asyncio.gather`) with per-provider timeout and graceful partial fallback. |
| **📊 4 Consensus Strategies** | Choose between **Simple Majority**, **Weighted Voting** ($w = \text{reliability} \times \text{confidence}$), **Judge Verifier**, or **Hybrid Consensus**. |
| **💬 3-Round Council Mode** | Deliberation pipeline: **Round 1** (Independent answers) $\rightarrow$ **Round 2** (Anonymized peer critique) $\rightarrow$ **Round 3** (Judge synthesis). |
| **🎛️ Adaptive Model Router** | Select execution profile: `FAST` (1-2 fast models), `BALANCED` (3 core models), or `ACCURATE` (5+ models + judge). |
| **🏆 Ensemble Benchmarker** | Upload MCQ datasets (CSV/JSON), benchmark single model precision, and measure ensemble accuracy boost. |
| **📈 Analytics Dashboard** | Real-time performance metrics, model accuracy comparisons, average latency distributions, and spend tracking. |
| **🛡️ Zero-Config Demo Mode** | Works out-of-the-box with deterministic mock responses if API keys are not provided. |

---

## 💡 Example Solved Question

### ❓ Question: *"Which data structure follows LIFO?"*
**Options**: `A. Queue` | `B. Stack` | `C. Array` | `D. Tree`

#### 🤖 Individual Model Responses:
- 🟢 **GPT-4o**: `Option B (Stack)` — Confidence: `99%` (1.1s)
- 🟢 **Gemini 1.5 Pro**: `Option B (Stack)` — Confidence: `98%` (0.9s)
- 🟢 **Claude 3.5 Sonnet**: `Option B (Stack)` — Confidence: `99%` (1.3s)
- 🟢 **Llama 3.1 8B**: `Option B (Stack)` — Confidence: `95%` (0.7s)
- 🟡 **Mistral Large 2**: `Option C (Array)` — Confidence: `71%` (1.4s)

#### 🏆 Council Verdict:
- **Final Answer**: **Option B (Stack)**
- **Consensus Rate**: **80.0%** (4 out of 5 models agreed)
- **Disagreement Level**: `LOW`
- **Judge Evaluation**: *"Option B (Stack) is objectively correct. Stacks follow Last-In, First-Out semantics via push/pop operations."*

---

## ⚡ Quickstart Guide

### 1. Clone & Install Dependencies
```bash
# Clone the repository
git clone https://github.com/<YOUR_USERNAME>/multi-agent-llm-council.git
cd multi-agent-llm-council

# Install Node monorepo packages
npm install

# Install Python AI Service dependencies
cd apps/ai-service && pip install -r requirements.txt && cd ../..
```

### 2. Prepare Database & Seed
```bash
# Run Prisma database migrations and seed sample questions
npx prisma db push
npx prisma generate
npx ts-node prisma/seed.ts
```

### 3. Start Application
```bash
# Runs all 3 microservices concurrently
npm run dev
```

Open your browser at:
- 🌐 **Web UI Dashboard**: `http://localhost:3000`
- ⚙️ **NestJS API Service**: `http://localhost:3001`
- 🧠 **FastAPI AI Service**: `http://localhost:8000`

---

## 🐳 Docker Deployment

Run the complete multi-service stack (PostgreSQL + FastAPI + NestJS + Next.js) with Docker Compose:

```bash
docker-compose up --build
```

> [!TIP]
> Environment variables can be adjusted in `.env` (refer to `.env.example`). When `DEMO_MODE=true`, the platform runs full simulation without requiring external API keys.

---

## 🧮 Consensus Engine Methodology

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CONSENSUS STRATEGIES                            │
├──────────────────┬─────────────────────────────────────────────────────┤
│ Strategy         │ Description                                         │
├──────────────────┼─────────────────────────────────────────────────────┤
│ 1. Majority      │ Simple mode counting option frequency.              │
│ 2. Weighted      │ Votes weighted by score: w = Reliability × Confidence│
│ 3. Judge         │ Designated LLM evaluates logical reasoning paths.  │
│ 4. Hybrid        │ Combines Majority + Weighted + Auto-Judge Trigger.  │
└──────────────────┴─────────────────────────────────────────────────────┘
```

### Vote Entropy & Disagreement Detection
Disagreement is calculated using normalized Shannon Entropy over vote distribution:

$$H = -\sum_{a} p(a) \log_2 p(a)$$

$$E_{\text{norm}} = \frac{H}{\log_2(N)}$$

- 🟢 **LOW Disagreement** ($E_{\text{norm}} < 0.35$): Strong model consensus.
- 🟡 **MEDIUM Disagreement** ($0.35 \le E_{\text{norm}} < 0.70$): Moderate split.
- 🔴 **HIGH Disagreement** ($E_{\text{norm}} \ge 0.70$): High conflict; automatically invokes Judge Verifier.

---

## 🛠️ Adding a New LLM Provider (in 2 Minutes)

The provider layer is completely decoupled from the core consensus engine.

### Step 1: Create Adapter in `apps/ai-service/app/providers/`
Create `custom_provider.py`:

```python
from app.providers.base import LLMProvider
from app.models.schemas import NormalizedModelResponse, OptionSchema

class CustomProvider(LLMProvider):
    def get_name(self) -> str:
        return "customprovider"

    def get_available_models(self) -> List[Dict[str, Any]]:
        return [{"modelId": "custom-v1", "displayName": "Custom LLM V1"}]

    async def generate(self, model_id, question_text, options, category=None, timeout_seconds=15.0, demo_mode=False):
        # Query your custom API endpoint and return NormalizedModelResponse
        pass
```

### Step 2: Register in `apps/ai-service/app/providers/registry.py`
```python
self._providers["customprovider"] = CustomProvider()
```

---

## 🧪 Testing

### Python AI Service Tests (Pytest)
```bash
npm run test --workspace=apps/ai-service
# Output: 3 passed in 0.11s
```

### NestJS Backend API Build Verification
```bash
npm run build --workspace=apps/api
```

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for details.
