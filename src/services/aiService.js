import { selectPool1Questions, selectPool2QuestionsFromBank } from '../utils/questionBankService'
import { buildResultBase, buildEvidencePackage } from '../utils/resultEngine'
import {
  createResultCopyPrompt,
  validateHybridAiField,
  createFallbackResultCopy,
  composeFinalResult,
} from '../utils/resultCopy'

function parseThrownJsonError(error) {
  if (!(error instanceof Error) || typeof error.message !== 'string') {
    return null
  }

  try {
    return JSON.parse(error.message)
  } catch {
    return null
  }
}

function getAnimaSessionId() {
  const key = 'anima_session_id'
  let existing = sessionStorage.getItem(key)
  if (existing) return existing

  const next = crypto?.randomUUID
    ? crypto.randomUUID()
    : `anima_${Date.now()}_${Math.random().toString(36).slice(2)}`

  sessionStorage.setItem(key, next)
  return next
}

async function requestAIJson(prompt, options = {}) {
  const {
    temperature = 0.7,
    maxTokens = 2048,
    onJobUpdate,
  } = options

  try {
    const startRes = await fetch('/api/ai-jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Anima-Session-Id': getAnimaSessionId(),
      },
      body: JSON.stringify({ prompt, temperature, maxTokens }),
    })

    const startData = await startRes.json().catch(() => null)

    if (!startRes.ok) {
      if (startData?.recoverable === false) {
        throw new Error(JSON.stringify(startData)) // Throw so it skips fallback
      }
      return {
        error: 'API Hatasi',
        status: startRes.status,
        details: startData?.details || startData?.error || 'Local AI kuyruk isteği başarısız',
        recoverable: true,
      }
    }

    if (!startData?.jobId) {
      return { error: 'API Hatasi', details: 'Job ID dönmedi', recoverable: true }
    }

    const { jobId } = startData

    // Polling Loop
    while (true) {
      await new Promise(r => setTimeout(r, 1500))

      const pollRes = await fetch(`/api/ai-jobs/${jobId}`, {
        headers: {
          'X-Anima-Session-Id': getAnimaSessionId(),
        }
      })
      const pollData = await pollRes.json().catch(() => null)

      if (!pollRes.ok) {
        return {
          error: 'API Hatasi',
          status: pollRes.status,
          details: pollData?.details || 'Job durumu alınamadı',
          recoverable: true,
        }
      }

      if (pollData.status === 'queued' || pollData.status === 'processing') {
        if (onJobUpdate) {
          onJobUpdate({
            status: pollData.status,
            position: pollData.position,
            queueLength: pollData.queueLength,
          })
        }
        continue
      }

      if (pollData.status === 'done') {
        if (onJobUpdate) onJobUpdate({ status: 'done' })
        return pollData.result
      }

      if (pollData.status === 'error') {
        return {
          ...pollData.error,
          recoverable: true
        }
      }
    }
  } catch (error) {
    const parsedError = parseThrownJsonError(error)

    if (parsedError?.recoverable === false) {
      throw error // Pass fatal queue errors up
    }

    console.warn('[AI Service] Local backend isteği başarısız:', error)
    return {
      error: 'API Hatasi',
      status: null,
      details: error.message,
      recoverable: true,
    }
  }
}

export async function generatePool1(cinsiyet, yasAraligi) {
  try {
    const sessionSeed = Date.now()
    const sorular = selectPool1Questions({
      cinsiyet,
      yasAraligi,
      sessionSeed,
    })

    if (!Array.isArray(sorular) || sorular.length !== 4) {
      return {
        error: 'QUESTION_GENERATION_FAILED',
        details: `Soru bankasından 4 Pool1 sorusu seçilemedi (gelen: ${Array.isArray(sorular) ? sorular.length : 0})`,
      }
    }

    return {
      havuz: 1,
      sorular,
    }
  } catch (error) {
    console.error('[QuestionBank] Pool1 soruları seçilemedi:', error)
    return {
      error: 'QUESTION_GENERATION_FAILED',
      details: error?.message || 'Bilinmeyen hata',
    }
  }
}

export async function generatePool2(havuz1Data, cinsiyet, yasAraligi) {
  try {
    void cinsiyet
    void yasAraligi

    const result = selectPool2QuestionsFromBank(havuz1Data)

    if (!Array.isArray(result?.sorular) || result.sorular.length !== 11) {
      return {
        error: 'QUESTION_GENERATION_FAILED',
        details: 'Soru bankasından 11 Pool2 sorusu seçilemedi',
      }
    }

    return {
      havuz: 2,
      havuz1_analizi: result.havuz1_analizi,
      adaptiveState: result.adaptiveState,
      routeSummary: result.routeSummary,
      sorular: result.sorular,
    }
  } catch (error) {
    console.error('[QuestionBank] Pool2 rotası oluşturulamadı:', error)
    return {
      error: 'QUESTION_GENERATION_FAILED',
      details: error?.message || 'Bilinmeyen hata',
    }
  }
}

export async function generateResults(tumVeri, cinsiyet, yasAraligi, averageContext = null, options = {}) {
  const base = buildResultBase({
    tumVeri,
    cinsiyet,
    yasAraligi,
    averageContext,
  })
  const evidencePackage = buildEvidencePackage(base)

  // Always generate smart local copy first
  const localCopy = createFallbackResultCopy(evidencePackage)

  try {
    const prompt = createResultCopyPrompt(evidencePackage)
    const aiRaw = await requestAIJson(prompt, {
      temperature: 0.25,
      maxTokens: 150,
      onJobUpdate: options.onAiJobUpdate,
    })

    if (aiRaw?.error) {
      console.info('[generateResults] AI başarısız, smart local copy kullanılacak:', aiRaw.error)
      return composeFinalResult(base, localCopy)
    }

    // Validate AI's asama1_profil
    const validation = validateHybridAiField(aiRaw)

    if (validation.ok) {
      const hybridCopy = {
        ...localCopy,
        asama1_profil: validation.text,
        _source: 'hybrid_ai_local',
      }
      return composeFinalResult(base, hybridCopy)
    }

    console.warn('[generateResults] AI asama1_profil validation başarısız, smart local kullanılacak')
    return composeFinalResult(base, localCopy)
  } catch (error) {
    const parsedError = parseThrownJsonError(error)

    if (
      parsedError?.error === 'AI_QUEUE_FULL' ||
      parsedError?.error === 'RATE_LIMITED' ||
      parsedError?.error === 'LEGACY_ENDPOINT_DISABLED'
    ) {
      throw error
    }

    console.warn('[generateResults] AI isteği başarısız, smart local copy kullanılacak:', error)
    return composeFinalResult(base, localCopy)
  }
}
