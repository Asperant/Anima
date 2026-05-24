# Product Context

## What Anima Does
Anima is a guided self-awareness experience. It combines:
- user answers,
- response timing and answer-change behavior,
- optional face signal reading on-device,
- a final personalized non-clinical result.

## Current User Flow
1. User enters demographic info on home.
2. User sees privacy / consent related flow and camera permission step.
3. Pool 1 questions are selected locally.
4. Pool 2 questions are selected adaptively from the question bank.
5. Results are computed locally.
6. Final result text attempts local AI enrichment through the backend.
7. If AI is unavailable, local fallback copy is shown.

## MVP Boundaries
- This is not a clinical diagnosis tool.
- The app should still complete core flow without AI-generated copy.
- The key product value is a smooth end-to-end test experience, not deep AI orchestration.

## Product Risks
- Privacy trust depends on matching claims with actual camera behavior.
- Result quality depends on stable local fallback when Ollama or the server is unavailable.
- Firebase usage should remain minimal and should not expand into unnecessary personal data collection.
- AI service naming and behavior should stay consistent with the local backend architecture.
