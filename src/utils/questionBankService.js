import questionBank from '../data/questionBank.json'
import { validateQuestionBank } from './questionBankValidator'

const BANK = Array.isArray(questionBank) ? questionBank : []
const BANK_VALIDATION = validateQuestionBank(BANK)
const AXIS_KEYS = [
  'dusunme_tarzi',
  'duygusal_durum',
  'iletisim_tarzi',
  'baski_altindaki_davranis',
  'oz_algi',
  'empati_duzeyi',
  'risk_alma_egilimi',
]
const POOL2_FORMAT_PLAN = [
  'zorla_secim',
  'zorla_secim',
  'zorla_secim',
  'zorla_secim',
  'zorla_secim',
  'zorla_secim',
  'anlik_tepki',
  'anlik_tepki',
  'siralama',
  'siralama',
  'cift_kutuplu_surgu',
]
const ROUTE_ROLE_PRIORITY = [
  'dominant_signal_probe',
  'counter_axis_test',
  'pressure_test',
  'social_context_probe',
  'self_perception_probe',
  'empathy_probe',
  'risk_probe',
  'priority_hierarchy',
  'tension_detector',
  'integration_probe',
]
const OPENING_ROUTE_ROLES = ['dominant_signal_probe', 'pressure_test', 'social_context_probe']

if (import.meta.env.DEV) {
  console.info(`[QuestionBank] Loaded ${BANK.length} questions`)
  if (BANK_VALIDATION.ok) {
    console.info('[QuestionBank] Validation OK')
  } else {
    console.error('[QuestionBank] Validation failed', BANK_VALIDATION.errors)
  }
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value))
}

function stableHash(text) {
  const str = String(text || '')
  let hash = 2166136261
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i)
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24)
  }
  return Math.abs(hash >>> 0)
}

export function mapBankQuestionToRuntimeQuestion(question, runtimePool = 2) {
  const mapped = {
    id: question.id,
    sourceNumber: question.sourceNumber,
    pool: runtimePool,
    originalPool: question.pool,
    format: question.format,
    topic: question.topic,
    routeRole: question.routeRole,
    targetAxes: Array.isArray(question.targetAxes) ? [...question.targetAxes] : [],
    secondaryAxes: Array.isArray(question.secondaryAxes) ? [...question.secondaryAxes] : [],
    depth: question.depth,
    difficulty: question.difficulty,
    tags: Array.isArray(question.tags) ? [...question.tags] : [],
    note: question.note,
    soru: question.question,
    scenario_pattern: question.topic,
  }

  if (question.format === 'cift_kutuplu_surgu') {
    mapped.uclar = Array.isArray(question.uclar) ? question.uclar.map((uc) => uc.text) : []
    mapped.questionBankUclar = Array.isArray(question.uclar) ? deepClone(question.uclar) : []
  } else {
    mapped.secenekler = Array.isArray(question.options) ? question.options.map((opt) => opt.text) : []
    mapped.questionBankOptions = Array.isArray(question.options) ? deepClone(question.options) : []
  }

  mapped.olunan_eksenler = [...mapped.targetAxes]
  mapped.hedeflenen_eksenler = [...mapped.targetAxes]

  return mapped
}

function sortBySourceNumber(items) {
  return [...items].sort((a, b) => Number(a.sourceNumber) - Number(b.sourceNumber))
}

function addScoreMap(target, incoming, evidenceCount) {
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) return
  for (const axis of AXIS_KEYS) {
    const value = incoming[axis]
    if (typeof value !== 'number' || Number.isNaN(value)) continue
    target[axis] = (target[axis] || 0) + value
    evidenceCount[axis] = (evidenceCount[axis] || 0) + 1
  }
}

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function countKey(map, key) {
  if (!key) return
  map[key] = (map[key] || 0) + 1
}

function countMany(map, values) {
  if (!Array.isArray(values)) return
  for (const value of values) {
    const key = normalizeText(value)
    if (!key) continue
    countKey(map, key)
  }
}

function sortedKeysByCount(map) {
  return Object.entries(map)
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1]
      return a[0].localeCompare(b[0], 'tr')
    })
    .map(([key]) => key)
}

function mergeAndSortUnique(values) {
  return Array.from(new Set(values.filter(Boolean)))
}

export function getSelectedScores(selectedOptionMetadata) {
  if (!selectedOptionMetadata) return null

  if (Array.isArray(selectedOptionMetadata)) {
    const merged = {}
    let hasAny = false

    for (const item of selectedOptionMetadata) {
      if (item?.scores && typeof item.scores === 'object' && !Array.isArray(item.scores)) {
        hasAny = true
        for (const axis of AXIS_KEYS) {
          const value = item.scores[axis]
          if (typeof value === 'number' && !Number.isNaN(value)) {
            merged[axis] = (merged[axis] || 0) + value
          }
        }
      }
    }

    return hasAny ? merged : null
  }

  if (selectedOptionMetadata?.activeScores && typeof selectedOptionMetadata.activeScores === 'object') {
    return selectedOptionMetadata.activeScores
  }
  if (selectedOptionMetadata?.scores && typeof selectedOptionMetadata.scores === 'object') {
    return selectedOptionMetadata.scores
  }

  return null
}

export function getSelectedBehaviorTags(selectedOptionMetadata) {
  if (!selectedOptionMetadata) return []

  if (Array.isArray(selectedOptionMetadata)) {
    const tags = selectedOptionMetadata.flatMap((item) =>
      Array.isArray(item?.behaviorTags) ? item.behaviorTags : [],
    )
    return mergeAndSortUnique(tags)
  }

  if (Array.isArray(selectedOptionMetadata?.activeBehaviorTags)) {
    return mergeAndSortUnique(selectedOptionMetadata.activeBehaviorTags)
  }

  if (Array.isArray(selectedOptionMetadata?.behaviorTags)) {
    return mergeAndSortUnique(selectedOptionMetadata.behaviorTags)
  }

  return []
}

export function getSelectedNextTopics(selectedOptionMetadata) {
  if (!selectedOptionMetadata) return []

  if (Array.isArray(selectedOptionMetadata)) {
    const topics = selectedOptionMetadata.flatMap((item) =>
      Array.isArray(item?.nextTopics) ? item.nextTopics : [],
    )
    return mergeAndSortUnique(topics)
  }

  if (Array.isArray(selectedOptionMetadata?.nextTopics)) {
    return mergeAndSortUnique(selectedOptionMetadata.nextTopics)
  }

  return []
}

export function buildAdaptiveStateFromAnswers(answers) {
  const list = Array.isArray(answers) ? answers : []
  const axisScores = {}
  const axisEvidenceCount = {}
  const behaviorTagCounts = {}
  const nextTopicCounts = {}
  const dominantFaceSignals = {}
  const faceAnswerUyumCounts = {}
  const answeredQuestionIds = []
  const answeredTopics = []
  const routeRoles = []
  const reactionTimes = []
  let answerChangeCount = 0

  for (const answer of list) {
    if (!answer || typeof answer !== 'object') continue

    const questionId = normalizeText(answer.soruId)
    if (questionId) answeredQuestionIds.push(questionId)

    const topic = normalizeText(answer?.questionMetadata?.topic)
    if (topic) answeredTopics.push(topic)

    const routeRole = normalizeText(answer?.questionMetadata?.routeRole)
    if (routeRole) routeRoles.push(routeRole)

    const scores = getSelectedScores(answer.selectedOptionMetadata)
    addScoreMap(axisScores, scores, axisEvidenceCount)

    const behaviorTags = getSelectedBehaviorTags(answer.selectedOptionMetadata)
    countMany(behaviorTagCounts, behaviorTags)

    const nextTopics = getSelectedNextTopics(answer.selectedOptionMetadata)
    countMany(nextTopicCounts, nextTopics)

    const tepkiSuresi = answer?.sinyalVerisi?.tepki_suresi
    if (typeof tepkiSuresi === 'number' && !Number.isNaN(tepkiSuresi) && tepkiSuresi >= 0) {
      reactionTimes.push(tepkiSuresi)
    }

    if (answer?.sinyalVerisi?.cevap_degistirme === true) {
      answerChangeCount += 1
    }

    const face = normalizeText(answer?.sinyalVerisi?.yuz_ifadesi)
    if (face) countKey(dominantFaceSignals, face)

    const uyum = normalizeText(answer?.sinyalVerisi?.yuz_cevap_uyumu)
    if (uyum) countKey(faceAnswerUyumCounts, uyum)
  }

  const averageReactionMs = reactionTimes.length
    ? Math.round(reactionTimes.reduce((acc, value) => acc + value, 0) / reactionTimes.length)
    : null

  return {
    axisScores,
    axisEvidenceCount,
    behaviorTags: sortedKeysByCount(behaviorTagCounts),
    behaviorTagCounts,
    nextTopicHints: sortedKeysByCount(nextTopicCounts),
    nextTopicCounts,
    answeredQuestionIds: mergeAndSortUnique(answeredQuestionIds),
    answeredTopics: mergeAndSortUnique(answeredTopics),
    routeRoles: mergeAndSortUnique(routeRoles),
    signalSummary: {
      averageReactionMs,
      answerChangeCount,
      dominantFaceSignals,
      faceAnswerUyumCounts,
    },
  }
}

function toTopicCountMap(topics = []) {
  const map = {}
  countMany(map, topics)
  return map
}

function createCountMap() {
  return {}
}

function axisNeedWeight(axis, evidenceCount = {}) {
  const value = evidenceCount?.[axis] || 0
  if (value <= 0) return 3.2
  if (value === 1) return 2.2
  if (value === 2) return 1.2
  return 0.4
}

function getLeastMeasuredAxes(axisEvidenceCount = {}) {
  return [...AXIS_KEYS].sort((a, b) => {
    const diff = (axisEvidenceCount[a] || 0) - (axisEvidenceCount[b] || 0)
    if (diff !== 0) return diff
    return a.localeCompare(b, 'tr')
  })
}

function buildPool2Analysis(adaptiveState) {
  const strongestBehavior = adaptiveState.behaviorTags.slice(0, 4)
  const strongestTopics = adaptiveState.nextTopicHints.slice(0, 4)
  const uyumsuzCount = adaptiveState.signalSummary.faceAnswerUyumCounts.uyumsuz || 0
  const changingCount = adaptiveState.signalSummary.answerChangeCount || 0
  const tutarsizlik = []

  if (uyumsuzCount > 0) tutarsizlik.push(`yuz_cevap_uyumu_uyumsuz:${uyumsuzCount}`)
  if (changingCount > 0) tutarsizlik.push(`cevap_degistirme:${changingCount}`)

  return {
    guclu_sinyaller: strongestBehavior.length ? strongestBehavior : strongestTopics,
    zayif_sinyaller: getLeastMeasuredAxes(adaptiveState.axisEvidenceCount).slice(0, 4),
    tutarsizlik_isaretleri: tutarsizlik.length ? tutarsizlik : ['belirgin_tutarsizlik_yok'],
  }
}

function candidateScore({
  question,
  requestedFormat,
  slotIndex,
  adaptiveState,
  topicCounts,
  routeRoleCounts,
  depthCounts,
  formatCounts,
  preferredDepthBySlot,
  mode = 'ideal',
}) {
  const penaltyScale = mode === 'relaxed' ? 0.45 : mode === 'format_relaxed' ? 0.65 : 1
  const formatPenaltyScale = mode === 'format_relaxed' ? 1 : 0
  let score = 0
  const targetAxes = Array.isArray(question.targetAxes) ? question.targetAxes : []
  const nextTopicHintCount = adaptiveState.nextTopicCounts?.[question.topic] || 0
  const topicRepeat = topicCounts[question.topic] || 0
  const routeRepeat = routeRoleCounts[question.routeRole] || 0
  const preferredDepth = preferredDepthBySlot[slotIndex]
  const currentDepthCount = depthCounts[question.depth] || 0
  const selectedFormatCount = formatCounts?.[question.format] || 0

  score += nextTopicHintCount * 4

  for (const axis of targetAxes) {
    score += axisNeedWeight(axis, adaptiveState.axisEvidenceCount)
  }

  if (targetAxes.length === 0) score -= 3

  if (topicRepeat === 0) score += 2
  if (topicRepeat >= 1) score -= topicRepeat * 2.5 * penaltyScale

  if (routeRepeat === 0) score += 1.8
  if (routeRepeat >= 1) score -= routeRepeat * 0.9 * penaltyScale

  if (ROUTE_ROLE_PRIORITY.includes(question.routeRole)) score += 0.8
  if (slotIndex < 3 && OPENING_ROUTE_ROLES.includes(question.routeRole)) score += 1.2

  if (question.depth === preferredDepth) score += 2.2
  else if (Math.abs((question.depth || 0) - preferredDepth) === 1) score += 0.8 * penaltyScale
  else score -= 1 * penaltyScale

  if (question.depth === 3 && slotIndex < 3) score -= 2.8 * penaltyScale

  if (currentDepthCount >= 3 && question.depth === 3) score -= 3 * penaltyScale
  if (currentDepthCount >= 5 && question.depth === 2) score -= 1.5 * penaltyScale

  const tagMatches = (question.tags || []).filter((tag) =>
    Object.prototype.hasOwnProperty.call(adaptiveState.behaviorTagCounts, tag),
  ).length
  score += tagMatches * 0.6

  if (question.format === requestedFormat) score += 1.2
  if (question.format !== requestedFormat) score -= 1.5 * formatPenaltyScale

  if (selectedFormatCount === 0) score += 0.3

  return score
}

function selectBestPool2Candidate({
  format,
  slotIndex,
  pool2Bank,
  selected,
  usedQuestionIds,
  usedSourceNumbers,
  answeredQuestionIds,
  adaptiveState,
  formatCounts,
  topicCounts,
  routeRoleCounts,
  depthCounts,
  preferredDepthBySlot,
}) {
  const selectedIds = usedQuestionIds instanceof Set
    ? usedQuestionIds
    : new Set(selected.map((item) => item?.question?.id).filter(Boolean))
  const answeredIdSet = answeredQuestionIds instanceof Set ? answeredQuestionIds : new Set(answeredQuestionIds || [])

  const rankCandidates = (candidates, mode) =>
    candidates
      .map((question) => ({
        question,
        score: candidateScore({
          question,
          requestedFormat: format,
          slotIndex,
          adaptiveState,
          topicCounts,
          routeRoleCounts,
          depthCounts,
          formatCounts,
          preferredDepthBySlot,
          mode,
        }),
      }))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score
        return Number(a.question.sourceNumber) - Number(b.question.sourceNumber)
      })

  const level1 = pool2Bank.filter((q) => (
    q.format === format &&
    !selectedIds.has(q.id) &&
    !usedSourceNumbers.has(q.sourceNumber) &&
    !answeredIdSet.has(q.id)
  ))
  if (level1.length > 0) {
    return {
      question: rankCandidates(level1, 'ideal')[0].question,
      fallbackLevel: 1,
      repeated: false,
      repeatReason: null,
    }
  }

  const level2 = pool2Bank.filter((q) => (
    q.format === format &&
    !selectedIds.has(q.id) &&
    !usedSourceNumbers.has(q.sourceNumber) &&
    !answeredIdSet.has(q.id)
  ))
  if (level2.length > 0) {
    return {
      question: rankCandidates(level2, 'relaxed')[0].question,
      fallbackLevel: 2,
      repeated: false,
      repeatReason: null,
    }
  }

  const level3 = pool2Bank.filter((q) => (
    !selectedIds.has(q.id) &&
    !usedSourceNumbers.has(q.sourceNumber) &&
    !answeredIdSet.has(q.id)
  ))
  if (level3.length > 0) {
    return {
      question: rankCandidates(level3, 'format_relaxed')[0].question,
      fallbackLevel: 3,
      repeated: false,
      repeatReason: null,
    }
  }

  const level4SourceRelaxed = pool2Bank.filter((q) => (
    q.format === format &&
    !answeredIdSet.has(q.id) &&
    !selectedIds.has(q.id)
  ))
  if (level4SourceRelaxed.length > 0) {
    return {
      question: rankCandidates(level4SourceRelaxed, 'format_relaxed')[0].question,
      fallbackLevel: 4,
      repeated: true,
      repeatReason: 'source_number_repeat_required',
    }
  }

  const level4FormatExhausted = pool2Bank.filter((q) => (
    !answeredIdSet.has(q.id) &&
    !selectedIds.has(q.id)
  ))
  if (level4FormatExhausted.length > 0) {
    return {
      question: rankCandidates(level4FormatExhausted, 'format_relaxed')[0].question,
      fallbackLevel: 4,
      repeated: true,
      repeatReason: 'format_pool_exhausted',
    }
  }

  const repeatedPool = selected
    .map((entry) => entry.question)
    .filter((question) => question && !answeredIdSet.has(question.id))

  if (repeatedPool.length > 0) {
    const repeatedCandidate = rankCandidates(repeatedPool, 'format_relaxed')[0]?.question || repeatedPool[0]
    return {
      question: repeatedCandidate,
      fallbackLevel: 4,
      repeated: true,
      repeatReason: 'question_repeat_required',
    }
  }

  return {
    question: null,
    fallbackLevel: null,
    repeated: false,
    repeatReason: 'no_candidate',
  }
}

export function selectPool2QuestionsFromBank(havuz1Data) {
  const adaptiveState = buildAdaptiveStateFromAnswers(havuz1Data)
  const pool2Bank = sortBySourceNumber(BANK.filter((question) => question.pool === 2))

  const answeredQuestionIds = new Set(adaptiveState.answeredQuestionIds)
  const usedQuestionIds = new Set()
  const usedSourceNumbers = new Set(
    (Array.isArray(havuz1Data) ? havuz1Data : [])
      .map((answer) => answer?.questionMetadata?.sourceNumber)
      .filter((value) => Number.isInteger(value)),
  )

  const selected = []
  const formatCounts = createCountMap()
  const topicCounts = toTopicCountMap(adaptiveState.answeredTopics)
  const routeRoleCounts = createCountMap()
  const depthCounts = createCountMap()
  const preferredDepthBySlot = [1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 2]
  const fallbackLevelCounts = createCountMap()
  let repeatedCount = 0

  for (let slotIndex = 0; slotIndex < POOL2_FORMAT_PLAN.length; slotIndex += 1) {
    const format = POOL2_FORMAT_PLAN[slotIndex]
    const selectedCandidate = selectBestPool2Candidate({
      format,
      slotIndex,
      pool2Bank,
      selected,
      usedQuestionIds,
      usedSourceNumbers,
      answeredQuestionIds,
      adaptiveState,
      formatCounts,
      topicCounts,
      routeRoleCounts,
      depthCounts,
      preferredDepthBySlot,
    })

    if (!selectedCandidate?.question) break

    const chosen = selectedCandidate.question
    const selectionMeta = {
      slotIndex,
      requestedFormat: format,
      fallbackLevel: selectedCandidate.fallbackLevel,
      repeated: Boolean(selectedCandidate.repeated),
      repeatReason: selectedCandidate.repeatReason || null,
    }
    selected.push({
      question: chosen,
      selectionMeta,
    })

    usedQuestionIds.add(chosen.id)
    usedSourceNumbers.add(chosen.sourceNumber)
    if (selectedCandidate.repeated) {
      repeatedCount += 1
    }

    if (selectedCandidate.fallbackLevel != null) {
      countKey(fallbackLevelCounts, String(selectedCandidate.fallbackLevel))
    }
    countKey(formatCounts, chosen.format)
    countKey(topicCounts, chosen.topic)
    countKey(routeRoleCounts, chosen.routeRole)
    countKey(depthCounts, chosen.depth)
  }

  while (selected.length < 11) {
    const slotIndex = selected.length
    const format = POOL2_FORMAT_PLAN[slotIndex] || 'zorla_secim'
    const selectedCandidate = selectBestPool2Candidate({
      format,
      slotIndex,
      pool2Bank,
      selected,
      usedQuestionIds,
      usedSourceNumbers,
      answeredQuestionIds,
      adaptiveState,
      formatCounts,
      topicCounts,
      routeRoleCounts,
      depthCounts,
      preferredDepthBySlot,
    })
    if (!selectedCandidate?.question) break

    const chosen = selectedCandidate.question
    const selectionMeta = {
      slotIndex,
      requestedFormat: format,
      fallbackLevel: selectedCandidate.fallbackLevel,
      repeated: Boolean(selectedCandidate.repeated),
      repeatReason: selectedCandidate.repeatReason || null,
    }
    selected.push({
      question: chosen,
      selectionMeta,
    })
    usedQuestionIds.add(chosen.id)
    usedSourceNumbers.add(chosen.sourceNumber)
    if (selectedCandidate.repeated) repeatedCount += 1
    if (selectedCandidate.fallbackLevel != null) {
      countKey(fallbackLevelCounts, String(selectedCandidate.fallbackLevel))
    }
    countKey(formatCounts, chosen.format)
    countKey(topicCounts, chosen.topic)
    countKey(routeRoleCounts, chosen.routeRole)
    countKey(depthCounts, chosen.depth)
  }

  const runtimeQuestions = selected.slice(0, 11).map((entry) => ({
    ...mapBankQuestionToRuntimeQuestion(entry.question, 2),
    selectionMeta: entry.selectionMeta,
  }))

  if (import.meta.env.DEV) {
    console.info('[Pool2] Selected route', {
      count: runtimeQuestions.length,
      sourceNumbers: runtimeQuestions.map((item) => item.sourceNumber),
      topics: runtimeQuestions.map((item) => item.topic),
      formats: runtimeQuestions.map((item) => item.format),
      fallbackLevelCounts,
      repeatedCount,
    })
    if (repeatedCount > 0) {
      console.warn('[Pool2] Controlled repeat used', {
        repeatedCount,
        repeatedItems: runtimeQuestions
          .filter((item) => item.selectionMeta?.repeated)
          .map((item) => ({
            slotIndex: item.selectionMeta.slotIndex,
            requestedFormat: item.selectionMeta.requestedFormat,
            sourceNumber: item.sourceNumber,
            topic: item.topic,
            repeatReason: item.selectionMeta.repeatReason,
          })),
      })
    }
  }

  const selectionMetaList = runtimeQuestions.map((item) => item.selectionMeta)
  const routeSummary = {
    formatPlan: [...POOL2_FORMAT_PLAN],
    byFormat: runtimeQuestions.reduce((acc, item) => {
      const key = item.format
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {}),
    topics: runtimeQuestions.map((item) => item.topic),
    routeRoles: runtimeQuestions.map((item) => item.routeRole),
    depths: runtimeQuestions.map((item) => item.depth),
    fallbackLevelCounts,
    repeatedCount,
    selectionMetaList,
  }

  if (runtimeQuestions.length !== 11) {
    return {
      error: 'POOL2_SELECTION_INCOMPLETE',
      details: 'Pool2 için 11 soru tamamlanamadı',
      selectedCount: runtimeQuestions.length,
      havuz1_analizi: buildPool2Analysis(adaptiveState),
      adaptiveState,
      routeSummary,
      sorular: runtimeQuestions,
    }
  }

  return {
    havuz: 2,
    havuz1_analizi: buildPool2Analysis(adaptiveState),
    adaptiveState,
    routeSummary,
    sorular: runtimeQuestions,
  }
}

export function getAllQuestions() {
  return deepClone(BANK)
}

export function getQuestionsByPool(pool) {
  return deepClone(BANK.filter((question) => question.pool === pool))
}

export function getQuestionsByFormat(format) {
  return deepClone(BANK.filter((question) => question.format === format))
}

export function getQuestionsByTopic(topic) {
  return deepClone(BANK.filter((question) => question.topic === topic))
}

export function getQuestionBankValidation() {
  return deepClone(BANK_VALIDATION)
}

export function selectPool1Questions({ cinsiyet = '', yasAraligi = '', sessionSeed = '' } = {}) {
  const seedText = `${cinsiyet || ''}-${yasAraligi || ''}-${sessionSeed || ''}`

  const slots = [
    {
      name: 'slot_1_belirsizlik',
      topics: [
        'belirsizlikte_ilk_hamle',
        'karar_oncesi_sinyal_toplama',
        'yeni_firsata_yaklasim',
      ],
      preferredFormat: 'zorla_secim',
    },
    {
      name: 'slot_2_sosyal_temas',
      topics: [
        'gozlemci_kalma_mi_katilim_mi',
        'sosyal_risk_alma',
        'grup_icinde_gorunur_olma',
        'bilinmeyen_ortamda_konumlanma',
      ],
      preferredFormat: 'zorla_secim',
    },
    {
      name: 'slot_3_oz_algi',
      topics: [
        'beklenmeyen_geri_bildirim',
        'basariyi_sahiplenme',
        'deger_gorme_ihtiyaci',
        'kendini_acma_esigi',
      ],
      preferredFormat: 'zorla_secim',
    },
    {
      name: 'slot_4_baski',
      topics: [
        'hizli_karar_baskisi',
        'kontrol_kaybi_ani',
        'plan_bozuldugunda_esneklik',
        'oncelik_catismasi',
      ],
      preferredFormat: 'anlik_tepki',
    },
  ]

  const usedIds = new Set()
  const usedSourceNumbers = new Set()
  const selected = []

  const getAvailable = (list) =>
    list.filter((q) => !usedIds.has(q.id) && !usedSourceNumbers.has(q.sourceNumber))

  const pickWithRotation = (candidates, slotName) => {
    if (!Array.isArray(candidates) || candidates.length === 0) return null
    const ordered = sortBySourceNumber(candidates)
    const offset = stableHash(`${seedText}-${slotName}`) % ordered.length
    for (let i = 0; i < ordered.length; i += 1) {
      const candidate = ordered[(offset + i) % ordered.length]
      if (!usedIds.has(candidate.id) && !usedSourceNumbers.has(candidate.sourceNumber)) {
        return candidate
      }
    }
    return null
  }

  for (const slot of slots) {
    const topicSet = new Set(slot.topics)
    const topicCandidates = getAvailable(BANK.filter((q) => topicSet.has(q.topic)))
    const preferredCandidates = topicCandidates.filter((q) => q.format === slot.preferredFormat)

    let picked =
      pickWithRotation(preferredCandidates, `${slot.name}-preferred`) ||
      pickWithRotation(topicCandidates, `${slot.name}-topic`) ||
      pickWithRotation(
        getAvailable(BANK.filter((q) => q.format === slot.preferredFormat)),
        `${slot.name}-format-fallback`,
      ) ||
      pickWithRotation(getAvailable(BANK), `${slot.name}-global-fallback`)

    if (picked) {
      usedIds.add(picked.id)
      usedSourceNumbers.add(picked.sourceNumber)
      selected.push(picked)
    }
  }

  while (selected.length < 4) {
    const fallback = pickWithRotation(getAvailable(BANK), `final-fill-${selected.length + 1}`)
    if (!fallback) break
    usedIds.add(fallback.id)
    usedSourceNumbers.add(fallback.sourceNumber)
    selected.push(fallback)
  }

  const runtimeQuestions = selected
    .slice(0, 4)
    .map((question) => mapBankQuestionToRuntimeQuestion(question, 1))

  if (import.meta.env.DEV) {
    console.info('[Pool1] Selected questions', {
      sourceNumbers: runtimeQuestions.map((item) => item.sourceNumber),
      topics: runtimeQuestions.map((item) => item.topic),
      formats: runtimeQuestions.map((item) => item.format),
    })
  }

  return runtimeQuestions
}
