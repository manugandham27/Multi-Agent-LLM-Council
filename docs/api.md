# LLM Council — API Documentation

## Authentication Endpoints

### `POST /auth/register`
Registers a new user.
```json
{
  "email": "user@llmcouncil.com",
  "password": "password123",
  "name": "Demo User"
}
```

### `POST /auth/login`
Authenticates a user and returns a JWT token.
```json
{
  "email": "admin@llmcouncil.com",
  "password": "password123"
}
```

---

## Question & Solving Endpoints

### `POST /questions/solve`
Submits a multiple-choice question for multi-LLM consensus resolution.

**Request Body**:
```json
{
  "questionText": "Which data structure follows LIFO?",
  "options": [
    { "identifier": "A", "optionText": "Queue" },
    { "identifier": "B", "optionText": "Stack" },
    { "identifier": "C", "optionText": "Array" },
    { "identifier": "D", "optionText": "Tree" }
  ],
  "category": "Computer Science",
  "routingMode": "BALANCED",
  "consensusStrategy": "HYBRID",
  "selectedModels": [
    { "provider": "openai", "modelId": "gpt-4o", "displayName": "GPT-4o" },
    { "provider": "google", "modelId": "gemini-1.5-pro", "displayName": "Gemini 1.5 Pro" },
    { "provider": "anthropic", "modelId": "claude-3-5-sonnet", "displayName": "Claude 3.5 Sonnet" }
  ],
  "isCouncilMode": false
}
```

### `GET /questions`
Lists past solved questions with pagination (`limit`, `offset`) and filter params (`category`, `search`).

### `GET /questions/:id`
Retrieves full question details, individual model responses, consensus calculation, and judge evaluation.

---

## Model & Analytics Endpoints

### `GET /models`
Returns list of registered models, historical accuracy, average latency, and pricing.

### `POST /models/:id/test`
Performs connection health test for a specific model provider.

### `GET /analytics/overview`
Returns platform KPIs (Total Questions, Consensus Rate, Avg Accuracy, Spend, Failure Rate).

### `GET /analytics/models`
Returns comparative model metrics.

---

## Benchmarks & Settings Endpoints

### `GET /benchmarks`
Lists benchmark datasets.

### `POST /benchmarks/:id/run`
Executes benchmark suite on selected models and computes ensemble accuracy boost.

### `GET /settings` & `PUT /settings`
Reads and updates platform configuration.
