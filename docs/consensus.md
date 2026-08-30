# LLM Council — Consensus Methodology

## Consensus Strategies

### 1. Simple Majority Voting
Counts the frequency of each option identifier selected across valid model responses. The option with the highest vote count wins.

$$\text{Winner} = \arg\max_{a \in \text{Options}} \sum_{m} \mathbb{I}(\text{answer}_m = a)$$

### 2. Weighted Voting
Weights each model's vote by its historical reliability score ($R_m$) and reported confidence ($C_m$):

$$w_m = R_m \times C_m$$

$$\text{Winner} = \arg\max_{a \in \text{Options}} \sum_{m: \text{answer}_m = a} w_m$$

### 3. Judge / Verifier
A designated high-reasoning model (e.g. GPT-4o) receives the question, options, candidate answers, and reasoning from all models. The Judge independently evaluates the logical correctness of each reasoning path to select the winning option, regardless of majority vote count.

### 4. Hybrid Consensus (Default)
Combines Majority, Weighted Voting, and Judge Verification. If model disagreement is detected as `HIGH`, Hybrid automatically invokes Judge Verification to prevent majority fallacy.

---

## Disagreement Metric
Calculates normalized Shannon Entropy over vote distribution:

$$H = -\sum_{a} p(a) \log_2 p(a)$$

Normalized Entropy:

$$E_{\text{norm}} = \frac{H}{\log_2(N)}$$

- **LOW Disagreement**: $E_{\text{norm}} < 0.35$
- **MEDIUM Disagreement**: $0.35 \le E_{\text{norm}} < 0.70$
- **HIGH Disagreement**: $E_{\text{norm}} \ge 0.70$ (Triggers Judge & Lowers Consensus Confidence)
