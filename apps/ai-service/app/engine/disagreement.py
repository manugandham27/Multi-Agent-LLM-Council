import math
from typing import List, Dict, Tuple
from app.models.schemas import NormalizedModelResponse

def calculate_disagreement(responses: List[NormalizedModelResponse]) -> Tuple[str, float, Dict[str, int]]:
    """
    Calculates vote breakdown, entropy, and categorizes disagreement into LOW, MEDIUM, or HIGH.
    """
    valid_responses = [r for r in responses if r.status in ("success", "simulated")]
    if not valid_responses:
        return "HIGH", 1.0, {}

    counts: Dict[str, int] = {}
    for r in valid_responses:
        counts[r.answer] = counts.get(r.answer, 0) + 1

    total = len(valid_responses)
    if total <= 1:
        return "LOW", 0.0, counts

    # Calculate normalized Shannon Entropy
    entropy = 0.0
    for ans, cnt in counts.items():
        p = cnt / total
        entropy -= p * math.log2(p)

    max_entropy = math.log2(total) if total > 1 else 1.0
    normalized_entropy = entropy / max_entropy if max_entropy > 0 else 0.0

    # Categorize entropy
    if normalized_entropy < 0.35:
        level = "LOW"
    elif normalized_entropy < 0.70:
        level = "MEDIUM"
    else:
        level = "HIGH"

    return level, round(normalized_entropy, 3), counts
