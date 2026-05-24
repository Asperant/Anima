import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import crypto from 'crypto'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const distPath = path.resolve(__dirname, '../dist')
const indexHtmlPath = path.join(distPath, 'index.html')
const app = express()

const PORT = Number(process.env.PORT || 8787)
const AI_PROVIDER = process.env.AI_PROVIDER || 'ollama'
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:7b-instruct'
const OLLAMA_NUM_CTX = Number(process.env.OLLAMA_NUM_CTX || 3072)
const AI_REQUEST_TIMEOUT_MS = Number(process.env.AI_REQUEST_TIMEOUT_MS || 60000)
const HOST = process.env.HOST || '127.0.0.1'
const IS_DEV = process.env.NODE_ENV === 'development'
const ENABLE_DETAILED_HEALTH = process.env.ENABLE_DETAILED_HEALTH === 'true'

// Queue Constants
const RATE_WINDOW_MS = Number(process.env.RATE_WINDOW_MS || 60_000)
const RATE_MAX_REQUESTS = Number(process.env.RATE_MAX_REQUESTS || 3)
const MAX_AI_CONCURRENT = Number(process.env.MAX_AI_CONCURRENT || 1)
const MAX_AI_QUEUE = Number(process.env.MAX_AI_QUEUE || 10)
const AI_JOB_TTL_MS = Number(process.env.AI_JOB_TTL_MS || 10 * 60_000)

// Queue State
const rateBuckets = new Map()
const aiJobs = new Map()
const aiQueue = []
const recentAiDurations = []
let activeAiRequests = 0
let completedAiJobs = 0

// --- Security Hardening ---
app.disable('x-powered-by')

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=()')
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
  next()
})

if (process.env.ENABLE_CORS === 'true') {
  app.use(cors())
}

app.use(express.json({ limit: '512kb' }))

// JSON parse error handler
app.use((err, req, res, next) => {
  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    res.status(400).json({
      error: 'BAD_JSON',
      details: 'Geçersiz JSON gövdesi.',
      recoverable: true,
    })
    return
  }
  next(err)
})

// --- Queue & Rate Limiting Helpers ---
function getClientIp(req) {
  return (
    req.headers['cf-connecting-ip'] ||
    req.headers['x-forwarded-for']?.split(',')?.[0]?.trim() ||
    req.socket?.remoteAddress ||
    'unknown'
  )
}

function getSessionKey(req) {
  const rawSessionId = String(req.headers['x-anima-session-id'] || '').slice(0, 120)
  const ip = getClientIp(req)
  return rawSessionId ? `${ip}:${rawSessionId}` : ip
}

function createJobId() {
  return crypto.randomUUID ? crypto.randomUUID() : `job_${Date.now()}_${Math.random().toString(36).slice(2)}`
}

function getJobPosition(jobId) {
  const index = aiQueue.indexOf(jobId)
  if (index === -1) return 0
  return index + 1
}

function cleanupOldJobs() {
  const now = Date.now()
  for (const [jobId, job] of aiJobs.entries()) {
    const finished = job.status === 'done' || job.status === 'error'
    if (finished && job.finishedAt && now - job.finishedAt > AI_JOB_TTL_MS) {
      aiJobs.delete(jobId)
    }
  }
}

setInterval(cleanupOldJobs, 60_000)

function processAiQueue() {
  while (activeAiRequests < MAX_AI_CONCURRENT && aiQueue.length > 0) {
    const jobId = aiQueue.shift()
    const job = aiJobs.get(jobId)

    if (!job || job.status !== 'queued') {
      continue
    }

    runAiJob(job)
  }
}

async function runAiJob(job) {
  activeAiRequests += 1
  job.status = 'processing'
  job.startedAt = Date.now()

  try {
    const result = await requestOllamaJson({
      prompt: job.prompt,
      temperature: job.temperature,
      maxTokens: job.maxTokens,
    })

    if (result?.error) {
      job.status = 'error'
      job.error = result
    } else {
      job.status = 'done'
      job.result = result
    }
  } catch (error) {
    job.status = 'error'
    job.error = {
      error: 'LOCAL_AI_ERROR',
      details: error?.message || 'Local AI isteği başarısız',
      recoverable: true,
    }
  } finally {
    const durationMs = job.startedAt ? Date.now() - job.startedAt : null
    if (job.status === 'done' && typeof durationMs === 'number') {
      recentAiDurations.push(durationMs)
      if (recentAiDurations.length > 20) recentAiDurations.shift()
      completedAiJobs += 1
    }
    job.finishedAt = Date.now()
    job.prompt = null // clear from memory
    activeAiRequests -= 1
    cleanupOldJobs()
    processAiQueue()
  }
}

// --- Local AI Calling ---
function stripCodeFences(text = '') {
  return String(text)
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
}

function parseJsonFromText(text = '') {
  const cleaned = stripCodeFences(text)

  try {
    return { ok: true, data: JSON.parse(cleaned) }
  } catch (firstError) {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')

    if (start !== -1 && end !== -1 && end > start) {
      const slice = cleaned.slice(start, end + 1)
      try {
        return { ok: true, data: JSON.parse(slice) }
      } catch (secondError) {
        return {
          ok: false,
          error: secondError,
          rawTextPreview: cleaned.slice(0, 500),
        }
      }
    }

    return {
      ok: false,
      error: firstError,
      rawTextPreview: cleaned.slice(0, 500),
    }
  }
}

async function requestOllamaJson({ prompt, temperature = 0.7, maxTokens = 2048 }) {
  const startedAt = Date.now()
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), AI_REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          {
            role: 'system',
            content: 'Sen yalnızca JSON dönen Türkçe bir API sin. Markdown, açıklama veya code fence yazma.',
          },
          { role: 'user', content: prompt },
        ],
        stream: false,
        format: 'json',
        options: {
          temperature,
          num_predict: maxTokens,
          num_ctx: OLLAMA_NUM_CTX,
          top_p: 0.9,
          repeat_penalty: 1.05,
        },
      }),
      signal: controller.signal,
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      const details = data?.error || `HTTP ${response.status}`
      throw new Error(details)
    }

    const text = data?.message?.content || ''
    const parsed = parseJsonFromText(text)

    if (!parsed.ok) {
      console.warn('[Local AI] JSON parse failed in ms:', Date.now() - startedAt)
      const result = {
        error: 'JSON_PARSE_ERROR',
        details: 'Local model geçerli JSON döndürmedi.',
      }
      if (IS_DEV) {
        result.rawTextPreview = parsed.rawTextPreview
      }
      return result
    }

    console.info('[Local AI] Completed in ms:', Date.now() - startedAt)
    return parsed.data
  } catch (error) {
    const isTimeout = error?.name === 'AbortError'
    if (isTimeout) {
      console.warn('[Local AI] Request timed out in ms:', Date.now() - startedAt)
    } else {
      console.warn('[Local AI] Request failed in ms:', Date.now() - startedAt, error)
    }

    return {
      error: isTimeout ? 'LOCAL_AI_TIMEOUT' : 'LOCAL_AI_ERROR',
      details: isTimeout
        ? `Local AI isteği ${AI_REQUEST_TIMEOUT_MS} ms içinde tamamlanamadı.`
        : error?.message || 'Local AI isteği başarısız',
      recoverable: true,
    }
  } finally {
    clearTimeout(timeout)
  }
}

// --- Routes ---

function getAverageAiMs() {
  if (recentAiDurations.length === 0) return null
  const total = recentAiDurations.reduce((sum, value) => sum + value, 0)
  return Math.round(total / recentAiDurations.length)
}

app.get('/health', (_req, res) => {
  if (!ENABLE_DETAILED_HEALTH) {
    res.json({ ok: true })
    return
  }

  res.json({
    ok: true,
    provider: AI_PROVIDER,
    model: OLLAMA_MODEL,
    aiTimeoutMs: AI_REQUEST_TIMEOUT_MS,
    activeAiRequests,
    queuedAiRequests: aiQueue.length,
    storedJobs: aiJobs.size,
  })
})

app.get('/api/live-status', (_req, res) => {
  res.json({
    ok: true,
    activeAiRequests,
    queuedAiRequests: aiQueue.length,
    averageAiMs: getAverageAiMs(),
    completedAiJobs,
  })
})

// Check Rate Limits
function checkRateLimit(sessionKey) {
  const now = Date.now()
  const bucket = rateBuckets.get(sessionKey) || { count: 0, resetAt: now + RATE_WINDOW_MS }

  if (now > bucket.resetAt) {
    bucket.count = 1
    bucket.resetAt = now + RATE_WINDOW_MS
  } else {
    bucket.count++
  }

  rateBuckets.set(sessionKey, bucket)
  return bucket.count <= RATE_MAX_REQUESTS
}

app.post('/api/ai-jobs', (req, res) => {
  const sessionKey = getSessionKey(req)

  for (const job of aiJobs.values()) {
    if (job.sessionKey === sessionKey && (job.status === 'queued' || job.status === 'processing')) {
      res.json({
        jobId: job.id,
        status: job.status,
        position: getJobPosition(job.id),
        queueLength: aiQueue.length,
        reused: true,
      })
      return
    }
  }

  if (!checkRateLimit(sessionKey)) {
    res.status(429).json({
      error: 'RATE_LIMITED',
      details: 'Çok sık analiz isteği gönderildi. Lütfen biraz sonra tekrar deneyin.',
      recoverable: false,
    })
    return
  }

  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : ''
  const requestedTemperature = req.body?.temperature
  const requestedMaxTokens = req.body?.maxTokens

  if (!prompt) {
    res.status(400).json({ error: 'BAD_REQUEST', details: 'prompt boş olamaz' })
    return
  }
  
  if (prompt.length > 30000) {
    res.status(413).json({ error: 'PAYLOAD_TOO_LARGE', details: 'prompt çok uzun' })
    return
  }

  if (AI_PROVIDER !== 'ollama') {
    res.status(500).json({
      error: 'LOCAL_AI_ERROR',
      details: `Desteklenmeyen AI_PROVIDER: ${AI_PROVIDER}`,
    })
    return
  }

  if (aiQueue.length >= MAX_AI_QUEUE) {
    res.status(503).json({
      error: 'AI_QUEUE_FULL',
      details: 'Analiz kuyruğu şu anda dolu. Lütfen biraz sonra tekrar deneyin.',
      recoverable: false,
    })
    return
  }

  const safeTemperature = Math.min(Math.max(Number(requestedTemperature) || 0.35, 0), 1)
  const safeMaxTokens = Math.min(Math.max(Number(requestedMaxTokens) || 600, 64), 1200)

  const id = createJobId()
  const job = {
    id,
    sessionKey,
    status: 'queued',
    createdAt: Date.now(),
    startedAt: null,
    finishedAt: null,
    result: null,
    error: null,
    prompt,
    temperature: safeTemperature,
    maxTokens: safeMaxTokens,
  }

  aiJobs.set(id, job)
  aiQueue.push(id)
  
  processAiQueue()

  res.json({
    jobId: job.id,
    status: job.status,
    position: getJobPosition(job.id),
    queueLength: aiQueue.length,
  })
})

app.get('/api/ai-jobs/:jobId', (req, res) => {
  const { jobId } = req.params
  const job = aiJobs.get(jobId)

  if (!job) {
    res.status(404).json({ error: 'JOB_NOT_FOUND', details: 'Kuyrukta böyle bir iş bulunamadı.' })
    return
  }

  if (job.status === 'queued') {
    res.json({
      jobId: job.id,
      status: job.status,
      position: getJobPosition(job.id),
      queueLength: aiQueue.length,
    })
  } else if (job.status === 'processing') {
    res.json({
      jobId: job.id,
      status: job.status,
      position: 0,
      queueLength: aiQueue.length,
    })
  } else if (job.status === 'done') {
    res.json({
      jobId: job.id,
      status: job.status,
      position: 0,
      result: job.result,
    })
  } else if (job.status === 'error') {
    res.json({
      jobId: job.id,
      status: job.status,
      position: 0,
      error: job.error,
    })
  }
})

// Legacy endpoint support
app.post('/api/ai-json', async (req, res) => {
  if (process.env.ENABLE_LEGACY_AI_JSON !== 'true') {
    res.status(410).json({
      error: 'LEGACY_ENDPOINT_DISABLED',
      details: 'Bu endpoint devre dışı. AI job queue sistemi kullanılmalıdır.',
      recoverable: false,
    })
    return
  }

  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : ''
  const temperature = typeof req.body?.temperature === 'number' ? req.body.temperature : 0.7
  const maxTokens = typeof req.body?.maxTokens === 'number' ? req.body.maxTokens : 2048

  if (!prompt) {
    res.status(400).json({
      error: 'BAD_REQUEST',
      details: 'prompt boş olamaz',
    })
    return
  }

  if (AI_PROVIDER !== 'ollama') {
    res.status(500).json({
      error: 'LOCAL_AI_ERROR',
      details: `Desteklenmeyen AI_PROVIDER: ${AI_PROVIDER}`,
    })
    return
  }

  const result = await requestOllamaJson({ prompt, temperature, maxTokens })

  if (result?.error === 'JSON_PARSE_ERROR') {
    res.status(422).json(result)
    return
  }

  if (result?.error === 'LOCAL_AI_ERROR') {
    res.status(502).json(result)
    return
  }

  res.json(result)
})

app.all('/api/*', (req, res) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    details: 'Endpoint bulunamadı.',
  })
})

if (fs.existsSync(indexHtmlPath)) {
  app.use(express.static(distPath))

  app.get('*', (req, res) => {
    res.sendFile(indexHtmlPath)
  })
} else {
  console.warn('[Server] Frontend build bulunamadı. Önce proje kökünde npm run build çalıştır.')
  
  app.get('/', (_req, res) => {
    res
      .status(503)
      .send('Frontend build bulunamadı. Önce proje kökünde npm run build çalıştır.')
  })
}

app.listen(PORT, HOST, () => {
  console.log(`[Server] Listening on port ${PORT} (${HOST})`)
})
