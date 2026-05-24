import { useEffect, useRef, useState } from 'react'

/* ── Business-logic helpers (unchanged) ── */

function hesaplaDuyguSeyri(history) {
  const scores = history
    .map((item) => item?.score)
    .filter((score) => typeof score === 'number')

  if (scores.length < 2) return 'stabil'

  const firstScore = scores[0]
  const lastScore = scores[scores.length - 1]
  const trend = lastScore - firstScore

  if (trend > 0.2) return 'artan'
  if (trend < -0.2) return 'azalan'

  const maxScore = Math.max(...scores)
  const minScore = Math.min(...scores)

  if (maxScore - minScore > 0.3) return 'dalgali'

  return 'stabil'
}

function hesaplaYuzCevapUyumu({ cevapDegistirme, tepkiSuresi, currentEmotion }) {
  if (cevapDegistirme && (currentEmotion === 'Mutlu' || currentEmotion === 'Notr')) {
    return 'uyumsuz'
  }

  if (
    typeof tepkiSuresi === 'number' &&
    tepkiSuresi < 1000 &&
    (currentEmotion === 'Saskin' || currentEmotion === 'Korkmus')
  ) {
    return 'uyumsuz'
  }

  return 'uyumlu'
}

function areSelectionsDifferent(firstSelection, finalSelection) {
  return JSON.stringify(firstSelection) !== JSON.stringify(finalSelection)
}

/* ── UI helpers ── */

function getOptionValue(option) {
  return typeof option === 'string' ? option : option?.value
}

function getOptionLabel(option) {
  return typeof option === 'string' ? option : option?.label
}

function formatEtiketi(format) {
  switch (format) {
    case 'zorla_secim': return 'Seçim'
    case 'anlik_tepki': return 'İlk tepki'
    case 'siralama': return 'Sıralama'
    case 'cift_kutuplu_surgu': return 'Sürgü'
    default: return 'Soru'
  }
}

function getSignalUiLabel(currentEmotion) {
  if (!currentEmotion || currentEmotion === 'Yuz Algilanamadi') {
    return 'Sinyal bekleniyor'
  }
  return 'Sinyal aktif'
}

function toOptionMetadata(option) {
  if (!option || typeof option !== 'object') return null
  return {
    id: option.id ?? null,
    text: option.text ?? null,
    signal: option.signal ?? null,
    scores: option.scores ?? null,
    behaviorTags: Array.isArray(option.behaviorTags) ? option.behaviorTags : [],
    nextTopics: Array.isArray(option.nextTopics) ? option.nextTopics : [],
  }
}

function matchOptionMetadata(question, selectedValue, fallbackIndex = -1) {
  const bankOptions = Array.isArray(question?.questionBankOptions) ? question.questionBankOptions : null
  if (!bankOptions || bankOptions.length === 0) return null

  if (typeof selectedValue === 'string') {
    const direct = bankOptions.find((opt) => String(opt?.text || '').trim() === selectedValue.trim())
    if (direct) return toOptionMetadata(direct)
  }

  const optionTexts = Array.isArray(question?.secenekler) ? question.secenekler : []
  const textIndex = optionTexts.findIndex((item) => String(item) === String(selectedValue))
  const resolvedIndex = textIndex >= 0 ? textIndex : fallbackIndex

  if (resolvedIndex >= 0 && resolvedIndex < bankOptions.length) {
    return toOptionMetadata(bankOptions[resolvedIndex])
  }

  return null
}

function mapRankingMetadata(question, rankingOrder) {
  if (!Array.isArray(rankingOrder)) return null

  return rankingOrder.map((selection, index) => {
    const matched = matchOptionMetadata(question, selection, index)
    return {
      rank: index + 1,
      id: matched?.id ?? null,
      text: matched?.text ?? (typeof selection === 'string' ? selection : null),
      signal: matched?.signal ?? null,
      scores: matched?.scores ?? null,
      behaviorTags: matched?.behaviorTags ?? [],
      nextTopics: matched?.nextTopics ?? [],
    }
  })
}

function averageScores(leftScores, rightScores) {
  const left = leftScores && typeof leftScores === 'object' ? leftScores : {}
  const right = rightScores && typeof rightScores === 'object' ? rightScores : {}
  const keys = new Set([...Object.keys(left), ...Object.keys(right)])
  const result = {}

  for (const key of keys) {
    const leftValue = Number(left[key] ?? 0)
    const rightValue = Number(right[key] ?? 0)
    result[key] = (leftValue + rightValue) / 2
  }

  return result
}

function buildQuestionMetadata(question) {
  return {
    sourceNumber: question?.sourceNumber ?? null,
    pool: question?.pool ?? null,
    originalPool: question?.originalPool ?? null,
    format: question?.format ?? null,
    topic: question?.topic ?? null,
    routeRole: question?.routeRole ?? null,
    targetAxes: Array.isArray(question?.targetAxes) ? question.targetAxes : [],
    secondaryAxes: Array.isArray(question?.secondaryAxes) ? question.secondaryAxes : [],
    tags: Array.isArray(question?.tags) ? question.tags : [],
    note: question?.note ?? null,
  }
}

function buildSelectedOptionMetadata({ question, format, finalSelection, rankingOrder, rangeValue }) {
  if (format === 'siralama') {
    return mapRankingMetadata(question, rankingOrder)
  }

  if (format === 'cift_kutuplu_surgu') {
    const uclar = Array.isArray(question?.questionBankUclar) ? question.questionBankUclar : []
    const leftRaw = uclar[0] || null
    const rightRaw = uclar[1] || null
    const left = leftRaw
      ? {
          id: leftRaw.id ?? null,
          text: leftRaw.text ?? null,
          scores: leftRaw.scores ?? null,
          behaviorTags: Array.isArray(leftRaw.behaviorTags) ? leftRaw.behaviorTags : [],
        }
      : null
    const right = rightRaw
      ? {
          id: rightRaw.id ?? null,
          text: rightRaw.text ?? null,
          scores: rightRaw.scores ?? null,
          behaviorTags: Array.isArray(rightRaw.behaviorTags) ? rightRaw.behaviorTags : [],
        }
      : null

    const leaning = rangeValue < 45 ? 'left' : rangeValue > 55 ? 'right' : 'middle'

    let activeScores = null
    let activeBehaviorTags = []
    if (leaning === 'left') {
      activeScores = left?.scores ?? null
      activeBehaviorTags = left?.behaviorTags ?? []
    } else if (leaning === 'right') {
      activeScores = right?.scores ?? null
      activeBehaviorTags = right?.behaviorTags ?? []
    } else if (left?.scores || right?.scores) {
      activeScores = averageScores(left?.scores, right?.scores)
      activeBehaviorTags = Array.from(new Set([...(left?.behaviorTags || []), ...(right?.behaviorTags || [])]))
    }

    return {
      value: typeof finalSelection === 'number' ? finalSelection : rangeValue,
      left,
      right,
      leaning,
      activeScores,
      activeBehaviorTags,
    }
  }

  return matchOptionMetadata(question, finalSelection)
}

/* ── Component ── */

export default function QuestionCard({
  question,
  onAnswer,
  currentEmotion,
  currentEmotionScore,
}) {
  const startTimeRef = useRef(0)
  const emotionHistory = useRef([])
  const firstCompletedRankingRef = useRef(null)

  const [firstSelection, setFirstSelection] = useState(null)
  const [finalSelection, setFinalSelection] = useState(null)
  const [tepkiSuresi, setTepkiSuresi] = useState(null)
  const [rangeValue, setRangeValue] = useState(50)

  // Ranking state (tap-to-rank)
  const [rankingOrder, setRankingOrder] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const format = question?.format
  const optionList = question?.secenekler || []

  /* Reset on question change */
  useEffect(() => {
    startTimeRef.current = Date.now()
    emotionHistory.current = []
    firstCompletedRankingRef.current = null
    setFirstSelection(null)
    setFinalSelection(null)
    setTepkiSuresi(null)
    setRangeValue(50)
    setRankingOrder([])
    setIsSubmitting(false)
  }, [question?.id])

  /* Emotion tracking */
  useEffect(() => {
    emotionHistory.current.push({
      emotion: currentEmotion,
      score: currentEmotionScore,
      time: Date.now(),
    })
  }, [currentEmotion, currentEmotionScore])

  /* ── Interaction handlers ── */

  const markFirstInteraction = () => {
    if (tepkiSuresi === null) {
      setTepkiSuresi(Date.now() - startTimeRef.current)
    }
  }

  // zorla_secim / anlik_tepki
  const handleOptionClick = (optionValue) => {
    markFirstInteraction()
    if (firstSelection === null) setFirstSelection(optionValue)
    setFinalSelection(optionValue)
  }

  // cift_kutuplu_surgu
  const handleRangeChange = (event) => {
    const nextValue = Number(event.target.value)
    setRangeValue(nextValue)
    markFirstInteraction()
    if (firstSelection === null) setFirstSelection(nextValue)
    setFinalSelection(nextValue)
  }

  // siralama — tap to rank
  const handleRankingTap = (optionValue) => {
    markFirstInteraction()

    setRankingOrder((prev) => {
      let nextOrder
      const idx = prev.indexOf(optionValue)
      if (idx >= 0) {
        // Remove — numbers auto-update
        nextOrder = prev.filter((v) => v !== optionValue)
      } else {
        nextOrder = [...prev, optionValue]
      }

      // Update final selection
      setFinalSelection(nextOrder.length > 0 ? nextOrder : null)

      // Track first completed ranking
      if (
        nextOrder.length === optionList.length &&
        firstCompletedRankingRef.current === null
      ) {
        firstCompletedRankingRef.current = [...nextOrder]
        setFirstSelection([...nextOrder])
      }

      return nextOrder
    })
  }

  const clearRanking = () => {
    setRankingOrder([])
    setFinalSelection(null)
    firstCompletedRankingRef.current = null
    setFirstSelection(null)
    // tepkiSuresi not reset — user already interacted
  }

  /* ── canSubmit ── */

  const canSubmit =
    format === 'siralama'
      ? rankingOrder.length === optionList.length
      : finalSelection !== null

  /* ── Submit ── */

  const handleSubmit = () => {
    if (!canSubmit || isSubmitting) return
    setIsSubmitting(true)

    let cevapDegistirme
    if (format === 'siralama') {
      // Compare first completed ranking to final ranking
      cevapDegistirme = firstCompletedRankingRef.current
        ? areSelectionsDifferent(firstCompletedRankingRef.current, rankingOrder)
        : false
    } else {
      cevapDegistirme = areSelectionsDifferent(firstSelection, finalSelection)
    }

    const hesaplananDuyguSeyri = hesaplaDuyguSeyri(emotionHistory.current)
    const hesaplananUyumu = hesaplaYuzCevapUyumu({
      cevapDegistirme,
      tepkiSuresi,
      currentEmotion,
    })

    const secilenCevap = format === 'siralama' ? [...rankingOrder] : finalSelection
    const questionMetadata = buildQuestionMetadata(question)
    const selectedOptionMetadata = buildSelectedOptionMetadata({
      question,
      format,
      finalSelection,
      rankingOrder,
      rangeValue,
    })

    try {
      onAnswer({
        soruId: question?.id,
        secilenCevap,
        questionMetadata,
        selectedOptionMetadata,
        sinyalVerisi: {
          tepki_suresi: tepkiSuresi,
          cevap_degistirme: cevapDegistirme,
          yuz_ifadesi: currentEmotion,
          yuz_yogunlugu: currentEmotionScore,
          duygu_seyri: hesaplananDuyguSeyri,
          yuz_cevap_uyumu: hesaplananUyumu,
        },
      })
    } catch (error) {
      setIsSubmitting(false)
      throw error
    }
  }

  /* ── Render options ── */

  const renderOptions = () => {
    // Slider
    if (format === 'cift_kutuplu_surgu') {
      const left = question?.uclar?.[0] || 'Uç A'
      const right = question?.uclar?.[1] || 'Uç B'

      return (
        <div className="range-wrap">
          <div className="range-head">
            <span>{left}</span>
            <span>{right}</span>
          </div>
          <input type="range" min="0" max="100" value={rangeValue} onChange={handleRangeChange} />
          <p className="range-value">Seçim: %{rangeValue}</p>
        </div>
      )
    }

    // Tap-to-rank
    if (format === 'siralama') {
      return (
        <>
          <div className="ranking-helper">
            <p>Önceliğine göre kartlara sırayla dokun.</p>
            <span>{rankingOrder.length} / {optionList.length}</span>
          </div>

          <div className="rank-tap-grid">
            {optionList.map((option) => {
              const optionValue = getOptionValue(option)
              const optionLabel = getOptionLabel(option)
              const rankIndex = rankingOrder.indexOf(optionValue)
              const isRanked = rankIndex >= 0

              return (
                <button
                  key={optionValue}
                  type="button"
                  className={isRanked ? 'rank-card is-ranked' : 'rank-card'}
                  onClick={() => handleRankingTap(optionValue)}
                >
                  <span className="rank-card-label">{optionLabel}</span>
                  <span className="rank-badge">{isRanked ? rankIndex + 1 : '+'}</span>
                </button>
              )
            })}
          </div>

          {rankingOrder.length > 0 && (
            <button type="button" className="rank-reset" onClick={clearRanking}>
              Sıralamayı temizle
            </button>
          )}
        </>
      )
    }

    // Default: forced choice / instant reaction
    return (
      <div className="options-grid">
        {optionList.map((option) => {
          const optionValue = getOptionValue(option)
          const optionLabel = getOptionLabel(option)
          const isSelected = finalSelection === optionValue

          return (
            <button
              key={optionValue}
              type="button"
              onClick={() => handleOptionClick(optionValue)}
              className={isSelected ? 'option-button is-selected' : 'option-button'}
            >
              {optionLabel}
              <span className="option-check">✓</span>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <section className="glass-card">
      <div className="question-meta">
        <span>{formatEtiketi(format)}</span>
        <span>{getSignalUiLabel(currentEmotion)}</span>
      </div>

      <h2 className="question-title">{question?.soru}</h2>

      {renderOptions()}

      <div className="submit-row">
        <button type="button" onClick={handleSubmit} disabled={!canSubmit || isSubmitting} className="btn-primary">
          {isSubmitting ? 'Kaydediliyor...' : 'Devam Et'}
        </button>
      </div>
    </section>
  )
}
