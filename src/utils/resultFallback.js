// ─────────────────────────────────────────────────────
// Anima — Local Fallback Result Generator
// Produces Result.jsx-compatible output when Groq API is unavailable
// ─────────────────────────────────────────────────────

/* ── Helpers ── */

export function clamp(value, min = 0.18, max = 0.86) {
  return Math.min(max, Math.max(min, value))
}

export function flattenAnswers(tumVeri) {
  const answers = []
  if (Array.isArray(tumVeri?.havuz1)) {
    answers.push(...tumVeri.havuz1)
  }
  if (Array.isArray(tumVeri?.havuz2)) {
    answers.push(...tumVeri.havuz2)
  }
  return answers
}

export function averageReactionTime(answers) {
  const times = answers
    .map((a) => a?.sinyalVerisi?.tepki_suresi)
    .filter((t) => typeof t === 'number' && t > 0)
  if (times.length === 0) return 2000
  return times.reduce((sum, t) => sum + t, 0) / times.length
}

export function countAnswerChanges(answers) {
  return answers.filter((a) => a?.sinyalVerisi?.cevap_degistirme === true).length
}

export function countUyumsuzSignals(answers) {
  return answers.filter((a) => a?.sinyalVerisi?.yuz_cevap_uyumu === 'uyumsuz').length
}

export function getEmotionScore(answers) {
  const positive = ['mutlu', 'notr']
  const negative = ['uzgun', 'korkmus', 'kizgin', 'igrenmis']

  let posCount = 0
  let negCount = 0
  let total = 0

  for (const a of answers) {
    const emotion = a?.sinyalVerisi?.yuz_ifadesi
    if (!emotion) continue
    total++
    const lower = String(emotion).toLowerCase()
    if (positive.includes(lower)) posCount++
    if (negative.includes(lower)) negCount++
  }

  if (total === 0) return 0.52
  const ratio = posCount / total
  if (ratio > 0.6) return 0.62
  if (negCount / total > 0.5) return 0.46
  return 0.52
}

export function textIncludesAny(text, keywords) {
  if (typeof text !== 'string') return false
  const lower = text.toLowerCase()
  return keywords.some((k) => lower.includes(k))
}

export function normalizeSelectedText(secilenCevap) {
  if (typeof secilenCevap === 'string') return secilenCevap.toLowerCase()
  if (Array.isArray(secilenCevap)) return secilenCevap.map((s) => String(s).toLowerCase()).join(' ')
  return ''
}

/* ── Main fallback generator ── */

export function createFallbackResults(tumVeri, cinsiyet, yasAraligi, reason = 'fallback') {
  const answers = flattenAnswers(tumVeri)
  const avgReaction = averageReactionTime(answers)
  const changeCount = countAnswerChanges(answers)
  const uyumsuzCount = countUyumsuzSignals(answers)
  const totalAnswers = answers.length || 1
  const changeRatio = changeCount / totalAnswers
  const emotionBase = getEmotionScore(answers)

  // Combine all selected answer texts for keyword analysis
  const allAnswerText = answers.map((a) => normalizeSelectedText(a?.secilenCevap)).join(' ')

  // Average face intensity
  const intensities = answers
    .map((a) => a?.sinyalVerisi?.yuz_yogunlugu)
    .filter((v) => typeof v === 'number')
  const avgIntensity = intensities.length > 0
    ? intensities.reduce((s, v) => s + v, 0) / intensities.length
    : 0.4

  /* ── dusunme_tarzi ── */
  let dusunmeTarzi =
    avgReaction < 1000 ? 0.35 : avgReaction <= 3000 ? 0.52 : 0.68
  if (changeRatio > 0.3) dusunmeTarzi += 0.06
  dusunmeTarzi = clamp(dusunmeTarzi)

  /* ── duygusal_durum ── */
  let duygusalDurum = emotionBase
  // Small intensity effect
  if (avgIntensity > 0.7) duygusalDurum += 0.03
  duygusalDurum = clamp(duygusalDurum)

  /* ── iletisim_tarzi ── */
  let iletisimTarzi = 0.52
  const openKeywords = ['sohbet', 'konuş', 'sorarım', 'paylaşırım', 'katılırım', 'dinlerim', 'anlatırım', 'konuşurum']
  const closedKeywords = ['beklerim', 'izlerim', 'uzak', 'sonra', 'tek başıma', 'sessiz']
  if (textIncludesAny(allAnswerText, openKeywords)) iletisimTarzi += 0.10
  if (textIncludesAny(allAnswerText, closedKeywords)) iletisimTarzi -= 0.08
  iletisimTarzi = clamp(iletisimTarzi)

  /* ── baski_altindaki_davranis ── */
  let baskiDavranis = 0.52
  const activeKeywords = ['hızla', 'hemen', 'çözüm', 'harekete', 'başlatırım', 'uyum sağlarım']
  if (changeRatio > 0.3 && uyumsuzCount >= 2) baskiDavranis = 0.46
  else if (textIncludesAny(allAnswerText, activeKeywords)) baskiDavranis = 0.62
  baskiDavranis = clamp(baskiDavranis)

  /* ── oz_algi ── */
  let ozAlgi = 0.52
  if (uyumsuzCount >= 2) ozAlgi = 0.48
  if (changeRatio > 0.35) ozAlgi = 0.49
  ozAlgi = clamp(ozAlgi)

  /* ── empati_duzeyi ── */
  let empatiDuzeyi = 0.55
  const empathyKeywords = ['dinlerim', 'anlamaya', 'sorarım', 'destek', 'arkadaş', 'önemli', 'ihtiyaç', 'dinlemeye']
  if (textIncludesAny(allAnswerText, empathyKeywords)) empatiDuzeyi = 0.62
  empatiDuzeyi = clamp(empatiDuzeyi)

  /* ── risk_alma_egilimi ── */
  let riskAlma = 0.50
  const riskHighKeywords = ['başlatırım', 'denerim', 'katılırım', 'hemen', 'yeni', 'adım atarım', 'başlarım']
  const riskLowKeywords = ['beklerim', 'izlerim', 'sonra', 'temkinli', 'korumaya']
  if (textIncludesAny(allAnswerText, riskHighKeywords)) riskAlma += 0.10
  if (textIncludesAny(allAnswerText, riskLowKeywords)) riskAlma -= 0.08
  riskAlma = clamp(riskAlma)

  /* ── Tutarsızlık ── */
  const hasTutarsizlik = uyumsuzCount >= 2 || (changeRatio > 0.3 && uyumsuzCount >= 1)

  /* ── Sonuç metinleri ── */
  const asama1_profil =
    'Cevaplarında benzer durumlarda kararını önce tartma, sonra yönünü netleştirme eğilimi tekrar ediyor. ' +
    'Bu çizgi, bugünkü modunun temel gerekçesini oluşturuyor.'

  const asama2_karsilastirma =
    'Anonim ortalamayla karşılaştırıldığında bazı alanlarda daha dengeli, bazı alanlarda ise daha seçici bir profil çiziyorsun. ' +
    'Grafikler bu farkı eksenler üzerinden gösteriyor.'

  const asama3_tutarsizlik_veya_kapanis = hasTutarsizlik
    ? 'Bir şey dikkatimizi çekti: bazı cevaplarında sakin ve net bir tutum seçerken, anlık sinyallerin daha temkinli bir iç tepkiye işaret etmiş olabilir. ' +
      'Bu bir çelişki değil; bazen dışarıya verdiğimiz cevapla içeride tarttığımız şey aynı anda görünür.'
    : 'Dikkat çekici bir şey fark ettik: cevapların ve anlık sinyallerin genel olarak birbirini destekleyen bir çizgi oluşturuyor. ' +
      'Bu da test boyunca oldukça tutarlı bir profil çizdiğini düşündürüyor.'

  return {
    eksen_skorlari: {
      dusunme_tarzi: Number(dusunmeTarzi.toFixed(2)),
      duygusal_durum: Number(duygusalDurum.toFixed(2)),
      iletisim_tarzi: Number(iletisimTarzi.toFixed(2)),
      baski_altindaki_davranis: Number(baskiDavranis.toFixed(2)),
      oz_algi: Number(ozAlgi.toFixed(2)),
      empati_duzeyi: Number(empatiDuzeyi.toFixed(2)),
      risk_alma_egilimi: Number(riskAlma.toFixed(2)),
    },
    tutarsizlik: {
      var_mi: hasTutarsizlik,
      eksen: hasTutarsizlik ? 'duygusal_durum' : '',
      aciklama: hasTutarsizlik
        ? 'Bazı cevaplarındaki tercihler ile anlık yüz sinyalleri arasında farklı yönelimler gözlemlendi.'
        : '',
    },
    sonuc: {
      asama1_profil,
      asama2_karsilastirma,
      asama3_tutarsizlik_veya_kapanis,
    },
    meta: {
      source: 'local_fallback',
      reason: String(reason),
    },
  }
}
