// ─────────────────────────────────────────────────────
// Anima — Question Quality Gate (Brief Aware)
// ─────────────────────────────────────────────────────

function normalizeText(value) {
  if (typeof value !== 'string') return ''
  return value.normalize('NFC').replace(/\s+/g, ' ').trim()
}

function normalizeCompareText(value) {
  return normalizeText(value)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const TYPO_FIXES = [
  [/\bsırınızı\b/gi, 'sırrınızı'],
  [/\bsırını\b/gi, 'sırrını'],
  [/\bbirşey\b/gi, 'bir şey'],
  [/\bherşey\b/gi, 'her şey'],
  [/\bhiçbirşey\b/gi, 'hiçbir şey'],
  [/\bpekçok\b/gi, 'pek çok'],
  [/\bbirkaçını\b/gi, 'birkaçını'],
  [/\byanısıra\b/gi, 'yanı sıra'],
  [/\bfarketmek\b/gi, 'fark etmek'],
  [/\bfarkederim\b/gi, 'fark ederim'],
  [/\bfarkeder\b/gi, 'fark eder'],
  [/\bhoşgeldin\b/gi, 'hoş geldin'],
  [/\bhoşbulduk\b/gi, 'hoş bulduk'],
  [/\bşuan\b/gi, 'şu an'],
  [/\bo anki\b/gi, 'o anki'],
  [/\byüzyüze\b/gi, 'yüz yüze'],
]

const STOPWORDS = new Set([
  've', 'ile', 'ama', 'fakat', 'gibi', 'olan', 'olanı', 'için', 'kadar', 'sonra', 'önce',
  'bir', 'bu', 'şu', 'o', 'da', 'de', 'mi', 'mı', 'mu', 'mü', 'ne', 'nasıl', 'hangi',
  'gün', 'an', 'durum', 'ortam', 'zaman', 'olur', 'eder', 'ederim',
])

const DIRECT_AXIS_BANNED = [
  'empatin var mı',
  'risk alır mısın',
  'kendine güveniyor musun',
  'duygusal mısın',
  'analitik misin',
  'iletişimin güçlü mü',
]

const SOCIAL_BIAS_TERMS = [
  'en iyi',
  'doğru olan',
  'doğru seçim',
  'hatalı',
  'kötü',
  'zayıf',
  'korkarım',
  'paniklerim',
]

const BANNED_ENGLISH_REGEX =
  /\b(feeling|random|cool|okay|sorry|stress|deadline|meeting|team|challenge|feedback|party|vibe|mood)\b/i

const TURKISH_ALLOWED_TEXT_REGEX = /^[A-Za-zÇĞİÖŞÜçğıöşü0-9\s.,;:!?'"'()/%\-–—]+$/

function hasBrokenCharacters(text) {
  // eslint-disable-next-line no-control-regex
  return /[\uFFFD]|[\u{10000}-\u{10FFFF}]|[\u0000-\u0008\u000B\u000C\u000E-\u001F]/u.test(text)
}

function hasMojibake(text) {
  return /Ã|Ä|Å|â€|ðŸ|�/.test(text)
}

function isCleanTurkishText(text) {
  const n = normalizeText(text)
  if (!n) return false
  if (hasBrokenCharacters(n)) return false
  if (hasMojibake(n)) return false
  if (BANNED_ENGLISH_REGEX.test(n)) return false
  if (!TURKISH_ALLOWED_TEXT_REGEX.test(n)) return false
  return true
}

function tokenize(text) {
  const normalized = normalizeCompareText(text)
  if (!normalized) return []
  return normalized
    .split(' ')
    .filter((token) => token && token.length > 1)
}

function keywordTokens(text) {
  return tokenize(text).filter((token) => token.length > 2 && !STOPWORDS.has(token))
}

function overlapRatio(aTokens, bTokens) {
  if (!aTokens.length || !bTokens.length) return 0
  const aSet = new Set(aTokens)
  const bSet = new Set(bTokens)
  let inter = 0
  for (const token of aSet) {
    if (bSet.has(token)) inter += 1
  }
  const minBase = Math.min(aSet.size, bSet.size) || 1
  return inter / minBase
}

function startsWithWords(text, count = 3) {
  const words = tokenize(text).slice(0, count)
  return words.join(' ')
}

function sanitizeAxisList(axes) {
  if (!Array.isArray(axes)) return []
  return axes
    .map((axis) => normalizeCompareText(String(axis)))
    .filter(Boolean)
}

export function polishTurkishText(value) {
  let text = normalizeText(value)
  if (!text) return ''

  for (const [pattern, replacement] of TYPO_FIXES) {
    text = text.replace(pattern, replacement)
  }

  return normalizeText(text)
}

export function polishQuestionLanguage(pool) {
  if (!pool || typeof pool !== 'object' || !Array.isArray(pool.sorular)) return pool

  const sorular = pool.sorular.map((q) => {
    if (!q || typeof q !== 'object') return q

    const next = {
      ...q,
      soru: polishTurkishText(q.soru),
    }

    if (Array.isArray(q.secenekler)) {
      next.secenekler = q.secenekler.map((option) => polishTurkishText(option))
    }
    if (Array.isArray(q.uclar)) {
      next.uclar = q.uclar.map((uc) => polishTurkishText(uc))
    }
    if (typeof q.havuz1_baglantisi === 'string') {
      next.havuz1_baglantisi = polishTurkishText(q.havuz1_baglantisi)
    }

    return next
  })

  return { ...pool, sorular }
}

function validateQuestionText(text, errors, path) {
  const n = polishTurkishText(text)
  if (!n) {
    errors.push(`${path}: soru metni boş`)
    return ''
  }
  if (n.length > 180) {
    errors.push(`${path}: soru 180 karakterden uzun (${n.length})`)
  }
  if (!isCleanTurkishText(n)) {
    errors.push(`${path}: bozuk/karışık metin içeriyor`)
  }

  const lower = normalizeCompareText(n)
  if (DIRECT_AXIS_BANNED.some((pattern) => lower.includes(pattern))) {
    errors.push(`${path}: doğrudan eksen sorusu tespit edildi`)
  }

  return n
}

function validateOptionText(text, errors, path) {
  const n = polishTurkishText(text)
  if (!n) {
    errors.push(`${path}: seçenek metni boş`)
    return ''
  }
  if (n.length > 70) {
    errors.push(`${path}: seçenek 70 karakterden uzun (${n.length})`)
  }
  if (n.split(/\s+/).length > 10) {
    errors.push(`${path}: seçenek 10 kelimeden fazla`)
  }
  if (!isCleanTurkishText(n)) {
    errors.push(`${path}: bozuk/karışık metin içeriyor`)
  }

  const lower = normalizeCompareText(n)
  if (SOCIAL_BIAS_TERMS.some((term) => lower.includes(term))) {
    errors.push(`${path}: sosyal olarak yönlendirici/etiketleyici ifade içeriyor`)
  }

  return n
}

function validateOptionsDistinct(options, errors, prefix) {
  const normalizedOptions = options.map((opt) => normalizeCompareText(opt))
  const seen = new Set()
  for (let i = 0; i < normalizedOptions.length; i += 1) {
    const opt = normalizedOptions[i]
    if (seen.has(opt)) {
      errors.push(`${prefix}.secenekler[${i}]: tekrar eden seçenek`)
    }
    seen.add(opt)
  }

  const startMap = {}
  for (let i = 0; i < options.length; i += 1) {
    const starter = startsWithWords(options[i], 3)
    if (!starter) continue
    startMap[starter] = (startMap[starter] || 0) + 1
  }
  for (const [starter, count] of Object.entries(startMap)) {
    if (count >= 3) {
      errors.push(`${prefix}: seçenekler aynı giriş kalıbıyla aşırı benzer ("${starter}")`)
    }
  }

  for (let i = 0; i < options.length; i += 1) {
    for (let j = i + 1; j < options.length; j += 1) {
      const aTokens = tokenize(options[i])
      const bTokens = tokenize(options[j])
      const ratio = overlapRatio(aTokens, bTokens)
      if (ratio >= 0.82 && Math.min(aTokens.length, bTokens.length) >= 3) {
        errors.push(`${prefix}: seçenekler çok benzer (${i + 1} ve ${j + 1})`)
      }
    }
  }
}

function validateQuestionOptionCoherence(question, options, errors, prefix) {
  const qKeywords = new Set(keywordTokens(question))
  if (!qKeywords.size || options.length < 2) return

  const overlaps = options.map((option) => {
    const oKeywords = keywordTokens(option)
    return oKeywords.filter((w) => qKeywords.has(w)).length
  })

  const hasAny = overlaps.some((count) => count > 0)
  if (!hasAny) return

  const weakIndex = overlaps.findIndex((count) => count === 0)
  if (weakIndex >= 0) {
    errors.push(`${prefix}.secenekler[${weakIndex}]: soru bağlamından kopuk görünüyor`)
  }
}

function normalizePatternName(value) {
  return normalizeCompareText(value).replace(/\s+/g, '_')
}

const GENERIC_QUESTION_PATTERNS = [
  'ne yaparsiniz',
  'nasil davranirsiniz',
  'nasil tepki verirsiniz',
  'hangisini secersiniz',
  'ilk tepkiniz ne olur',
]

const GENERIC_START_PATTERNS = [
  'bir ortamdasiniz',
  'bir durumdasiniz',
]

function getWordCount(text) {
  return normalizeCompareText(text).split(' ').filter(Boolean).length
}

function isTooGenericQuestion(text) {
  const normalized = normalizeCompareText(text)
  const wordCount = getWordCount(text)
  const compact = normalized.replace(/[?.!]/g, '').trim()

  if (GENERIC_QUESTION_PATTERNS.includes(compact)) return true

  if (wordCount <= 6) {
    for (const pattern of GENERIC_QUESTION_PATTERNS) {
      if (compact === pattern) return true
      if (compact.startsWith(pattern)) return true
    }
  }

  for (const pattern of GENERIC_START_PATTERNS) {
    if (compact.startsWith(pattern) && wordCount < 10) return true
  }

  return false
}

function hasBriefContextAnchor(questionText, brief) {
  // Fallback sorular zaten kontrol edilmiş
  if (brief?._source === 'fallback') return true

  const qTokens = new Set(keywordTokens(questionText))
  if (qTokens.size === 0) return false

  const contextSource = [
    brief?.scenarioPatternTitle || '',
    brief?.measurementGoal || '',
  ].join(' ')

  const contextTokens = keywordTokens(contextSource).filter((token) => token.length >= 3)
  if (contextTokens.length === 0) return true

  return contextTokens.some((token) => qTokens.has(token))
}

function validateAnlikTepkiShape(question, errors, prefix) {
  if (!Array.isArray(question.secenekler) || question.secenekler.length !== 3) {
    errors.push(`${prefix}: anlik_tepki formatında seçenek sayısı 3 olmalı`)
    return
  }

  const actionHints = [
    'önce', 'hemen', 'kısa', 'sorarım', 'okurum', 'bakarım', 'söylerim',
    'isterim', 'denerim', 'beklerim', 'not alırım', 'katılırım', 'açarım',
    'yaparım', 'geçerim', 'veririm', 'alırım', 'olurum', 'ederim',
    'konuşurum', 'dinlerim', 'anlarım', 'paylaşırım', 'giderim',
    'başlarım', 'bulurum', 'çalışırım', 'devam ederim', 'karar veririm',
    'gözlemlerim', 'düşünürüm', 'sakin', 'hızlı', 'doğrudan',
  ]

  question.secenekler.forEach((opt, i) => {
    const wc = getWordCount(opt)
    if (wc > 10) {
      errors.push(`${prefix}.secenekler[${i}]: anlik_tepki seçeneği 10 kelimeden uzun olamaz`)
    }

    const normalized = normalizeCompareText(opt)
    const hasAction = actionHints.some((hint) => normalized.includes(normalizeCompareText(hint)))
    if (!hasAction && wc > 6) {
      errors.push(`${prefix}.secenekler[${i}]: seçenek ilk tepki davranışı gibi görünmüyor`)
    }
  })
}

function validateQuestion(rawQuestion, index, errors, allowedFormats) {
  const prefix = `sorular[${index}]`

  if (!rawQuestion || typeof rawQuestion !== 'object') {
    errors.push(`${prefix}: soru objesi geçersiz`)
    return null
  }

  const format = rawQuestion.format
  if (!allowedFormats.includes(format)) {
    errors.push(`${prefix}: geçersiz format "${format}"`)
    return null
  }

  const soru = validateQuestionText(rawQuestion.soru, errors, `${prefix}.soru`)
  if (!soru) return null

  const base = {
    id: Number(rawQuestion.id ?? index + 1),
    format,
    soru,
    brief_id: Number(rawQuestion.brief_id ?? rawQuestion.id ?? index + 1),
    scenario_pattern: polishTurkishText(rawQuestion.scenario_pattern || ''),
  }

  if (format === 'cift_kutuplu_surgu') {
    if (!Array.isArray(rawQuestion.uclar) || rawQuestion.uclar.length !== 2) {
      errors.push(`${prefix}: cift_kutuplu_surgu formatında uclar tam 2 adet olmalı`)
      return null
    }
    if (rawQuestion.secenekler && Array.isArray(rawQuestion.secenekler) && rawQuestion.secenekler.length > 0) {
      errors.push(`${prefix}: cift_kutuplu_surgu için secenekler gönderilmemeli`)
    }

    const left = validateOptionText(rawQuestion.uclar[0], errors, `${prefix}.uclar[0]`)
    const right = validateOptionText(rawQuestion.uclar[1], errors, `${prefix}.uclar[1]`)

    base.uclar = [left || 'Uç A', right || 'Uç B']
    base.hedeflenen_eksenler = sanitizeAxisList(rawQuestion.hedeflenen_eksenler)
    base.havuz1_baglantisi = polishTurkishText(rawQuestion.havuz1_baglantisi || '')
    return base
  }

  if (!Array.isArray(rawQuestion.secenekler)) {
    errors.push(`${prefix}: secenekler array değil`)
    return null
  }

  const expectedCount = format === 'anlik_tepki' ? 3 : 4
  if (rawQuestion.secenekler.length !== expectedCount) {
    errors.push(`${prefix}: ${format} formatında seçenek sayısı ${expectedCount} olmalı`)
    return null
  }

  const secenekler = rawQuestion.secenekler.map((option, i) => {
    const value = typeof option === 'string' ? option : option?.label || option?.value || ''
    return validateOptionText(value, errors, `${prefix}.secenekler[${i}]`)
  })
  if (secenekler.some((value) => !value)) return null

  validateOptionsDistinct(secenekler, errors, prefix)
  validateQuestionOptionCoherence(soru, secenekler, errors, prefix)

  if (format === 'siralama') {
    for (let i = 0; i < secenekler.length; i += 1) {
      const wc = secenekler[i].split(/\s+/).filter(Boolean).length
      if (wc < 2 || wc > 6) {
        errors.push(`${prefix}.secenekler[${i}]: sıralama seçenekleri 2-6 kelime olmalı`)
      }
    }
  }

  base.secenekler = secenekler

  if (rawQuestion.hedeflenen_eksenler !== undefined) {
    base.hedeflenen_eksenler = sanitizeAxisList(rawQuestion.hedeflenen_eksenler)
    base.havuz1_baglantisi = polishTurkishText(rawQuestion.havuz1_baglantisi || '')
  } else {
    base.olunan_eksenler = sanitizeAxisList(rawQuestion.olunan_eksenler)
  }

  return base
}

function getQuestionAxes(question) {
  if (Array.isArray(question.hedeflenen_eksenler)) return question.hedeflenen_eksenler
  if (Array.isArray(question.olunan_eksenler)) return question.olunan_eksenler
  return []
}

export function validateSingleQuestionAgainstBrief(question, brief) {
  const errors = []

  if (!question || typeof question !== 'object') {
    return { ok: false, errors: ['Soru objesi geçersiz'] }
  }
  if (!brief || typeof brief !== 'object') {
    return { ok: false, errors: ['Brief objesi geçersiz'] }
  }

  const briefId = Number(brief.id)
  const questionId = Number(question.id)
  const questionBriefId = Number(question.brief_id ?? question.id)

  if (!Number.isInteger(questionId)) {
    errors.push('id geçersiz')
  } else if (questionId !== briefId) {
    errors.push(`id brief ile uyumsuz (${questionId} !== ${briefId})`)
  }

  if (!Number.isInteger(questionBriefId)) {
    errors.push('brief_id geçersiz')
  } else if (questionBriefId !== briefId) {
    errors.push(`brief_id brief ile uyumsuz (${questionBriefId} !== ${briefId})`)
  }

  if (question.format !== brief.format) {
    errors.push(`format brief ile uyumsuz (${question.format} !== ${brief.format})`)
  }

  const scenarioValue = question.scenario_pattern || ''
  if (!scenarioValue) {
    errors.push('scenario_pattern eksik')
  } else {
    const normalizedScenario = normalizePatternName(scenarioValue)
    const normalizedTitle = normalizePatternName(brief.scenarioPatternTitle || '')
    const normalizedId = normalizePatternName(brief.scenarioPatternId || '')
    if (normalizedScenario !== normalizedTitle && normalizedScenario !== normalizedId) {
      errors.push('scenario_pattern brief ile uyumsuz')
    }
  }

  const expectedAxes = sanitizeAxisList(brief.targetAxes)
  const actualAxes = getQuestionAxes(question)
  if (expectedAxes.length > 0) {
    const missCount = expectedAxes.filter((axis) => !actualAxes.includes(axis)).length
    if (missCount > 0) {
      errors.push('hedeflenen eksenler brief ile tam uyumlu değil')
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  }
}

export function validateAndNormalizeSingleQuestion(rawQuestion, brief, poolNumber) {
  const errors = []
  const briefId = Number(brief?.id)
  const allowedFormats = brief?.format ? [brief.format] : ['zorla_secim', 'anlik_tepki', 'siralama', 'cift_kutuplu_surgu']

  if (!rawQuestion || typeof rawQuestion !== 'object') {
    return { ok: false, question: null, errors: ['Soru objesi geçersiz'] }
  }
  if (!brief || typeof brief !== 'object') {
    return { ok: false, question: null, errors: ['Brief objesi geçersiz'] }
  }
  if (!Number.isInteger(briefId)) {
    return { ok: false, question: null, errors: ['Brief id geçersiz'] }
  }
  if (!Number.isFinite(Number(rawQuestion.id))) {
    errors.push('id eksik veya geçersiz')
  }

  const normalized = validateQuestion(rawQuestion, 0, errors, allowedFormats)
  if (!normalized) {
    return { ok: false, question: null, errors }
  }

  if (poolNumber === 2) {
    if (normalized.id < 5 || normalized.id > 15) {
      errors.push('id 5-15 aralığında olmalı')
    }
    if (normalized.brief_id < 5 || normalized.brief_id > 15) {
      errors.push('brief_id 5-15 aralığında olmalı')
    }
  }

  const briefValidation = validateSingleQuestionAgainstBrief(normalized, brief)
  if (!briefValidation.ok) {
    errors.push(...briefValidation.errors)
  }

  const questionWordCount = getWordCount(normalized.soru)
  if (questionWordCount < 6) {
    errors.push('soru fazla kısa; kısa bir senaryo bağlamı içermeli')
  }
  if (isTooGenericQuestion(normalized.soru)) {
    errors.push('soru fazla genel; kısa bir senaryo bağlamı içermeli')
  }
  // Bağlam çapası kontrolü: uyarı olarak logla, hard fail yapma
  if (!hasBriefContextAnchor(normalized.soru, brief)) {
    console.warn(`[Validation] Brief bağlam çapası zayıf (id=${brief?.id}): soru context anchor bulunamadı`)
  }

  if (normalized.format === 'anlik_tepki') {
    validateAnlikTepkiShape(normalized, errors, 'soru')
  }

  if (errors.length > 0) {
    return { ok: false, question: null, errors }
  }

  const polishedPool = polishQuestionLanguage({ havuz: poolNumber === 2 ? 2 : 1, sorular: [normalized] })
  const polishedQuestion = polishedPool?.sorular?.[0] || normalized

  return {
    ok: true,
    question: polishedQuestion,
    errors: [],
  }
}

export function validateQuestionsAgainstBriefs(pool, briefs) {
  const errors = []

  if (!Array.isArray(briefs) || briefs.length === 0) {
    return { ok: true, errors: [] }
  }
  if (!pool || !Array.isArray(pool.sorular)) {
    return { ok: false, errors: ['brief doğrulaması için soru listesi bulunamadı'] }
  }

  const briefById = new Map(briefs.map((brief) => [Number(brief.id), brief]))

  for (let i = 0; i < pool.sorular.length; i += 1) {
    const q = pool.sorular[i]
    const prefix = `sorular[${i}]`
    const briefId = Number(q.brief_id ?? q.id)
    const brief = briefById.get(briefId)

    if (!brief) {
      errors.push(`${prefix}: brief bulunamadı (brief_id=${briefId})`)
      continue
    }

    if (pool.havuz === 2) {
      const qId = Number(q.id)
      if (!Number.isInteger(qId) || qId < 5 || qId > 15) {
        errors.push(`${prefix}: id 5-15 aralığında olmalı`)
      }
      if (!Number.isInteger(briefId) || briefId < 5 || briefId > 15) {
        errors.push(`${prefix}: brief_id 5-15 aralığında olmalı`)
      }
    }

    if (q.format !== brief.format) {
      errors.push(`${prefix}: format brief ile uyumsuz (${q.format} !== ${brief.format})`)
    }

    const scenarioValue = q.scenario_pattern || ''
    if (!scenarioValue) {
      errors.push(`${prefix}: scenario_pattern eksik`)
    } else {
      const normalizedScenario = normalizePatternName(scenarioValue)
      const normalizedTitle = normalizePatternName(brief.scenarioPatternTitle || '')
      const normalizedId = normalizePatternName(brief.scenarioPatternId || '')
      if (normalizedScenario !== normalizedTitle && normalizedScenario !== normalizedId) {
        errors.push(`${prefix}: scenario_pattern brief ile uyumsuz`)
      }
    }

    const actualAxes = getQuestionAxes(q)
    const expectedAxes = sanitizeAxisList(brief.targetAxes)
    if (expectedAxes.length > 0) {
      const missCount = expectedAxes.filter((axis) => !actualAxes.includes(axis)).length
      if (missCount > 0) {
        errors.push(`${prefix}: hedeflenen eksenler brief ile tam uyumlu değil`)
      }
    }

    if (q.format === 'cift_kutuplu_surgu') {
      if (!Array.isArray(q.uclar) || q.uclar.length !== 2) {
        errors.push(`${prefix}: cift_kutuplu_surgu uclar alanı hatalı`)
      }
    } else {
      if (!Array.isArray(q.secenekler)) {
        errors.push(`${prefix}: seçenek listesi yok`)
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  }
}

export function validateAndNormalizePool1(raw, briefs) {
  const errors = []

  if (!raw || typeof raw !== 'object') {
    return { ok: false, data: null, errors: ['Kök obje geçersiz'] }
  }
  if (raw.error) {
    return { ok: false, data: null, errors: [`API hatası: ${raw.error}`] }
  }
  if (raw.havuz !== 1) {
    errors.push(`havuz değeri 1 olmalı, ${raw.havuz} geldi`)
  }
  if (!Array.isArray(raw.sorular)) {
    return { ok: false, data: null, errors: ['sorular array değil'] }
  }
  if (raw.sorular.length !== 4) {
    errors.push(`Tam 4 soru bekleniyor, ${raw.sorular.length} geldi`)
  }

  const validated = raw.sorular
    .slice(0, 4)
    .map((question, index) => {
      if (Array.isArray(briefs) && briefs[index]) {
        const single = validateAndNormalizeSingleQuestion(question, briefs[index], 1)
        if (!single.ok) {
          errors.push(...single.errors.map((msg) => `sorular[${index}]: ${msg}`))
          return null
        }
        return single.question
      }
      return validateQuestion(question, index, errors, ['zorla_secim', 'anlik_tepki'])
    })
    .filter(Boolean)

  if (validated.length !== 4) {
    errors.push(`Geçerli soru sayısı ${validated.length}, 4 gerekli`)
  }

  const zorlaCount = validated.filter((q) => q.format === 'zorla_secim').length
  const tepkiCount = validated.filter((q) => q.format === 'anlik_tepki').length
  if (zorlaCount !== 3 || tepkiCount !== 1) {
    errors.push(`Format dağılımı hatalı: zorla_secim=${zorlaCount}, anlik_tepki=${tepkiCount}`)
  }

  const polished = polishQuestionLanguage({ havuz: 1, sorular: validated })

  if (Array.isArray(briefs) && briefs.length > 0) {
    const briefValidation = validateQuestionsAgainstBriefs(polished, briefs)
    if (!briefValidation.ok) {
      errors.push(...briefValidation.errors)
    }
  }

  if (errors.length > 0) {
    return { ok: false, data: null, errors }
  }

  return { ok: true, data: polished, errors: [] }
}

export function validateAndNormalizePool2(raw, briefs) {
  const errors = []

  if (!raw || typeof raw !== 'object') {
    return { ok: false, data: null, errors: ['Kök obje geçersiz'] }
  }
  if (raw.error) {
    return { ok: false, data: null, errors: [`API hatası: ${raw.error}`] }
  }
  if (raw.havuz !== 2) {
    errors.push(`havuz değeri 2 olmalı, ${raw.havuz} geldi`)
  }
  if (!Array.isArray(raw.sorular)) {
    return { ok: false, data: null, errors: ['sorular array değil'] }
  }

  // Backward typo tolerance
  raw.sorular.forEach((q) => {
    if (q?.hedeflened_eksenler && !q.hedeflenen_eksenler) {
      q.hedeflenen_eksenler = q.hedeflened_eksenler
    }
  })

  if (raw.sorular.length !== 11) {
    errors.push(`Tam 11 soru bekleniyor, ${raw.sorular.length} geldi`)
  }

  const validated = raw.sorular
    .slice(0, 11)
    .map((question, index) => {
      if (Array.isArray(briefs) && briefs[index]) {
        const single = validateAndNormalizeSingleQuestion(question, briefs[index], 2)
        if (!single.ok) {
          errors.push(...single.errors.map((msg) => `sorular[${index}]: ${msg}`))
          return null
        }
        return single.question
      }
      return validateQuestion(question, index, errors, ['zorla_secim', 'anlik_tepki', 'siralama', 'cift_kutuplu_surgu'])
    })
    .filter(Boolean)

  if (validated.length !== 11) {
    errors.push(`Geçerli soru sayısı ${validated.length}, 11 gerekli`)
  }

  const counts = {
    zorla_secim: validated.filter((q) => q.format === 'zorla_secim').length,
    anlik_tepki: validated.filter((q) => q.format === 'anlik_tepki').length,
    siralama: validated.filter((q) => q.format === 'siralama').length,
    cift_kutuplu_surgu: validated.filter((q) => q.format === 'cift_kutuplu_surgu').length,
  }

  if (counts.zorla_secim !== 6 || counts.anlik_tepki !== 2 || counts.siralama !== 2 || counts.cift_kutuplu_surgu !== 1) {
    errors.push(
      `Format dağılımı hatalı: zorla_secim=${counts.zorla_secim}, anlik_tepki=${counts.anlik_tepki}, siralama=${counts.siralama}, cift_kutuplu_surgu=${counts.cift_kutuplu_surgu}`,
    )
  }

  const analiz =
    raw.havuz1_analizi && typeof raw.havuz1_analizi === 'object'
      ? raw.havuz1_analizi
      : { guclu_sinyaller: [], zayif_sinyaller: [], tutarsizlik_isaretleri: [] }

  const polished = polishQuestionLanguage({
    havuz: 2,
    havuz1_analizi: analiz,
    sorular: validated,
  })

  if (Array.isArray(briefs) && briefs.length > 0) {
    if (briefs.length !== 11) {
      errors.push(`Pool2 brief sayısı 11 olmalı, ${briefs.length} geldi`)
    }
    const briefValidation = validateQuestionsAgainstBriefs(polished, briefs)
    if (!briefValidation.ok) {
      errors.push(...briefValidation.errors)
    }
  }

  if (errors.length > 0) {
    return { ok: false, data: null, errors }
  }

  return { ok: true, data: polished, errors: [] }
}

export function createRepairPrompt(originalPrompt, badJson, errors, poolName) {
  const errorList = errors.map((error, index) => `${index + 1}. ${error}`).join('\n')
  const badOutput = typeof badJson === 'string' ? badJson : JSON.stringify(badJson, null, 2)

  return `${originalPrompt}

---

## ÖNCEKİ ÇIKTI GEÇERSİZ (${poolName})
Validasyondan geçmeyen noktalar:
${errorList}

Hatalı çıktının ilk 1200 karakteri:
${badOutput.slice(0, 1200)}

## DÜZELTME TALİMATLARI
- Aynı question brief'lerini kullan.
- Brief dışına çıkma.
- Hatalı soruları düzelt.
- Soru sayısını ve id'leri koru.
- Format dağılımını koru.
- JSON dışında hiçbir şey yazma.
- Markdown, açıklama veya ek metin yazma.
- Safe fallback üretme.
- Sadece geçerli final JSON döndür.`
}
