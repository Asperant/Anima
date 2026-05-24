const VALID_AXES = [
  'dusunme_tarzi',
  'duygusal_durum',
  'iletisim_tarzi',
  'baski_altindaki_davranis',
  'oz_algi',
  'empati_duzeyi',
  'risk_alma_egilimi',
]

const VALID_FORMATS = ['zorla_secim', 'anlik_tepki', 'siralama', 'cift_kutuplu_surgu']

const VALID_ROUTE_ROLES = [
  'surface_scan',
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

const VALID_TOPICS = [
  'belirsizlikte_ilk_hamle',
  'grup_icinde_fikir_ayriligi',
  'gozlemci_kalma_mi_katilim_mi',
  'beklenmeyen_geri_bildirim',
  'plan_bozuldugunda_esneklik',
  'baskasinin_ihtiyacini_fark_etme',
  'hizli_karar_baskisi',
  'sosyal_risk_alma',
  'kontrol_kaybi_ani',
  'sessizlikle_bas_etme',
  'yakin_iliskide_sinir_koyma',
  'basariyi_sahiplenme',
  'hata_sonrasi_toparlanma',
  'rekabet_ve_karsilastirilma',
  'yardim_isteme_esigi',
  'yardim_etme_esigi',
  'duyguyu_gosterme_bicimi',
  'kararsizlikla_bas_etme',
  'yeni_firsata_yaklasim',
  'guven_olusturma',
  'catismayi_yumusatma',
  'deger_gorme_ihtiyaci',
  'bilinmeyen_ortamda_konumlanma',
  'icten_gelen_tepkiyi_duzenleme',
  'baskasinin_bakis_acisina_gecme',
  'belirsiz_davet_veya_sosyal_cagri',
  'oncelik_catismasi',
  'kendini_acma_esigi',
  'grup_icinde_gorunur_olma',
  'sonradan_dusunme_ve_ic_muhasebe',
]

const AXIS_SET = new Set(VALID_AXES)
const FORMAT_SET = new Set(VALID_FORMATS)
const ROUTE_ROLE_SET = new Set(VALID_ROUTE_ROLES)
const TOPIC_SET = new Set(VALID_TOPICS)

function createStats(questionBank) {
  const stats = {
    total: Array.isArray(questionBank) ? questionBank.length : 0,
    byFormat: {},
    byDepth: {},
    byDifficulty: {},
    byTopic: {},
  }

  if (!Array.isArray(questionBank)) return stats

  for (const item of questionBank) {
    const format = String(item?.format || 'unknown')
    const depth = String(item?.depth ?? 'unknown')
    const difficulty = String(item?.difficulty ?? 'unknown')
    const topic = String(item?.topic || 'unknown')

    stats.byFormat[format] = (stats.byFormat[format] || 0) + 1
    stats.byDepth[depth] = (stats.byDepth[depth] || 0) + 1
    stats.byDifficulty[difficulty] = (stats.byDifficulty[difficulty] || 0) + 1
    stats.byTopic[topic] = (stats.byTopic[topic] || 0) + 1
  }

  return stats
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function validateScores(scores, path, errors) {
  if (!scores || typeof scores !== 'object' || Array.isArray(scores)) {
    errors.push(`${path}: scores object olmalı`)
    return
  }

  for (const [axis, value] of Object.entries(scores)) {
    if (!AXIS_SET.has(axis)) {
      errors.push(`${path}: geçersiz eksen "${axis}"`)
      continue
    }
    if (typeof value !== 'number' || Number.isNaN(value)) {
      errors.push(`${path}: ${axis} değeri sayı olmalı`)
      continue
    }
    if (value < -0.35 || value > 0.35) {
      errors.push(`${path}: ${axis} değeri -0.35 ile +0.35 arasında olmalı`)
    }
  }
}

function validateAxisArray(axes, path, errors) {
  if (!Array.isArray(axes)) {
    errors.push(`${path}: array olmalı`)
    return
  }

  for (const axis of axes) {
    if (!AXIS_SET.has(axis)) {
      errors.push(`${path}: geçersiz eksen "${axis}"`)
    }
  }
}

function validateTopicArray(topics, path, errors) {
  if (!Array.isArray(topics)) {
    errors.push(`${path}: array olmalı`)
    return
  }

  for (const topic of topics) {
    if (!TOPIC_SET.has(topic)) {
      errors.push(`${path}: geçersiz topic "${topic}"`)
    }
  }
}

function validateOption(option, path, errors) {
  if (!option || typeof option !== 'object' || Array.isArray(option)) {
    errors.push(`${path}: option object olmalı`)
    return
  }

  if (!isNonEmptyString(option.text)) {
    errors.push(`${path}.text: zorunlu`)
  }

  validateScores(option.scores, `${path}.scores`, errors)

  if (!Array.isArray(option.behaviorTags)) {
    errors.push(`${path}.behaviorTags: array olmalı`)
  }

  validateTopicArray(option.nextTopics, `${path}.nextTopics`, errors)
}

function validateSurguUc(uc, path, errors) {
  if (!uc || typeof uc !== 'object' || Array.isArray(uc)) {
    errors.push(`${path}: uç object olmalı`)
    return
  }

  if (!isNonEmptyString(uc.text)) {
    errors.push(`${path}.text: zorunlu`)
  }

  validateScores(uc.scores, `${path}.scores`, errors)

  if (!Array.isArray(uc.behaviorTags)) {
    errors.push(`${path}.behaviorTags: array olmalı`)
  }
}

export function getQuestionBankStats(questionBank) {
  return createStats(questionBank)
}

export function validateQuestionBank(questionBank) {
  const errors = []
  const warnings = []
  const stats = createStats(questionBank)

  if (!Array.isArray(questionBank)) {
    errors.push('questionBank array olmalı')
    return { ok: false, errors, warnings, stats }
  }

  if (questionBank.length !== 300) {
    errors.push(`toplam soru sayısı 300 olmalı (gelen: ${questionBank.length})`)
  }

  const ids = new Set()

  questionBank.forEach((question, index) => {
    const path = `questionBank[${index}]`

    if (!question || typeof question !== 'object' || Array.isArray(question)) {
      errors.push(`${path}: soru object olmalı`)
      return
    }

    if (!isNonEmptyString(question.id)) {
      errors.push(`${path}.id: zorunlu`)
    } else if (ids.has(question.id)) {
      errors.push(`${path}.id: benzersiz olmalı (${question.id})`)
    } else {
      ids.add(question.id)
    }

    if (!Number.isInteger(question.sourceNumber)) {
      errors.push(`${path}.sourceNumber: integer olmalı`)
    } else if (question.sourceNumber < 1 || question.sourceNumber > 300) {
      errors.push(`${path}.sourceNumber: 1-300 aralığında olmalı`)
    }

    if (!Object.prototype.hasOwnProperty.call(question, 'pool')) {
      errors.push(`${path}.pool: zorunlu`)
    }

    if (!FORMAT_SET.has(question.format)) {
      errors.push(`${path}.format: geçersiz (${String(question.format)})`)
    }

    if (!TOPIC_SET.has(question.topic)) {
      errors.push(`${path}.topic: geçersiz (${String(question.topic)})`)
    }

    if (!ROUTE_ROLE_SET.has(question.routeRole)) {
      errors.push(`${path}.routeRole: geçersiz (${String(question.routeRole)})`)
    }

    validateAxisArray(question.targetAxes, `${path}.targetAxes`, errors)
    validateAxisArray(question.secondaryAxes, `${path}.secondaryAxes`, errors)

    if (![1, 2, 3].includes(question.depth)) {
      errors.push(`${path}.depth: 1/2/3 olmalı`)
    }

    if (![1, 2, 3].includes(question.difficulty)) {
      errors.push(`${path}.difficulty: 1/2/3 olmalı`)
    }

    if (!isNonEmptyString(question.question)) {
      errors.push(`${path}.question: boş olamaz`)
    }

    if (!Array.isArray(question.tags)) {
      errors.push(`${path}.tags: array olmalı`)
    }

    if (!Object.prototype.hasOwnProperty.call(question, 'note')) {
      errors.push(`${path}.note: zorunlu`)
    }

    if (question.format === 'cift_kutuplu_surgu') {
      if (Array.isArray(question.options) && question.options.length > 0) {
        errors.push(`${path}.options: cift_kutuplu_surgu formatında olmamalı`)
      }

      if (!Array.isArray(question.uclar) || question.uclar.length !== 2) {
        errors.push(`${path}.uclar: tam 2 eleman olmalı`)
      } else {
        question.uclar.forEach((uc, ucIndex) => {
          validateSurguUc(uc, `${path}.uclar[${ucIndex}]`, errors)
        })
      }
    } else {
      let expectedLength = 4
      if (question.format === 'anlik_tepki') expectedLength = 3

      if (!Array.isArray(question.options) || question.options.length !== expectedLength) {
        errors.push(`${path}.options: ${question.format} için ${expectedLength} eleman olmalı`)
      } else {
        question.options.forEach((option, optionIndex) => {
          validateOption(option, `${path}.options[${optionIndex}]`, errors)
        })
      }
    }
  })

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats,
  }
}
