function normalizeText(value) {
  if (typeof value !== 'string') return ''
  return value.normalize('NFC').replace(/\s+/g, ' ').trim()
}

function hasMojibake(text) {
  return /Ã|Ä|Å|â€|�/.test(text)
}

function hasEmoji(text) {
  return /\p{Extended_Pictographic}/u.test(text)
}

function hasCodeFence(text) {
  return /```/.test(text)
}

const FORBIDDEN_CLINICAL_TERMS = [
  'teşhis',
  'tanı',
  'hastalık',
  'bozukluk',
  'depresyon',
  'anksiyete',
  'travma',
  'patoloji',
  'normal değilsin',
  'sorunlusun',
]

const ABSOLUTE_PATTERNS = [
  /\bkesinlikle\b/gi,
  /\bher zaman\b/gi,
  /\basla\b/gi,
  /\btamamen böylesin\b/gi,
]

const FORBIDDEN_RESULT_PHRASES = [
  'metadata',
  'route',
  'davranış etiketi',
  'sinyal akışı',
  'duygu tonunu görünür kılmadan önce',
  'karar düzeni kurduğun bir çizgi',
  'bu tabloyu tamamlıyor',
  'tarafında daha görünür',
  'genel çizgi',
  'profili sunuyor',
  'yer yer öne çıkıyor',
]

function includesForbiddenClinical(text) {
  const lowered = text.toLowerCase()
  return FORBIDDEN_CLINICAL_TERMS.some((term) => lowered.includes(term))
}

function softenAbsoluteLanguage(text) {
  let cleaned = text
  for (const pattern of ABSOLUTE_PATTERNS) {
    cleaned = cleaned.replace(pattern, '')
  }
  return normalizeText(cleaned)
}

const TAG_LABELS = {
  oncelik_tercihi: 'önceliklerini tartarak belirleme',
  oncelik_hiyerarsisi: 'neyin önce geleceğini sıraya koyma',
  analitik: 'durumu kısa bir iç değerlendirmeden geçirme',
  gozlemci: 'önce ortamı okuma',
  temkinli: 'adım atmadan önce alan açma',
  dogrudan_iletisim: 'daha açık ifade etme',
  netlik_arayan: 'netlik arama',
  alan_koruyan: 'kendi alanını koruma',
  uyumlanan: 'ortama uyum sağlama',
  destek_arayan: 'destek sinyali arama',
  hizli_eylem: 'hızlı adım atma',
  sezgisel: 'ilk izlenimi dikkate alma',
  destekleyici: 'karşı tarafı destekleme',
  yumusatici: 'gerilimi yumuşatma',
  ic_kontrol: 'kısa bir iç kontrol yapma',
  yeniden_tartma: 'kararı yeniden tartma',
  risk_tartma: 'riski tartarak ilerleme',
}

function mapTagLabel(tag) {
  if (!tag || typeof tag !== 'string') return ''
  if (TAG_LABELS[tag]) return TAG_LABELS[tag]
  const cleaned = tag.replaceAll('_', ' ').trim()
  return cleaned === tag ? '' : cleaned
}

const AXIS_INTERPRETATIONS = {
  dusunme_tarzi: {
    high: 'kararları kısa bir iç değerlendirmeden geçirme',
    low: 'ilk izlenimi de kararın içinde tutma',
  },
  duygusal_durum: {
    high: 'duyguyu daha açık gösterme',
    low: 'duyguyu daha içeride tutma',
  },
  iletisim_tarzi: {
    high: 'kendini daha doğrudan ifade etme',
    low: 'önce gözlemleyip sonra açılma',
  },
  baski_altindaki_davranis: {
    high: 'baskı anında daha hızlı adım atma',
    low: 'baskı anında kısa bir bekleme alanı açma',
  },
  oz_algi: {
    high: 'kendini daha net tarif etme',
    low: 'kendine dönüp yeniden tartma',
  },
  empati_duzeyi: {
    high: 'karşı tarafı daha fazla hesaba katma',
    low: 'önce kendi sınırını koruma',
  },
  risk_alma_egilimi: {
    high: 'belirsizlikte daha cesur ilerleme',
    low: 'belirsizlikte daha temkinli kalma',
  },
}

function toPercent(score, fallback = 52) {
  const parsed = Number(score)
  if (!Number.isFinite(parsed)) return fallback
  return Math.round(parsed * 100)
}

function toShortLabelList(items, key) {
  return (Array.isArray(items) ? items : [])
    .map((item) => normalizeText(item?.[key] || '').replaceAll('_', ' '))
    .filter(Boolean)
    .slice(0, 4)
}

function inferCameraMode(evidencePackage) {
  const detailedSignalSummary = evidencePackage?.signalSummary || {}
  const faceAnswerUyum = detailedSignalSummary?.faceAnswerUyum || {}
  const dominantFaceSignals = detailedSignalSummary?.dominantFaceSignals || {}
  const emotionTrendCounts = detailedSignalSummary?.emotionTrendCounts || {}

  const totalFaceEvidence =
    Object.values(faceAnswerUyum).reduce((sum, value) => sum + (Number(value) || 0), 0) +
    Object.values(dominantFaceSignals).reduce((sum, value) => sum + (Number(value) || 0), 0) +
    Object.values(emotionTrendCounts).reduce((sum, value) => sum + (Number(value) || 0), 0)

  return totalFaceEvidence > 0 ? 'with_camera' : 'without_or_limited_camera'
}

function getAxisInterpretation(axis) {
  const key = axis?.key
  const percent = toPercent(axis?.score)
  const mapping = AXIS_INTERPRETATIONS[key]
  if (!mapping) return 'bu alanda daha görünür bir yön'
  return percent >= 55 ? mapping.high : mapping.low
}

function toTurkishTitleCase(text) {
  if (!text) return ''
  return text.split(' ').map((w) => w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1)).join(' ')
}

function getComparisonDirectionText(comparison) {
  const axisLabel = toTurkishTitleCase(normalizeText(comparison?.mostDifferentAxisLabel || 'genel yön'))
  if (comparison?.available !== true) {
    return `${axisLabel} için demo referansı kullanılıyor`
  }
  if (comparison?.direction === 'above') {
    return `${axisLabel} tarafında ortalamanın üzerinde`
  }
  if (comparison?.direction === 'below') {
    return `${axisLabel} tarafında ortalamanın altında`
  }
  return `${axisLabel} tarafında ortalamaya yakın`
}

function buildNaturalEvidenceSummary(evidencePackage) {
  const axes = (evidencePackage?.strongestAxes || []).slice(0, 2)
  const signals = evidencePackage?.behaviorSignals || {}
  const reaction = normalizeText(signals.averageReaction || '') || 'dengeli'
  const change = normalizeText(signals.answerChangeLevel || '') || 'düşük'

  const lines = []
  axes.forEach((a, i) => {
    const label = normalizeText(a?.label || '') || 'belirsiz'
    const interp = getAxisInterpretation(a)
    lines.push(`- ${i === 0 ? 'Öne çıkan' : 'İkinci'}: ${label} — ${interp}`)
  })
  lines.push(`- Tepki hızı: ${reaction}`)
  lines.push(`- Cevap değiştirme: ${change}`)
  return lines.join('\n')
}

export function createResultCopyPrompt(evidencePackage) {
  const summary = buildNaturalEvidenceSummary(evidencePackage)

  return `Aşağıdaki test verilerinden, kullanıcının bugünkü karar tonunu özetleyen 2-3 cümle yaz.

${summary}

Stil:
- "sen" hitabı kullan, "siz" değil.
- "Bu testte", "cevap örüntüne bakıldığında" gibi oturum dili kullan.
- Samimi ve sıcak yaz, rapor gibi değil. Yüzde veya skor yazma.

İyi örnek: "Bu testte özellikle kararlarını vermeden önce durumu tartma eğilimin öne çıktı. Cevap örüntüne bakıldığında, bir adım atmadan önce kısa bir iç değerlendirme alanı açma biçimin tekrarlanıyor."
Kötü örnek: "Düşünme tarzı yüksek skorda ve empati düzeyi de öne çıkıyor. Cevapların sinyali hızlı."

JSON döndür (key: "asama1_profil"):
`
}

export function validateAiResultCopy(raw) {
  const errors = []
  const warnings = []
  const validFields = []
  
  let dataObj = raw
  if (raw && typeof raw === 'object' && !Array.isArray(raw) && raw.sonuc) {
    dataObj = raw.sonuc
  }

  if (!dataObj || typeof dataObj !== 'object' || Array.isArray(dataObj)) {
    return { ok: false, data: null, errors: ['AI çıktısı obje formatında değil'], warnings, validFields }
  }

  const stringFields = [
    { key: 'asama1_profil', max: 420 },
    { key: 'asama2_karsilastirma', max: 320 },
    { key: 'asama2_yorum', max: 220 },
    { key: 'asama3_tutarsizlik_veya_kapanis', max: 360 },
    { key: 'reflection_question', max: 180 },
  ]

  const cleanedCopy = {}

  for (const { key, max } of stringFields) {
    const rawVal = dataObj[key]
    if (typeof rawVal !== 'string') {
      errors.push(`${key} string değil`)
      continue
    }

    let text = normalizeText(rawVal)
    text = softenAbsoluteLanguage(text)

    if (!text) {
      errors.push(`${key} boş`)
      continue
    }

    let isFatal = false

    if (hasCodeFence(text)) { errors.push(`${key} markdown code fence içeriyor`); isFatal = true; }
    if (hasMojibake(text)) { errors.push(`${key} bozuk karakter içeriyor`); isFatal = true; }
    if (hasEmoji(text)) { errors.push(`${key} emoji içeriyor`); isFatal = true; }
    if (includesForbiddenClinical(text)) { errors.push(`${key} klinik/dışlayıcı ifade içeriyor`); isFatal = true; }

    if (text.length > max) {
      warnings.push(`${key} çok uzun, kısaltıldı`)
      text = text.substring(0, max)
      const lastDot = text.lastIndexOf('.')
      if (lastDot > 50) text = text.substring(0, lastDot + 1)
      else text += '...'
    }

    const lowered = text.toLowerCase()
    for (const phrase of FORBIDDEN_RESULT_PHRASES) {
      if (lowered.includes(phrase)) { errors.push(`${key} yasaklı sistem dili içeriyor: ${phrase}`); isFatal = true; }
    }

    if (!isFatal) {
      cleanedCopy[key] = text
      validFields.push(key)
    }
  }

  if (Array.isArray(dataObj.asama1_kanitlar)) {
    let kanitlar = dataObj.asama1_kanitlar.map(k => softenAbsoluteLanguage(normalizeText(String(k)))).filter(Boolean)
    kanitlar = kanitlar.filter(k => !includesForbiddenClinical(k) && !hasMojibake(k) && !hasEmoji(k))
    kanitlar = kanitlar.map(k => {
      let t = k
      if (t.length > 180) {
        t = t.substring(0, 180)
        const lastDot = t.lastIndexOf('.')
        if (lastDot > 20) t = t.substring(0, lastDot + 1)
        else t += '...'
      }
      return t
    })

    if (kanitlar.length >= 1) {
      cleanedCopy.asama1_kanitlar = kanitlar.slice(0, 2)
      validFields.push('asama1_kanitlar')
    } else {
      errors.push(`asama1_kanitlar geçerli değil veya eksik`)
    }
  } else {
    errors.push(`asama1_kanitlar array değil`)
  }

  const ok = validFields.length >= 3

  return { ok, data: cleanedCopy, errors, warnings, validFields }
}

export function validateHybridAiField(raw) {
  let text = null
  if (typeof raw === 'string') {
    text = raw
  } else if (raw && typeof raw === 'object') {
    // Try known paths first, then grab first string value as fallback
    text = raw?.sonuc?.asama1_profil || raw?.asama1_profil || raw?.profil || null
    if (!text) {
      const firstStr = Object.values(raw).find((v) => typeof v === 'string' && v.length > 20)
      if (firstStr) text = firstStr
      // Check nested objects too
      if (!text) {
        for (const val of Object.values(raw)) {
          if (val && typeof val === 'object' && !Array.isArray(val)) {
            const nested = Object.values(val).find((v) => typeof v === 'string' && v.length > 20)
            if (nested) { text = nested; break }
          }
        }
      }
    }
  }
  if (typeof text !== 'string') return { ok: false, text: null }

  let cleaned = normalizeText(text)
  cleaned = softenAbsoluteLanguage(cleaned)

  if (!cleaned || cleaned.length < 20) return { ok: false, text: null }
  if (hasMojibake(cleaned)) return { ok: false, text: null }
  if (hasEmoji(cleaned)) return { ok: false, text: null }
  if (hasCodeFence(cleaned)) return { ok: false, text: null }
  if (includesForbiddenClinical(cleaned)) return { ok: false, text: null }

  const lowered = cleaned.toLowerCase()
  for (const phrase of FORBIDDEN_RESULT_PHRASES) {
    if (lowered.includes(phrase)) return { ok: false, text: null }
  }

  if (cleaned.length > 420) {
    cleaned = cleaned.substring(0, 420)
    const lastDot = cleaned.lastIndexOf('.')
    if (lastDot > 50) cleaned = cleaned.substring(0, lastDot + 1)
    else cleaned += '...'
  }

  return { ok: true, text: cleaned }
}

/* ── Variety helpers ── */

function deriveVarietySeed(evidencePackage) {
  const axes = evidencePackage?.strongestAxes || []
  const s1 = (axes[0]?.score || 0.5) * 100
  const s2 = (axes[1]?.score || 0.5) * 100
  return Math.floor(s1 * 7 + s2 * 13) % 97
}

function pick(pool, seed) {
  return pool[Math.abs(seed) % pool.length]
}

/* ── Smart local copy builder ── */

function buildSmartKanitlar(evidencePackage, seed) {
  const signals = evidencePackage?.behaviorSignals || {}
  const reaction = normalizeText(signals.averageReaction || '')
  const change = normalizeText(signals.answerChangeLevel || '')
  const faceUyum = normalizeText(signals.faceAnswerConsistency || '')

  const reactionPools = {
    'hızlı': [
      'Yanıtlarının çoğunda hızlı bir ilk yönelim dikkat çekiyor.',
      'Karar anlarında çoğunlukla hızlı bir başlangıç tercih ettiğin görünüyor.',
      'Seçimlerinin büyük bölümü kısa bir sürede netleşmiş.',
    ],
    'dengeli': [
      'Yanıtların genellikle kısa bir iç tartım aralığından sonra şekillenmiş.',
      'Karar vermeden önce kısa bir değerlendirme alanı açtığın görünüyor.',
      'Çoğu seçiminde düşünme ile ilk izlenim arasında dengeli bir ritim oluşmuş.',
    ],
    'düşünerek': [
      'Bazı kararlarda daha uzun düşünme ve iç tartım alanı oluşmuş.',
      'Seçimlerinin bir kısmında kararını vermeden önce daha geniş bir tartım alanı açtığın görünüyor.',
      'Kararlarında acele etmeden düşünerek ilerleme eğilimin dikkat çekiyor.',
    ],
  }

  const chip1 = pick(reactionPools[reaction] || reactionPools['dengeli'], seed)

  let chip2
  if (change === 'yüksek') {
    chip2 = pick([
      'Birden fazla soruda ilk seçiminden sonra yeniden tartma ihtiyacı belirdi.',
      'Bazı kararlarda başta seçtiğin yönü değiştirerek ilerlediğin görüldü.',
      'İlk tepkinle son kararın arasında yeniden tartma anları dikkat çekiyor.',
    ], seed + 3)
  } else if (faceUyum === 'yer yer farklı') {
    chip2 = pick([
      'Bazı anlarda seçiminle anlık sinyalin arasında küçük ayrışmalar göründü.',
      'Birkaç kararda cevabınla anlık tepkin farklı yönlere işaret etmiş olabilir.',
    ], seed + 5)
  } else {
    chip2 = pick([
      'Farklı soru tiplerinde benzer bir yönelimi koruyarak ilerlediğin görünüyor.',
      'Farklı bağlamlarda tutarlı bir karar çizgisi koruduğun dikkat çekiyor.',
      'Sorular değişse de benzer bir karar tonunu sürdürdüğün görünüyor.',
    ], seed + 7)
  }

  return [chip1, chip2]
}

function buildSmartAsama2(evidencePackage, seed) {
  const comparison = evidencePackage?.comparison || {}
  const axisLabel = toTurkishTitleCase(normalizeText(comparison?.mostDifferentAxisLabel || '')) || 'Genel eğilim'

  let karsilastirma
  if (!comparison.available) {
    karsilastirma = pick([
      `Anonim karşılaştırma henüz demo referansıyla çalışıyor. ${axisLabel} çizgisinde kendi eğiliminin genel kitleyle nerede ayrıştığını eksenlerden inceleyebilirsin.`,
      `Ortalama için yeterli katılımcı henüz oluşmadığından demo referansı kullanılıyor. Eksenler üzerinden kendi çizgini görebilirsin.`,
    ], seed)
  } else if (comparison.direction === 'above') {
    karsilastirma = pick([
      `${axisLabel} tarafında anonim ortalamanın biraz üzerinde bir çizgi izliyorsun.`,
      `Anonim ortalamayla karşılaştırıldığında ${axisLabel.toLowerCase()} ekseninde daha belirgin bir yönelimin var.`,
    ], seed)
  } else if (comparison.direction === 'below') {
    karsilastirma = pick([
      `${axisLabel} tarafında ortalamanın biraz altında kalan bir eğilim görünüyor.`,
      `Anonim kitleyle kıyaslandığında ${axisLabel.toLowerCase()} ekseninde daha sakin bir çizgidesin.`,
    ], seed)
  } else {
    karsilastirma = pick([
      `${axisLabel} ekseninde ortalamaya oldukça yakın bir profil çiziyorsun.`,
      `Anonim ortalamayla kıyaslandığında ${axisLabel.toLowerCase()} çizgisinde benzer bir yöne işaret ediyorsun.`,
    ], seed)
  }

  const yorumPools = {
    above: [
      'Bu, karar anlarında o tarafı biraz daha görünür kıldığını düşündürüyor.',
      'Bu fark, o alanda biraz daha belirgin bir eğilim taşıdığını gösteriyor.',
    ],
    below: [
      'Bu, o alanda biraz daha temkinli veya içe dönük ilerlediğini düşündürüyor.',
      'Bu fark, karar anlarında o tarafı biraz daha arka planda tuttuğunu gösteriyor.',
    ],
    similar: [
      'Bu, genel kitleyle benzer bir karar tonunda olduğunu düşündürüyor.',
      'Bu yakınlık, o alanda çoğunluğa paralel bir eğilim taşıdığını gösteriyor.',
    ],
  }
  const dir = comparison.direction === 'above' ? 'above' : comparison.direction === 'below' ? 'below' : 'similar'
  const yorum = pick(yorumPools[dir], seed + 2)

  return { karsilastirma, yorum }
}

function buildSmartAsama3(evidencePackage, seed) {
  const tension = evidencePackage?.inconsistency || {}
  const axisLabel = toTurkishTitleCase(normalizeText(tension?.axisLabel || '')) || 'Genel denge'

  if (tension.exists) {
    return pick([
      `Bazı cevaplarında seçtiğin yönle anlık sinyallerin arasında farklı yönelimler göründü. Bu, ${axisLabel.toLowerCase()} ekseninde karar anında iki tarafı birden tartıyor olabileceğini düşündürüyor.`,
      `Bir şey dikkatimizi çekti: bazı anlarda sakin bir tercih yaparken, anlık sinyallerin daha farklı bir tona işaret etti. ${axisLabel} çizgisinde dışarıya verdiğin cevapla içeride tarttığın şey birlikte görünür oldu.`,
      `Birkaç kararda cevabınla anlık tepkin farklı yönlere baktı. Bu çelişki değil; ${axisLabel.toLowerCase()} ekseninde aynı anda birden fazla yönü değerlendirdiğini gösteriyor.`,
    ], seed)
  }

  return pick([
    'Cevapların genel olarak birbirini destekleyen doğal bir ritim izliyor. Karar anlarında tutarlı bir iç çizgiyi koruduğun görünüyor.',
    'Dikkat çekici bir desen fark ettik: cevapların ve anlık sinyallerin birbirine paralel bir akış gösteriyor. Test boyunca tutarlı bir profil çizdiğin düşünülüyor.',
    'Cevapların arasında tekrar eden bir denge görünüyor. Farklı sorularda benzer bir karar tonunu koruyarak ilerlediğin dikkat çekiyor.',
    'Seçimlerin arasında doğal bir tutarlılık oluşmuş. Bu testte cevaplarınla anlık tepkilerin birbirini destekleyen bir çizgide ilerledi.',
  ], seed)
}

function buildSmartAsama1Profil(evidencePackage, seed) {
  const strongestAxes = evidencePackage?.strongestAxes || []
  const topAxis = strongestAxes[0]?.label || 'bazı karar eğilimlerin'
  const narrative = evidencePackage?.narrativeProfile || {}
  const primaryAngle = narrative?.primaryAngle || 'ilk tepkiyle son karar arasında kısa bir dengeleme yapma'

  const pools = [
    `Cevaplarında benzer durumlarda ${primaryAngle} eğilimi tekrarlandı. Bu testte özellikle ${topAxis.toLowerCase()} çizgisinde beliren bu yaklaşım, bugünkü modunun ana izini oluşturuyor.`,
    `Bu testte ${topAxis.toLowerCase()} tarafında belirgin bir eğilim öne çıktı. Cevaplarındaki ortak çizgi, ${primaryAngle} yönünde bir karar tonu gösteriyor.`,
    `Cevap örüntüne bakıldığında ${primaryAngle} eğiliminin bu testte tekrarlandığı görünüyor. ${topAxis} çizgisindeki bu ton, bugünkü modunun temel yönünü oluşturuyor.`,
    `Karar anlarında ${primaryAngle} biçiminde hareket ettiğin görünüyor. Bu testte özellikle ${topAxis.toLowerCase()} ekseninde bu çizgi belirgin hale geldi.`,
  ]

  return pick(pools, seed)
}

export function createFallbackResultCopy(evidencePackage) {
  const seed = deriveVarietySeed(evidencePackage)
  const asama2 = buildSmartAsama2(evidencePackage, seed)

  return {
    asama1_profil: buildSmartAsama1Profil(evidencePackage, seed),
    asama1_kanitlar: buildSmartKanitlar(evidencePackage, seed),
    asama2_karsilastirma: asama2.karsilastirma,
    asama2_yorum: asama2.yorum,
    asama3_tutarsizlik_veya_kapanis: buildSmartAsama3(evidencePackage, seed),
    reflection_question: normalizeText(evidencePackage?.narrativeProfile?.primaryAngle || '') 
      ? `${normalizeText(evidencePackage.narrativeProfile.primaryAngle).charAt(0).toLocaleUpperCase('tr-TR')}${normalizeText(evidencePackage.narrativeProfile.primaryAngle).slice(1)} anında seni en çok hangi işaret yönlendiriyor?`
      : 'Bir karar anında seni en çok hangi işaret yönlendiriyor?',
    _source: 'smart_local',
  }
}

function buildDeterministicProductInsight(base) {
  const topAxis = base?.highlights?.strongestAxes?.[0] || {}
  const topAxisKey = topAxis.key || ''
  
  let modeTitle = "Dengeli Tartıcı"
  let reflectionQuestion = "Bir karar anında seni en çok hangi işaret yönlendiriyor?"

  if (topAxisKey === 'empati_duzeyi' || topAxisKey === 'iletisim_tarzi') {
    modeTitle = "İlişki Okuyucusu"
    reflectionQuestion = "Bir karar verirken kendi ihtiyacınla karşı tarafın ihtiyacı arasında dengeyi nasıl kuruyorsun?"
  } else if (topAxisKey === 'dusunme_tarzi') {
    modeTitle = "Düşünerek Yönlenen"
    reflectionQuestion = "Bir seçimde sezginle gerekçen farklı yönlere çektiğinde hangisine daha çok alan açıyorsun?"
  } else if (topAxisKey === 'baski_altindaki_davranis') {
    modeTitle = "Baskıda Denge Arayan"
    reflectionQuestion = "Baskı arttığında seni toparlayan ilk işaret genelde ne oluyor?"
  } else if (topAxisKey === 'risk_alma_egilimi') {
    modeTitle = "Temkinli Açılan"
    reflectionQuestion = "Yeni bir adım atmadan önce hangi işaret sana yeterli güveni veriyor?"
  } else if (topAxisKey === 'oz_algi') {
    modeTitle = "Kendini Yoklayan"
  } else if (topAxisKey === 'duygusal_durum') {
    modeTitle = "Duygu Tonunu İzleyen"
  }

  const modeDesc = `Bu testte özellikle ${topAxis.label ? topAxis.label.toLocaleLowerCase('tr-TR') : 'belirli'} bir eğilimin öne çıkıyor.`

  const avgReactionMs = base?.evidence?.averageReactionMs || 2000
  let averageReactionLabel = "Tepki süresi verisi bu testte sınırlı kaldı."
  if (avgReactionMs < 1500) averageReactionLabel = "Yanıtların çoğunlukla hızlı bir ilk yönelimle ilerledi."
  else if (avgReactionMs > 3500) averageReactionLabel = "Bazı sorularda kararını vermeden önce daha uzun düşündün."
  else averageReactionLabel = "Yanıtların genelde kısa bir tartma alanından sonra şekillendi."

  const changeCount = base?.evidence?.answerChangeCount || 0
  const answerChangeLabel = changeCount > 0
    ? "Bazı seçimlerde ilk yöneliminden sonra yeniden tartma görüldü."
    : "Cevapların çoğunlukla ilk seçtiğin yönde kaldı."

  const cameraMode = inferCameraMode(base?.evidence || {})
  
  const faceAnswerLabel = cameraMode === 'with_camera'
    ? "Anlık sinyallerin cevaplarınla birlikte sınırlı ve destekleyici bir okuma verdi."
    : "Bu oturumda kamera sinyali kullanılmadı."

  const routeLabel = "Farklı bağlamlarda benzer karar tonunu korudun."

  const signals = cameraMode === 'with_camera'
    ? [
        "Cevap tercihleri",
        "Tepki süresi",
        "Cevap değiştirme",
        "Yüz ifadesi",
        "Duygu yoğunluğu",
        "Duygu seyri",
        "Yüz-cevap uyumu",
        "Adaptif soru rotası"
      ]
    : [
        "Cevap tercihleri",
        "Tepki süresi",
        "Cevap değiştirme",
        "Adaptif soru rotası"
      ]

  const systemDesc = cameraMode === 'with_camera'
    ? "Bu okuma; cevap tercihlerin, tepki süren, cevap değiştirme davranışın ve anlık sinyallerin birlikte değerlendirilmesiyle hazırlandı."
    : "Bu okuma; cevap tercihlerin, tepki süren, cevap değiştirme davranışın ve adaptif soru rotan üzerinden hazırlandı. Bu oturumda kamera sinyali kullanılmadı."

  /* ── Mini kişi özeti ── */
  const secondAxisLabel = (base?.highlights?.strongestAxes?.[1]?.label || '').toLocaleLowerCase('tr-TR')
  const avgReaction = avgReactionMs < 1500 ? 'hızlı' : avgReactionMs > 3500 ? 'düşünerek' : 'dengeli'

  const miniSummaryMap = {
    'İlişki Okuyucusu': {
      hızlı: `Karşı tarafın sinyallerini hızlıca okuyup kendi adımını buna göre ayarlıyorsun. ${secondAxisLabel ? `Özellikle ${secondAxisLabel} çizgisinde bu refleks belirgin.` : ''}`,
      dengeli: `Kararlarında hem kendi ihtiyacını hem karşı tarafın durumunu birlikte tartıyorsun. Bu denge, ilişki kurarken sana esnek bir alan açıyor.`,
      düşünerek: `Karşı tarafı hesaba katarken acele etmiyorsun — önce durumu okuyup sonra adım atıyorsun. Bu temkinli yaklaşım bu testte belirgin hale geldi.`,
    },
    'Düşünerek Yönlenen': {
      hızlı: `İlk izlenimin güçlü ama kararı kapatmadan önce kısa bir iç kontrol yapma eğilimin var. Bu testte düşünme ve sezgi arasındaki dengen dikkat çekti.`,
      dengeli: `Sezginle mantığın arasında kısa bir denge kurarak ilerliyorsun. Kararlarında hem hıza hem derinliğe alan açan bir ritmin var.`,
      düşünerek: `Kararlarını vermeden önce durumu birden fazla açıdan tartıyorsun. Bu testte düşünerek ilerleme eğilimin net biçimde görünüyor.`,
    },
    'Baskıda Denge Arayan': {
      hızlı: `Baskı altında hızlı refleks gösterirken aynı anda dengeyi koruma çaban dikkat çekiyor. Gerilim anlarında dağılmadan yön buluyorsun.`,
      dengeli: `Baskı anlarında ne çok hızlanıyor ne de donuyorsun — kendi ritminle ilerliyorsun. Bu denge bu testte belirgin hale geldi.`,
      düşünerek: `Baskı altında acele etmek yerine alan açıp düşünmeyi tercih ediyorsun. Bu temkinli tutum, gerilimli anlarda sana kontrol sağlıyor.`,
    },
    'Temkinli Açılan': {
      hızlı: `Temkinli bir başlangıç yapıp ardından hızla açılıyorsun. Güven duyduktan sonra adım atma hızın dikkat çekici.`,
      dengeli: `Yeni bir adım atmadan önce güven aralığını yokluyorsun. Hazır hissettiğinde ise kararlı bir biçimde ilerliyorsun.`,
      düşünerek: `Belirsizlikte acele etmek yerine işaretleri okuyup bekleyerek ilerliyorsun. Bu temkinli çizgi, bu testte net biçimde görünüyor.`,
    },
    'Kendini Yoklayan': {
      hızlı: `Hızlı karar alırken bile kısa bir iç yoklama yapma eğilimin var. Bu testte kendini değerlendirme biçimin öne çıktı.`,
      dengeli: `Kararlarında kendi iç pusulanı kontrol ediyorsun. Bu testte kendine dönüp bakma ve tartma eğilimin belirginleşti.`,
      düşünerek: `Adım atmadan önce "bu gerçekten benim mi?" diye sorgulama eğilimin bu testte tekrarlandı. Kendine dönük bir farkındalık çizgin var.`,
    },
    'Duygu Tonunu İzleyen': {
      hızlı: `Duygularını hızla fark edip ama hemen dışa vurmadan yönetme eğilimin var. Bu testte duygu tonunu izleme biçimin dikkat çekti.`,
      dengeli: `Duygusal tepkilerin ile kararların arasında dengeli bir geçiş kuruyorsun. Duygunu bastırmadan ama taşırmadan ilerliyorsun.`,
      düşünerek: `Duygunu hemen dışarıya taşımak yerine önce içeride tartıyorsun. Bu testte duygu ve karar arasındaki mesafeyi yönetme biçimin öne çıktı.`,
    },
    'Dengeli Tartıcı': {
      hızlı: `Birden fazla işareti hızlıca değerlendirip dengeleyerek ilerliyorsun. Tek bir yöne saplanmak yerine geniş bir açıyla karar verme eğilimin var.`,
      dengeli: `Kararlarında tek bir işarete değil, birden fazla sinyale birlikte bakıyorsun. Bu dengeli tartma biçimi, bu testte belirgin bir çizgi oluşturdu.`,
      düşünerek: `Farklı işaretleri tartarak ve her birinin ağırlığını ölçerek ilerliyorsun. Bu testte karar verme sürecindeki denge arayışın net biçimde görünüyor.`,
    },
  }

  const modeSummaries = miniSummaryMap[modeTitle] || miniSummaryMap['Dengeli Tartıcı']
  const miniSummary = modeSummaries[avgReaction] || modeSummaries['dengeli']

  return {
    profileMode: {
      title: modeTitle,
      description: modeDesc
    },
    miniSummary,
    reflectionQuestion,
    signalSummaryCard: {
      averageReactionLabel,
      answerChangeLabel,
      faceAnswerLabel,
      routeLabel
    },
    systemReadSummary: {
      title: "Bu okuma nasıl oluşturuldu?",
      description: systemDesc,
      signals
    }
  }
}

export function mergeAiCopyWithFallback(aiCopy, fallbackCopy) {
  return {
    asama1_profil: aiCopy?.asama1_profil || fallbackCopy.asama1_profil,
    asama1_kanitlar: (Array.isArray(aiCopy?.asama1_kanitlar) && aiCopy.asama1_kanitlar.length > 0) ? aiCopy.asama1_kanitlar : fallbackCopy.asama1_kanitlar,
    asama2_karsilastirma: aiCopy?.asama2_karsilastirma || fallbackCopy.asama2_karsilastirma,
    asama2_yorum: aiCopy?.asama2_yorum || fallbackCopy.asama2_yorum,
    asama3_tutarsizlik_veya_kapanis: aiCopy?.asama3_tutarsizlik_veya_kapanis || fallbackCopy.asama3_tutarsizlik_veya_kapanis,
    reflection_question: aiCopy?.reflection_question || fallbackCopy.reflection_question,
    _source: aiCopy && Object.keys(aiCopy).length > 0
      ? 'ai_partial_copy'
      : 'template_fallback',
  }
}

export function composeFinalResult(base, aiCopy) {
  const source = aiCopy?._source || 'ai_evidence_copy'
  const finalCopy = {
    asama1_profil: normalizeText(aiCopy?.asama1_profil || ''),
    asama1_kanitlar: Array.isArray(aiCopy?.asama1_kanitlar) ? aiCopy.asama1_kanitlar.map(k => normalizeText(k)) : [],
    asama2_karsilastirma: normalizeText(aiCopy?.asama2_karsilastirma || ''),
    asama2_yorum: normalizeText(aiCopy?.asama2_yorum || ''),
    asama3_tutarsizlik_veya_kapanis: normalizeText(aiCopy?.asama3_tutarsizlik_veya_kapanis || ''),
    reflection_question: normalizeText(aiCopy?.reflection_question || ''),
  }

  return {
    version: 'result_v3',
    source,
    eksen_skorlari: base.scores,
    evidence: base.evidence || null,
    productInsight: buildDeterministicProductInsight(base),
    axis_details: base.axisDetails,
    chart_rows: base.chartRows,
    highlights: base.highlights,
    comparison: base.comparison,
    tutarsizlik: base.tutarsizlik,
    ai_copy: finalCopy,
    sonuc: {
      ...finalCopy
    },
    meta: {
      generatedAt: new Date().toISOString(),
      userCount: base.averageContext.userCount,
      averageIsReal: base.averageContext.isAboveThreshold,
      averageContext: base.averageContext,
      pool2RouteMeta: base?.meta?.pool2RouteMeta || null,
      aiCopySource: source,
      aiCopyError: aiCopy?.error || null
    },
  }
}
