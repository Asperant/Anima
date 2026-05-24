const FALLBACK_AVERAGES = {
  dusunme_tarzi: 0.6,
  duygusal_durum: 0.5,
  iletisim_tarzi: 0.7,
  baski_altindaki_davranis: 0.4,
  oz_algi: 0.5,
  empati_duzeyi: 0.6,
  risk_alma_egilimi: 0.5,
}

export const SCORE_KEYS = [
  'dusunme_tarzi',
  'duygusal_durum',
  'iletisim_tarzi',
  'baski_altindaki_davranis',
  'oz_algi',
  'empati_duzeyi',
  'risk_alma_egilimi',
]

export const AXIS_CONFIG = [
  {
    key: 'dusunme_tarzi',
    label: 'Düşünme Tarzı',
    shortLabel: 'Düşünme',
    lowLabel: 'Daha sezgisel',
    highLabel: 'Daha analitik',
    description: 'Karar verirken sezgi ve analiz dengesini gösterir.',
  },
  {
    key: 'duygusal_durum',
    label: 'Duygusal Durum',
    shortLabel: 'Duygu',
    lowLabel: 'Daha içe dönük',
    highLabel: 'Daha açık',
    description: 'Test sırasındaki genel duygu açıklığını gösterir.',
  },
  {
    key: 'iletisim_tarzi',
    label: 'İletişim Tarzı',
    shortLabel: 'İletişim',
    lowLabel: 'Daha gözlemci',
    highLabel: 'Daha doğrudan',
    description: 'Kendini ifade etme ve temas kurma biçimini gösterir.',
  },
  {
    key: 'baski_altindaki_davranis',
    label: 'Baskı Altındaki Davranış',
    shortLabel: 'Baskı',
    lowLabel: 'Daha bekleyen',
    highLabel: 'Daha harekete geçen',
    description: 'Belirsizlik veya baskıda nasıl ilerlediğini gösterir.',
  },
  {
    key: 'oz_algi',
    label: 'Öz Algı',
    shortLabel: 'Öz Algı',
    lowLabel: 'Daha sorgulayıcı',
    highLabel: 'Daha net',
    description: 'Kendini değerlendirme biçimindeki netliği gösterir.',
  },
  {
    key: 'empati_duzeyi',
    label: 'Empati Düzeyi',
    shortLabel: 'Empati',
    lowLabel: 'Daha mesafeli',
    highLabel: 'Daha kapsayıcı',
    description: 'Başkalarının bakış açısını hesaba katma eğilimini gösterir.',
  },
  {
    key: 'risk_alma_egilimi',
    label: 'Risk Alma Eğilimi',
    shortLabel: 'Risk',
    lowLabel: 'Daha temkinli',
    highLabel: 'Daha cesur',
    description: 'Belirsiz durumlarda adım atma isteğini gösterir.',
  },
]

const RANK_WEIGHTS = {
  1: 1,
  2: 0.75,
  3: 0.5,
  4: 0.25,
}

function round(value, digits = 2) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function normalizeText(value) {
  if (typeof value !== 'string') return ''
  return value.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase()
}

function toNumber(value, fallback = 0.52) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function clampToRange(value, min = 0.05, max = 0.95) {
  return Math.max(min, Math.min(max, value))
}

function getRankWeight(rank, index) {
  const resolvedRank = Number.isFinite(Number(rank)) ? Number(rank) : index + 1
  return RANK_WEIGHTS[resolvedRank] || 0.25
}

function flattenAnswers(tumVeri) {
  const answers = []
  if (Array.isArray(tumVeri?.havuz1)) answers.push(...tumVeri.havuz1)
  if (Array.isArray(tumVeri?.havuz2)) answers.push(...tumVeri.havuz2)
  return answers
}

function incrementCount(map, key, amount = 1) {
  if (!key) return
  map[key] = (map[key] || 0) + amount
}

function sortCountEntries(map, limit = 8) {
  return Object.entries(map)
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1]
      return a[0].localeCompare(b[0], 'tr')
    })
    .slice(0, limit)
    .map(([key, count]) => ({ key, count }))
}

function getDominantSignalTone(signalSummary) {
  const emotionTrendCounts = signalSummary?.emotionTrendCounts || {}
  const dominantFaceSignals = signalSummary?.dominantFaceSignals || {}

  const dalgali = emotionTrendCounts.dalgali || 0
  const artan = emotionTrendCounts.artan || 0
  const azalan = emotionTrendCounts.azalan || 0
  const stabil = emotionTrendCounts.stabil || 0
  const totalTrend = dalgali + artan + azalan + stabil

  if (totalTrend > 0 && dalgali / totalTrend >= 0.35) return 'hareketli'
  if (totalTrend > 0 && stabil / totalTrend >= 0.5) return 'sakin'

  const mutlu = dominantFaceSignals.Mutlu || 0
  const notr = dominantFaceSignals.Notr || 0
  const uzgun = dominantFaceSignals.Uzgun || 0
  const korkmus = dominantFaceSignals.Korkmus || 0
  const kizgin = dominantFaceSignals.Kizgin || 0
  const igrenmis = dominantFaceSignals.Igrenmis || 0
  const totalFace = mutlu + notr + uzgun + korkmus + kizgin + igrenmis

  if (totalFace === 0) return 'belirsiz'
  if (mutlu + notr > uzgun + korkmus + kizgin + igrenmis) return 'sakin'
  if (uzgun + korkmus + kizgin + igrenmis > mutlu + notr) return 'hareketli'
  return 'karışık'
}

function getAverageReactionLabel(averageReactionMs) {
  if (typeof averageReactionMs !== 'number') return 'belirsiz'
  if (averageReactionMs < 1500) return 'hızlı'
  if (averageReactionMs <= 4500) return 'dengeli'
  return 'düşünerek'
}

function getAnswerChangeLevel(answerChangeCount, totalAnswers) {
  if (!totalAnswers) return 'belirsiz'
  const ratio = answerChangeCount / totalAnswers
  if (ratio >= 0.35) return 'yüksek'
  if (ratio >= 0.18) return 'orta'
  return 'düşük'
}

function getFaceAnswerConsistency(faceAnswerUyum, totalAnswers) {
  if (!totalAnswers) return 'belirsiz'
  const uyumsuz = faceAnswerUyum?.uyumsuz || 0
  const ratio = uyumsuz / totalAnswers
  if (ratio <= 0.1) return 'genelde uyumlu'
  return 'yer yer farklı'
}

export function clampScore(value, fallback = 0.52) {
  const num = toNumber(value, fallback)
  return round(Math.max(0.18, Math.min(0.86, num)))
}

export function getSelectedScores(selectedOptionMetadata) {
  if (!selectedOptionMetadata) return {}

  if (Array.isArray(selectedOptionMetadata)) {
    const weightedSums = {}
    const weightedCounts = {}

    selectedOptionMetadata.forEach((item, index) => {
      const scores = item?.scores
      if (!scores || typeof scores !== 'object' || Array.isArray(scores)) return

      const weight = getRankWeight(item?.rank, index)
      for (const axis of SCORE_KEYS) {
        const value = scores[axis]
        if (typeof value !== 'number' || Number.isNaN(value)) continue
        weightedSums[axis] = (weightedSums[axis] || 0) + value * weight
        weightedCounts[axis] = (weightedCounts[axis] || 0) + weight
      }
    })

    return SCORE_KEYS.reduce((acc, axis) => {
      if (weightedCounts[axis] > 0) {
        acc[axis] = weightedSums[axis] / weightedCounts[axis]
      }
      return acc
    }, {})
  }

  const source =
    selectedOptionMetadata?.activeScores && typeof selectedOptionMetadata.activeScores === 'object'
      ? selectedOptionMetadata.activeScores
      : selectedOptionMetadata?.scores

  if (!source || typeof source !== 'object' || Array.isArray(source)) return {}

  return SCORE_KEYS.reduce((acc, axis) => {
    const value = source[axis]
    if (typeof value === 'number' && !Number.isNaN(value)) {
      acc[axis] = value
    }
    return acc
  }, {})
}

export function getSelectedBehaviorTags(selectedOptionMetadata) {
  if (!selectedOptionMetadata) return []

  if (Array.isArray(selectedOptionMetadata)) {
    const weightedTags = []
    selectedOptionMetadata.forEach((item, index) => {
      const tags = Array.isArray(item?.behaviorTags) ? item.behaviorTags : []
      const weight = getRankWeight(item?.rank, index)
      const repeats = weight >= 1 ? 3 : weight >= 0.75 ? 2 : 1
      tags.forEach((tag) => {
        for (let i = 0; i < repeats; i += 1) weightedTags.push(tag)
      })
    })
    return weightedTags
  }

  if (Array.isArray(selectedOptionMetadata?.activeBehaviorTags)) {
    return selectedOptionMetadata.activeBehaviorTags
  }
  if (Array.isArray(selectedOptionMetadata?.behaviorTags)) {
    return selectedOptionMetadata.behaviorTags
  }
  return []
}

export function getSelectedNextTopics(selectedOptionMetadata) {
  if (!selectedOptionMetadata) return []

  if (Array.isArray(selectedOptionMetadata)) {
    return selectedOptionMetadata.flatMap((item) =>
      Array.isArray(item?.nextTopics) ? item.nextTopics : [],
    )
  }

  if (Array.isArray(selectedOptionMetadata?.nextTopics)) {
    return selectedOptionMetadata.nextTopics
  }
  return []
}

export function collectAnswerEvidence(answers) {
  const list = Array.isArray(answers) ? answers : []
  const axisScoreTotals = {}
  const axisEvidenceCount = {}
  const behaviorTagCounts = {}
  const nextTopicCounts = {}

  list.forEach((answer) => {
    const scores = getSelectedScores(answer?.selectedOptionMetadata)
    for (const axis of SCORE_KEYS) {
      const value = scores[axis]
      if (typeof value !== 'number' || Number.isNaN(value)) continue
      axisScoreTotals[axis] = (axisScoreTotals[axis] || 0) + value
      axisEvidenceCount[axis] = (axisEvidenceCount[axis] || 0) + 1
    }

    const behaviorTags = getSelectedBehaviorTags(answer?.selectedOptionMetadata)
    behaviorTags.forEach((tag) => incrementCount(behaviorTagCounts, normalizeText(tag)))

    const nextTopics = getSelectedNextTopics(answer?.selectedOptionMetadata)
    nextTopics.forEach((topic) => incrementCount(nextTopicCounts, normalizeText(topic)))
  })

  return {
    axisScoreTotals,
    axisEvidenceCount,
    behaviorTagCounts,
    nextTopicCounts,
  }
}

export function buildBehaviorTagSummary(answers) {
  const list = Array.isArray(answers) ? answers : []
  const tagCounts = {}

  list.forEach((answer) => {
    const tags = getSelectedBehaviorTags(answer?.selectedOptionMetadata)
    tags.forEach((tag) => incrementCount(tagCounts, normalizeText(tag)))
  })

  return {
    topTags: sortCountEntries(tagCounts, 8).map((entry) => ({
      tag: entry.key,
      count: entry.count,
    })),
    tagCounts,
  }
}

export function buildSignalSummary(answers) {
  const list = Array.isArray(answers) ? answers : []
  const reactionTimes = []
  let fastAnswerCount = 0
  let slowAnswerCount = 0
  let answerChangeCount = 0
  const dominantFaceSignals = {}
  const emotionTrendCounts = {}
  const faceAnswerUyum = {
    uyumlu: 0,
    uyumsuz: 0,
  }

  list.forEach((answer) => {
    const signal = answer?.sinyalVerisi || {}
    const reaction = signal.tepki_suresi
    if (typeof reaction === 'number' && Number.isFinite(reaction) && reaction >= 0) {
      reactionTimes.push(reaction)
      if (reaction < 1500) fastAnswerCount += 1
      if (reaction > 7000) slowAnswerCount += 1
    }

    if (signal.cevap_degistirme === true) answerChangeCount += 1

    const uyum = normalizeText(signal.yuz_cevap_uyumu)
    if (uyum === 'uyumlu') faceAnswerUyum.uyumlu += 1
    if (uyum === 'uyumsuz') faceAnswerUyum.uyumsuz += 1

    const face = typeof signal.yuz_ifadesi === 'string' ? signal.yuz_ifadesi.trim() : ''
    if (face) incrementCount(dominantFaceSignals, face)

    const trend = normalizeText(signal.duygu_seyri)
    if (trend) incrementCount(emotionTrendCounts, trend)
  })

  const averageReactionMs = reactionTimes.length
    ? Math.round(reactionTimes.reduce((sum, value) => sum + value, 0) / reactionTimes.length)
    : null

  return {
    averageReactionMs,
    fastAnswerCount,
    slowAnswerCount,
    answerChangeCount,
    faceAnswerUyum,
    dominantFaceSignals,
    emotionTrendCounts,
  }
}

export function buildTopicSummary(answers) {
  const list = Array.isArray(answers) ? answers : []
  const answeredTopics = {}
  const nextTopicCounts = {}

  list.forEach((answer) => {
    const topic = normalizeText(answer?.questionMetadata?.topic)
    if (topic) incrementCount(answeredTopics, topic)

    const nextTopics = getSelectedNextTopics(answer?.selectedOptionMetadata)
    nextTopics.forEach((nextTopic) => incrementCount(nextTopicCounts, normalizeText(nextTopic)))
  })

  const dominantTopics = sortCountEntries(answeredTopics, 8).map((entry) => ({
    topic: entry.key,
    count: entry.count,
  }))

  return {
    answeredTopics,
    nextTopicCounts,
    dominantTopics,
  }
}

export function buildRouteMetaSummary(pool2RouteMeta) {
  return {
    hasRouteMeta: Boolean(pool2RouteMeta),
    adaptiveState: pool2RouteMeta?.adaptiveState || null,
    routeSummary: pool2RouteMeta?.routeSummary || null,
    havuz1Analizi: pool2RouteMeta?.havuz1_analizi || null,
  }
}

export function deriveScoresFromAnswers(tumVeri) {
  const answers = flattenAnswers(tumVeri)
  const evidence = collectAnswerEvidence(answers)

  return SCORE_KEYS.reduce((acc, axis) => {
    const count = evidence.axisEvidenceCount[axis] || 0
    if (count === 0) {
      acc[axis] = round(0.5, 3)
      return acc
    }

    const averageContribution = (evidence.axisScoreTotals[axis] || 0) / count
    const normalized = clampToRange(0.5 + averageContribution, 0.05, 0.95)
    acc[axis] = round(normalized, 3)
    return acc
  }, {})
}

export function normalizeAverageContext(averageContext) {
  const hasCanonicalAverages =
    averageContext &&
    typeof averageContext === 'object' &&
    averageContext.averages &&
    typeof averageContext.averages === 'object'

  const source = hasCanonicalAverages ? averageContext.averages : averageContext
  const averages = SCORE_KEYS.reduce((acc, key) => {
    const value = source?.[key]
    if (typeof value === 'number' && Number.isFinite(value)) {
      acc[key] = clampScore(value)
    } else {
      acc[key] = FALLBACK_AVERAGES[key]
    }
    return acc
  }, {})

  const userCount =
    typeof averageContext?.userCount === 'number' && Number.isFinite(averageContext.userCount)
      ? averageContext.userCount
      : 0

  const isAboveThreshold =
    typeof averageContext?.isAboveThreshold === 'boolean'
      ? averageContext.isAboveThreshold
      : false

  return {
    averages,
    userCount,
    isAboveThreshold,
  }
}

export function buildChartRows({ scores, averageContext }) {
  const normalizedAverage = normalizeAverageContext(averageContext)

  return AXIS_CONFIG.map((axis) => {
    const userScore = clampScore(scores?.[axis.key], 0.5)
    const averageScore = clampScore(
      normalizedAverage.averages?.[axis.key],
      FALLBACK_AVERAGES[axis.key],
    )
    const userPercent = Math.round(userScore * 100)
    const averagePercent = Math.round(averageScore * 100)

    return {
      key: axis.key,
      label: axis.label,
      userPercent,
      averagePercent,
      diffPercent: userPercent - averagePercent,
      lowLabel: axis.lowLabel,
      highLabel: axis.highLabel,
    }
  })
}

export function getAxisByKey(key) {
  return AXIS_CONFIG.find((axis) => axis.key === key) || null
}

function hasAxis(strongestAxes, key) {
  return strongestAxes.some((axis) => axis?.key === key)
}

function hasAxisPair(strongestAxes, first, second) {
  return hasAxis(strongestAxes, first) && hasAxis(strongestAxes, second)
}

export function deriveNarrativeProfile(base) {
  const strongestAxes = Array.isArray(base?.strongestAxes) ? base.strongestAxes : []
  const weakestAxes = Array.isArray(base?.weakestAxes)
    ? base.weakestAxes
    : Array.isArray(base?.softerAxes)
      ? base.softerAxes
      : []
  const behaviorTagSummary = base?.evidence?.behaviorTagSummary || {}
  const signalSummary = base?.evidence?.signalSummary || {}
  const topicSummary = base?.evidence?.topicSummary || {}
  const routeMetaSummary = base?.evidence?.routeMetaSummary || {}
  const axisEvidenceCount = base?.evidence?.axisEvidenceCount || {}
  const totalAnswers = Number(base?.totalAnswers || 0)
  const answerChangeCount = Number(signalSummary?.answerChangeCount || 0)
  const fastAnswerCount = Number(signalSummary?.fastAnswerCount || 0)
  const slowAnswerCount = Number(signalSummary?.slowAnswerCount || 0)
  const uyumlu = Number(signalSummary?.faceAnswerUyum?.uyumlu || 0)
  const uyumsuz = Number(signalSummary?.faceAnswerUyum?.uyumsuz || 0)
  const changeRatio = totalAnswers > 0 ? answerChangeCount / totalAnswers : 0

  let narrativeType = 'denge_ve_tutarlilik'
  let primaryAngle = 'ilk tepkiyle son karar arasında kısa bir dengeleme yapma'
  let secondaryAngle = 'farklı durumlarda benzer bir karar düzeni kurma'
  let contrastAngle = ''
  let signalAngle = ''
  let relationshipAngle = ''
  let decisionAngle = ''
  const toneHints = []
  const avoidPhrases = [
    'Sen böylesin',
    'Güçlü yönlerin',
    'Zayıf yönlerin',
    'Anonim ortalamanın altında olduğunuz belirlenmiştir',
    'Belirliyoruz',
    'Davranış etiketlerinde',
    'Metadata',
    'Route',
    'Sinyal akışı',
    'Dengeli ve tutarlı bir profil',
    'Cevapların ve anlık sinyallerin genel olarak birbirini destekleyen bir çizgi oluşturuyor',
    'karar ritmin',
  ]
  const writingDo = [
    'Kullanıcıya doğrudan ama yargısız konuş.',
    'Kesin hüküm yerine olasılık dili kullan.',
    'Kısa, doğal ve gündelik cümleler kur.',
    'Teknik etiketleri davranış cümlelerine çevir.',
  ]
  const writingDont = [
    'Klinik veya tıbbi ifade kullanma.',
    'Tekrarlı kalıp cümle kurma.',
    'snake_case veya sistem terimi gösterme.',
    'İyi-kötü veya üstün-zayıf karşılaştırması yapma.',
  ]

  if (hasAxisPair(strongestAxes, 'dusunme_tarzi', 'baski_altindaki_davranis')) {
    narrativeType = 'karar_ritmi'
    primaryAngle = 'karar vermeden önce durumu kısa bir iç değerlendirmeden geçirme'
    decisionAngle = 'önce tartıp sonra adım atma'
  } else if (hasAxisPair(strongestAxes, 'oz_algi', 'baski_altindaki_davranis')) {
    narrativeType = 'ic_degerlendirme'
    primaryAngle = 'ilk tepkiyle son karar arasında kısa bir iç kontrol yapma'
    decisionAngle = 'kararı içten netleştirip sonra dışarıya taşıma'
  } else if (hasAxisPair(strongestAxes, 'iletisim_tarzi', 'empati_duzeyi')) {
    const empatiTagHits = (behaviorTagSummary?.topTags || []).filter(({ tag }) =>
      ['destekleyici', 'yumusatici', 'uyumlanan'].includes(tag),
    ).length
    if (empatiTagHits >= 1) {
      narrativeType = 'empati_ve_iliski_okuma'
      primaryAngle = 'karşı tarafın ihtiyacını okuyup iletişimi buna göre ayarlama'
      relationshipAngle = 'ilişkide hem yakınlık hem sınır dengesini koruma'
    } else {
      narrativeType = 'sosyal_temas'
      primaryAngle = 'karşı tarafı hesaba katarken kendi alanını da koruma'
      relationshipAngle = 'temas kurarken hem dinleme hem ifade tarafını birlikte tutma'
    }
  } else if (hasAxisPair(strongestAxes, 'duygusal_durum', 'iletisim_tarzi')) {
    narrativeType = 'duygu_ve_ifade_ritmi'
    primaryAngle = 'duyguyu doğrudan taşırmadan ifade edilebilir hale getirme'
    relationshipAngle = 'duygusal ton ile iletişim biçimi arasında denge arama'
  } else if (hasAxis(strongestAxes, 'baski_altindaki_davranis')) {
    narrativeType = 'baski_altinda_duzenleme'
    primaryAngle = 'baskı anında önceliklerini hızlıca düzenleyip akışı koruma'
    decisionAngle = 'gerilimde dağılmadan ilerleme yönü bulma'
  } else if (hasAxis(strongestAxes, 'oz_algi')) {
    narrativeType = 'oz_algi_ve_gorunurluk'
    primaryAngle = 'kendi iç değerlendirmesini görünür karar adımlarına çevirme'
  } else if (hasAxis(strongestAxes, 'risk_alma_egilimi')) {
    narrativeType = 'temkin_ve_risk_dengesi'
    primaryAngle = 'adım atarken riskin düzeyini tartarak ilerleme'
  }

  if (
    changeRatio >= 0.3 ||
    answerChangeCount >= 3 ||
    (fastAnswerCount >= 3 && answerChangeCount >= 2)
  ) {
    narrativeType = 'hizli_tepki_sonradan_tartma'
    primaryAngle = 'ilk seçimi hemen kapatmak yerine kararını yeniden yoklama'
    signalAngle = 'bazı sorularda ilk tepkiyle son karar arasında yeniden tartma eğilimi'
  }

  if (slowAnswerCount >= 3 && answerChangeCount <= 1) {
    signalAngle = 'bazı cevaplarda daha uzun düşünme ve iç tartım'
  } else if (fastAnswerCount >= 3 && answerChangeCount <= 1) {
    signalAngle = 'bazı cevaplarda hızlı ilk yönelim'
  }

  if (weakestAxes.some((axis) => axis?.key === 'risk_alma_egilimi')) {
    contrastAngle = 'adım atmadan önce alan açma ve riski tartma'
  } else if (weakestAxes.some((axis) => axis?.key === 'iletisim_tarzi')) {
    contrastAngle = 'bazı bağlamlarda düşünceyi dışa vurmadan önce içte tutma'
  } else if (weakestAxes.some((axis) => axis?.key === 'duygusal_durum')) {
    contrastAngle = 'duygu tonunu görünür kılmadan önce düzenleme eğilimi'
  }

  if (!secondaryAngle) {
    secondaryAngle = decisionAngle || relationshipAngle || contrastAngle || 'farklı bağlamlarda çizgiyi koruma'
  }

  if (uyumlu >= uyumsuz + 2 && uyumlu >= 2) {
    toneHints.push('cevaplarla anlık sinyaller arasında genel bir tutarlılık var')
  } else if (uyumsuz >= uyumlu + 1 && uyumsuz >= 2) {
    toneHints.push('bazı cevaplarda seçilen yanıt ile anlık sinyal arasında küçük ayrışmalar var')
  }

  if (!signalAngle && answerChangeCount >= 2) {
    signalAngle = 'bazı sorularda kararını yeniden tartarak ilerleme'
  }

  const topTag = behaviorTagSummary?.topTags?.[0]?.tag
  if (topTag && toneHints.length < 3) {
    toneHints.push('seçimlerinde tekrar eden bir davranış çizgisi dikkat çekiyor')
  }

  if (routeMetaSummary?.hasRouteMeta && toneHints.length < 3) {
    toneHints.push('ikinci bölümde gelen sorular bu çizgiyi farklı sahnelerde tekrar yokladı')
  } else if (topicSummary?.dominantTopics?.length > 0 && toneHints.length < 3) {
    toneHints.push('benzer temalarda verdiğin cevaplar birbirini tamamlayan bir akış gösterdi')
  }

  const lowEvidenceAxes = Object.values(axisEvidenceCount).filter((value) => value <= 1).length
  if (lowEvidenceAxes >= 3 && toneHints.length < 4) {
    toneHints.push('bazı eksenlerde veri daha sınırlı olduğu için yorumu referans gibi okumak faydalı olabilir')
  }

  if (toneHints.length === 0) {
    toneHints.push('bu testte birden fazla eğilim dengeli biçimde birlikte görünüyor')
  }

  return {
    narrativeType,
    primaryAngle,
    secondaryAngle,
    contrastAngle,
    signalAngle,
    relationshipAngle,
    decisionAngle,
    toneHints,
    avoidPhrases,
    writingDo,
    writingDont,
  }
}

function hasTag(behaviorTagSummary, tag) {
  return (behaviorTagSummary?.topTags || []).some((item) => item?.tag === tag)
}

function getProfileModeDescription(title) {
  const descriptions = {
    'Öncelik Kurucu':
      'Bu testte kararlarını hızlıca kapatmadan önce neyin önce geleceğini belirleme eğilimin daha görünür hale geldi.',
    'Netlik Arayan':
      'Bu testte belirsiz anlarda önce tabloyu netleştirme ve sonra adım atma isteğin daha belirgin göründü.',
    'Alan Koruyucu':
      'Bu testte kendi alanını koruyarak ilerleme ve karar öncesinde sınırlarını yoklama tarafın öne çıktı.',
    'Dengeli Tartıcı':
      'Bu testte cevapların birkaç farklı işareti birlikte değerlendirerek ilerlediğini düşündürüyor.',
    'Sessiz Gözlemci':
      'Bu testte önce ortamı okuyup sonra kendini konumlandırma eğilimin daha görünür hale geldi.',
    'Hızlı Başlatıcı':
      'Bu testte bazı anlarda hızlıca başlangıç yapıp sonra kararını kontrol etme tarafın öne çıktı.',
    'İlişki Okuyucusu':
      'Bu testte karşı tarafın ihtiyacını okuma ve temas biçimini buna göre ayarlama eğilimin belirginleşti.',
    'Duygu Toparlayıcı':
      'Bu testte duygunu hemen dışa taşımadan önce toparlanma alanı açma biçimin daha görünür oldu.',
    'Temkinli İlerleyen':
      'Bu testte adım atmadan önce güven ve bilgi aralığını yoklama eğilimin öne çıktı.',
    'İç Tartımcı':
      'Bu testte ilk tepkiyle son karar arasında kısa bir iç kontrol yapma eğilimin daha belirgin göründü.',
  }

  return descriptions[title] || descriptions['Dengeli Tartıcı']
}

function getReflectionQuestion(profileTitle) {
  const questions = {
    'Öncelik Kurucu': 'Bir karar önüne geldiğinde önce gerçekten neyi netleştirmeye çalışıyorsun?',
    'Netlik Arayan': 'Netlik aradığın anlarda seni en çok rahatlatan bilgi hangisi oluyor?',
    'Alan Koruyucu': 'Kendine alan açtığında bu seni güçlendiriyor mu, yoksa bazen kararını geciktiriyor mu?',
    'Dengeli Tartıcı': 'Bir seçimi yapmadan önce hangi işaretin yeterli olduğuna nasıl karar veriyorsun?',
    'Sessiz Gözlemci': 'Önce izlemeyi seçtiğinde aslında ortamda neyi anlamaya çalışıyorsun?',
    'Hızlı Başlatıcı': 'Hızlı adım attığında sonradan kontrol etmek istediğin ilk şey ne oluyor?',
    'İlişki Okuyucusu': 'Karşı tarafı hesaba katarken kendi ihtiyacını nerede görünür kılıyorsun?',
    'Duygu Toparlayıcı': 'Duygunu hemen dışa taşımadan önce kendine nasıl bir toparlanma alanı açıyorsun?',
    'Temkinli İlerleyen': 'Risk almadan önce beklediğin sinyal gerçekten bilgi mi, yoksa güven hissi mi?',
    'İç Tartımcı': 'İlk tepkinle son kararın ayrıştığında aradaki mesafede neyi kontrol ediyorsun?',
  }

  return questions[profileTitle] || questions['Dengeli Tartıcı']
}

function deriveProfileMode({ narrativeProfile, strongestAxes, softerAxes, behaviorTagSummary, signalSummary }) {
  const narrativeType = narrativeProfile?.narrativeType || ''
  const fastAnswerCount = signalSummary?.fastAnswerCount || 0
  const slowAnswerCount = signalSummary?.slowAnswerCount || 0

  let title = 'Dengeli Tartıcı'

  if (narrativeType === 'karar_ritmi' || hasAxisPair(strongestAxes, 'dusunme_tarzi', 'baski_altindaki_davranis')) {
    title = 'Öncelik Kurucu'
  } else if (narrativeType === 'ic_degerlendirme' || hasAxisPair(strongestAxes, 'oz_algi', 'baski_altindaki_davranis')) {
    title = 'İç Tartımcı'
  } else if (narrativeType === 'sosyal_temas' || hasAxisPair(strongestAxes, 'iletisim_tarzi', 'empati_duzeyi')) {
    title = 'İlişki Okuyucusu'
  } else if (narrativeType === 'temkin_ve_risk_dengesi' || softerAxes.some((axis) => axis?.key === 'risk_alma_egilimi')) {
    title = 'Temkinli İlerleyen'
  } else if (narrativeType === 'duygu_ve_ifade_ritmi' || hasAxisPair(strongestAxes, 'duygusal_durum', 'iletisim_tarzi')) {
    title = 'Duygu Toparlayıcı'
  } else if (fastAnswerCount >= 3 && fastAnswerCount >= slowAnswerCount) {
    title = 'Hızlı Başlatıcı'
  } else if (hasTag(behaviorTagSummary, 'gozlemci') || hasTag(behaviorTagSummary, 'temkinli')) {
    title = 'Sessiz Gözlemci'
  } else if (hasTag(behaviorTagSummary, 'netlik_arayan')) {
    title = 'Netlik Arayan'
  } else if (hasTag(behaviorTagSummary, 'alan_koruyan')) {
    title = 'Alan Koruyucu'
  }

  return {
    title,
    description: getProfileModeDescription(title),
  }
}

function buildSignalSummaryCard(signalSummary, routeMetaSummary) {
  const averageReactionMs = signalSummary?.averageReactionMs
  const answerChangeCount = signalSummary?.answerChangeCount || 0
  const faceAnswerUyum = signalSummary?.faceAnswerUyum || {}
  const uyumlu = faceAnswerUyum.uyumlu || 0
  const uyumsuz = faceAnswerUyum.uyumsuz || 0
  const routeSummary = routeMetaSummary?.routeSummary || null
  const hasRouteDetail =
    Array.isArray(routeSummary?.topics) ||
    Array.isArray(routeSummary?.routeRoles) ||
    Array.isArray(routeSummary?.selectionMetaList)

  let averageReactionLabel = 'Tepki süresi verisi bu testte sınırlı kaldı.'
  if (typeof averageReactionMs === 'number' && Number.isFinite(averageReactionMs)) {
    if (averageReactionMs < 2000) {
      averageReactionLabel = 'Yanıtların genel olarak hızlı ilk yönelimlerle ilerledi.'
    } else if (averageReactionMs <= 7000) {
      averageReactionLabel = 'Yanıtların çoğunlukla kısa bir düşünme aralığından geçti.'
    } else {
      averageReactionLabel = 'Bazı yanıtlarda daha uzun bir iç tartım alanı oluştu.'
    }
  }

  let answerChangeLabel = 'Cevap değiştirme görülmedi.'
  if (answerChangeCount >= 3) {
    answerChangeLabel = 'Birden fazla soruda kararını yeniden tarttığın anlar göründü.'
  } else if (answerChangeCount >= 1) {
    answerChangeLabel = 'Bazı sorularda ilk tepkiyle son karar arasında küçük bir kontrol oluştu.'
  }

  let faceAnswerLabel = 'Yüz-cevap uyumu bu testte sınırlı veriyle değerlendirildi.'
  if (uyumlu > uyumsuz) {
    faceAnswerLabel = 'Cevapların çoğunlukla anlık yüz sinyallerinle aynı yönde ilerledi.'
  } else if (uyumsuz > uyumlu) {
    faceAnswerLabel = 'Bazı cevaplarda seçiminle anlık yüz sinyalin arasında küçük ayrışmalar göründü.'
  }

  return {
    averageReactionLabel,
    answerChangeLabel,
    faceAnswerLabel,
    routeLabel: hasRouteDetail
      ? 'İkinci bölüm, ilk cevaplarında beliren temaları daha yakından görmek için farklı sahnelere yöneldi.'
      : 'İkinci bölüm, ilk cevaplarından gelen genel yönelime göre derinleşti.',
  }
}

export function buildProductInsight(base) {
  const narrativeProfile = base?.narrativeProfile || {}
  const evidence = base?.evidence || {}
  const behaviorTagSummary = evidence.behaviorTagSummary || {}
  const signalSummary = evidence.signalSummary || {}
  const routeMetaSummary = evidence.routeMetaSummary || {}
  const profileMode = deriveProfileMode({
    narrativeProfile,
    strongestAxes: base?.strongestAxes || [],
    softerAxes: base?.softerAxes || [],
    behaviorTagSummary,
    signalSummary,
  })

  return {
    profileMode,
    reflectionQuestion: getReflectionQuestion(profileMode.title),
    signalSummaryCard: buildSignalSummaryCard(signalSummary, routeMetaSummary),
    systemReadSummary: {
      title: 'Bu okuma nasıl oluşturuldu?',
      description:
        'Anima bu sonucu yalnızca seçtiğin cevaplara göre üretmedi. Tepki süren, cevap değiştirme davranışın, soru bazlı yüz-cevap uyumu ve ikinci bölümde seçilen adaptif soru rotası birlikte değerlendirildi.',
      signals: [
        'Cevap tercihleri',
        'Tepki süresi',
        'Cevap değiştirme',
        'Yüz-cevap uyumu',
        'Adaptif Pool2 rotası',
      ],
    },
  }
}

export function buildResultBase({ tumVeri, cinsiyet, yasAraligi, averageContext }) {
  const routeMeta = tumVeri?.pool2RouteMeta || null
  const answers = flattenAnswers(tumVeri)
  const scores = deriveScoresFromAnswers(tumVeri)
  const normalizedAverageContext = normalizeAverageContext(averageContext)
  const chartRows = buildChartRows({ scores, averageContext: normalizedAverageContext })
  const answerEvidence = collectAnswerEvidence(answers)
  const behaviorTagSummary = buildBehaviorTagSummary(answers)
  const signalSummaryDetailed = buildSignalSummary(answers)
  const topicSummary = buildTopicSummary(answers)
  const routeMetaSummary = buildRouteMetaSummary(routeMeta)

  const axisDetails = AXIS_CONFIG.map((axis) => {
    const score = clampScore(scores[axis.key], 0.5)
    return {
      key: axis.key,
      label: axis.label,
      shortLabel: axis.shortLabel,
      score,
      userPercent: Math.round(score * 100),
      lowLabel: axis.lowLabel,
      highLabel: axis.highLabel,
      description: axis.description,
    }
  })

  const strongestAxes = [...axisDetails]
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((axis) => ({
      key: axis.key,
      label: axis.label,
      shortLabel: axis.shortLabel,
      score: axis.score,
      userPercent: axis.userPercent,
    }))

  const softerAxes = [...axisDetails]
    .sort((a, b) => a.score - b.score)
    .slice(0, 2)
    .map((axis) => ({
      key: axis.key,
      label: axis.label,
      shortLabel: axis.shortLabel,
      score: axis.score,
      userPercent: axis.userPercent,
    }))

  const mostDifferentRow = [...chartRows].sort(
    (a, b) => Math.abs(b.diffPercent) - Math.abs(a.diffPercent),
  )[0]

  const mostDifferentAxis = getAxisByKey(mostDifferentRow?.key || '')
  const userScore = clampScore(scores[mostDifferentRow?.key], 0.5)
  const averageScore = clampScore(
    normalizedAverageContext.averages[mostDifferentRow?.key],
    0.52,
  )
  const diff = round(userScore - averageScore)

  let direction = 'similar'
  if (diff > 0.04) direction = 'above'
  if (diff < -0.04) direction = 'below'

  const comparison = {
    available: normalizedAverageContext.isAboveThreshold === true,
    userCount: normalizedAverageContext.userCount,
    mostDifferentAxis: mostDifferentAxis
      ? {
          key: mostDifferentAxis.key,
          label: mostDifferentAxis.label,
          shortLabel: mostDifferentAxis.shortLabel,
        }
      : null,
    userScore,
    averageScore,
    diff,
    direction,
  }

  const totalAnswers = answers.length || 1
  const inconsistencyExists =
    (signalSummaryDetailed.faceAnswerUyum.uyumsuz || 0) >= 2 ||
    ((signalSummaryDetailed.faceAnswerUyum.uyumsuz || 0) >= 1 &&
      signalSummaryDetailed.answerChangeCount / totalAnswers >= 0.35)

  const inconsistencyAxis = inconsistencyExists
    ? comparison.mostDifferentAxis?.key || 'duygusal_durum'
    : ''

  const inconsistencyAxisLabel = getAxisByKey(inconsistencyAxis)?.label || 'Duygusal Durum'

  const tutarsizlik = {
    var_mi: inconsistencyExists,
    eksen: inconsistencyAxis,
    aciklama: inconsistencyExists
      ? `${inconsistencyAxisLabel} ekseninde cevap tercihleri ve anlık sinyaller arasında yer yer farklılaşma görüldü.`
      : 'Cevapların ile anlık sinyallerin genel çizgisi birbirini destekliyor.',
  }

  const signalSummary = {
    averageReaction: getAverageReactionLabel(signalSummaryDetailed.averageReactionMs),
    answerChangeLevel: getAnswerChangeLevel(signalSummaryDetailed.answerChangeCount, answers.length),
    faceAnswerConsistency: getFaceAnswerConsistency(signalSummaryDetailed.faceAnswerUyum, answers.length),
    dominantSignalTone: getDominantSignalTone(signalSummaryDetailed),
  }

  const narrativeProfile = deriveNarrativeProfile({
    strongestAxes,
    weakestAxes: softerAxes,
    evidence: {
      behaviorTagSummary,
      signalSummary: signalSummaryDetailed,
      topicSummary,
      routeMetaSummary,
      axisEvidenceCount: answerEvidence.axisEvidenceCount,
    },
    totalAnswers: answers.length,
  })

  const productInsight = buildProductInsight({
    strongestAxes,
    softerAxes,
    narrativeProfile,
    evidence: {
      behaviorTagSummary,
      signalSummary: signalSummaryDetailed,
      topicSummary,
      routeMetaSummary,
      axisEvidenceCount: answerEvidence.axisEvidenceCount,
    },
  })

  return {
    version: 'result_v2_base',
    source: 'deterministic_engine',
    cinsiyet,
    yasAraligi,
    scores,
    averageContext: normalizedAverageContext,
    axisDetails,
    chartRows,
    strongestAxes,
    softerAxes,
    highlights: {
      strongestAxes,
      softerAxes,
    },
    comparison,
    tutarsizlik,
    signalSummary,
    narrativeProfile,
    productInsight,
    totalAnswers: answers.length,
    evidence: {
      behaviorTagSummary,
      signalSummary: signalSummaryDetailed,
      topicSummary,
      routeMetaSummary,
      axisEvidenceCount: answerEvidence.axisEvidenceCount,
      narrativeProfile,
    },
    meta: {
      pool2RouteMeta: tumVeri?.pool2RouteMeta || null,
    },
    routeMeta,
  }
}

export function buildEvidencePackage(base) {
  const strongestAxes = Array.isArray(base?.strongestAxes) ? base.strongestAxes : []
  const softerAxes = Array.isArray(base?.softerAxes) ? base.softerAxes : []
  const comparison = base?.comparison || {}
  const tutarsizlik = base?.tutarsizlik || {}
  const signalSummary = base?.signalSummary || {}
  const evidence = base?.evidence || {}
  const narrativeProfile = base?.narrativeProfile || evidence?.narrativeProfile || null

  return {
    user: {
      cinsiyet: base?.cinsiyet || '',
      yasAraligi: base?.yasAraligi || '',
    },
    axisScores: base?.scores || {},
    strongestAxes: strongestAxes.map((axis) => ({
      key: axis.key,
      label: axis.label,
      score: axis.score,
    })),
    weakestAxes: softerAxes.map((axis) => ({
      key: axis.key,
      label: axis.label,
      score: axis.score,
    })),
    comparison: {
      available: Boolean(comparison.available),
      userCount: comparison.userCount || 0,
      mostDifferentAxisLabel: comparison.mostDifferentAxis?.label || '',
      userScore: comparison.userScore || 0.52,
      averageScore: comparison.averageScore || 0.52,
      direction: comparison.direction || 'similar',
      diff: comparison.diff || 0,
    },
    behaviorSignals: {
      averageReaction: signalSummary.averageReaction || 'belirsiz',
      answerChangeLevel: signalSummary.answerChangeLevel || 'orta',
      faceAnswerConsistency: signalSummary.faceAnswerConsistency || 'belirsiz',
      dominantSignalTone: signalSummary.dominantSignalTone || 'belirsiz',
    },
    behaviorTagSummary: {
      topTags: (evidence.behaviorTagSummary?.topTags || []).slice(0, 8),
    },
    signalSummary: evidence.signalSummary || null,
    topicSummary: {
      dominantTopics: (evidence.topicSummary?.dominantTopics || []).slice(0, 8),
    },
    routeMetaSummary: {
      routeSummary: evidence.routeMetaSummary?.routeSummary || null,
      havuz1Analizi: evidence.routeMetaSummary?.havuz1Analizi || null,
    },
    narrativeProfile,
    averageContext: {
      userCount: base?.averageContext?.userCount || 0,
      isAboveThreshold: Boolean(base?.averageContext?.isAboveThreshold),
    },
    inconsistency: {
      exists: Boolean(tutarsizlik.var_mi),
      axisLabel: getAxisByKey(tutarsizlik.eksen)?.label || '',
      explanation: tutarsizlik.aciklama || '',
    },
    copyInstructions: {
      stage1Focus: strongestAxes.map((axis) => axis.shortLabel).join(', ') || 'Genel denge',
      stage2Focus: comparison.available
        ? comparison.mostDifferentAxis?.label || 'Anonim karşılaştırma'
        : 'Anonim ortalama eşiği',
      stage3Focus: tutarsizlik.var_mi ? 'İç-dış sinyal farkı' : 'Tutarlılık',
    },
  }
}
