# Testing Checklist

## Core Flow
- Open `/` and complete demographic selection.
- Continue through camera permission step.
- Complete Pool 1 and Pool 2 question flows.
- Reach analyzing and result screens without navigation dead ends.

## AI / Server
- With backend + Ollama running, confirm result generation completes through `/api/ai-jobs`.
- With backend running but Ollama failing, confirm result screen still appears with fallback copy.
- With backend unavailable, confirm the app fails gracefully where expected and does not corrupt state.

## Privacy / Camera
- Verify camera permission messaging matches real behavior.
- Verify camera access denial path still lets the user continue if that path is supported.
- Verify no feature change introduces image upload or storage behavior.

## Firebase
- Verify app still loads when Firebase env vars are missing.
- Verify score save failures do not break the result screen.
- Verify only score-like data is stored; avoid adding personal profile fields.

## Risk Regression Checks
- Review `src/services/aiService.js` carefully before AI changes.
- Review `server/index.js` when touching queueing, timeout, or fallback behavior.
- Review `LOCAL_AI_SETUP.md` and `server/.env.example` when changing Ollama/server expectations.
