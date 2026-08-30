import time
import random
import json
import hashlib
from typing import List, Optional
from app.models.schemas import NormalizedModelResponse, OptionSchema

def generate_simulated_response(
    provider: str,
    model_id: str,
    display_name: str,
    question_text: str,
    options: List[OptionSchema],
    cost_per_1k_in: float = 0.0015,
    cost_per_1k_out: float = 0.002
) -> NormalizedModelResponse:
    """
    Generates a realistic, deterministic simulated LLM response based on hash of question + model.
    Used during demo mode or when API keys are unconfigured.
    """
    start_time = time.time()
    
    # Deterministic hash seed
    hash_seed = hashlib.md5(f"{question_text}_{model_id}".encode('utf-8')).hexdigest()
    int_seed = int(hash_seed[:8], 16)
    
    # Select answer deterministically with high probability for the first/best option matching keywords
    # If options exist, default to matching keywords or option B/A
    identifiers = [o.identifier for o in options]
    
    # Find matching option by keyword heuristics
    selected_idx = 0
    q_lower = question_text.lower()
    for idx, opt in enumerate(options):
        t_lower = opt.optionText.lower()
        if "lifo" in q_lower and "stack" in t_lower:
            selected_idx = idx
            break
        elif "binary search" in q_lower and "log" in t_lower:
            selected_idx = idx
            break
        elif "fifo" in q_lower and "queue" in t_lower:
            selected_idx = idx
            break

    # Introduce realistic 5-10% model variance based on model_id hash
    if (int_seed % 10 == 0) and len(options) > 1:
        selected_idx = (selected_idx + 1) % len(options)

    selected_answer = identifiers[selected_idx] if identifiers else "A"
    matching_option_text = options[selected_idx].optionText if options and selected_idx < len(options) else ""

    # Generate plausible confidence & latency
    confidence = round(0.85 + ((int_seed % 14) / 100.0), 2) # 0.85 to 0.99
    simulated_latency_ms = 400 + (int_seed % 800) # 400ms to 1200ms
    
    reasoning = (
        f"Based on rigorous analysis of '{question_text[:60]}...', option {selected_answer} ({matching_option_text}) "
        f"is the correct choice according to core computer science principles and mathematical definitions."
    )

    input_tokens = len(question_text.split()) + 30
    output_tokens = len(reasoning.split()) + 15
    estimated_cost = round(((input_tokens / 1000.0) * cost_per_1k_in) + ((output_tokens / 1000.0) * cost_per_1k_out), 6)

    # Small artificial sleep to simulate network latency in demo mode
    time.sleep(min(simulated_latency_ms / 1000.0, 0.2))

    total_latency_ms = int((time.time() - start_time) * 1000) + simulated_latency_ms

    return NormalizedModelResponse(
        model=display_name,
        provider=provider,
        answer=selected_answer,
        confidence=confidence,
        reasoning=reasoning,
        latencyMs=total_latency_ms,
        inputTokens=input_tokens,
        outputTokens=output_tokens,
        estimatedCost=estimated_cost,
        status="simulated",
        errorMessage=None
    )
