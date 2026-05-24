# Architecture

## High-Level Structure
- `src/`: React single-page app
- `server/`: Express API for local AI and static file serving
- `public/models/`: local `face-api.js` model assets

## Frontend Responsibilities
- Routing and multi-step test flow in `src/pages`
- Shared state in `src/context/TestContext.jsx`
- Face tracking state in `src/context/FaceTrackingContext.jsx`
- Question selection and result shaping in `src/utils`
- AI job polling from `src/services/aiService.js`
- Firebase score persistence in `src/services/firebaseService.js`

## Backend Responsibilities
- `server/index.js` exposes local AI endpoints
- Requests are queued and rate-limited
- Ollama is called from the backend
- Production-style mode serves the built frontend from `dist/`

## Data / Result Flow
1. Frontend collects answers and signal metadata.
2. Local utilities select Pool 1 and Pool 2 questions.
3. Local utilities compute result structure and evidence package.
4. Frontend requests result-copy enrichment from `/api/ai-jobs`.
5. Backend calls Ollama and returns JSON result content.
6. Frontend validates AI output and composes final result.
7. If AI fails, frontend uses local fallback result copy.

## Known Risks
- Camera-related code and privacy messaging must stay aligned.
- Firebase writes should remain minimal and anonymous in practice.
- Ollama/server downtime must not break the main flow because fallback is part of the product design.
