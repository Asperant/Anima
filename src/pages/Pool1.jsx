import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import QuestionCard from '../components/QuestionCard'
import { useTestContext } from '../context/TestContext'
import { useFaceTracking } from '../context/FaceTrackingContext'
import { generatePool1 } from '../services/aiService'

const MIN_POOL1_LOADING_MS = 1800

export default function Pool1() {
  const navigate = useNavigate()

  const { userInfo, addAnswer, cameraMode } = useTestContext()
  const { dominantEmotion, emotionScore, isCameraActive, startCamera } = useFaceTracking()

  const [isLoading, setIsLoading] = useState(true)
  const [sorular, setSorular] = useState([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)

  useEffect(() => {
    if (cameraMode === 'with_camera' && !isCameraActive) {
      startCamera()
    }
  }, [cameraMode, isCameraActive, startCamera])

  useEffect(() => {
    let cancelled = false

    const cinsiyet = userInfo?.cinsiyet
    const yasAraligi = userInfo?.yasAraligi

    if (!cinsiyet || !yasAraligi) {
      navigate('/')
      return () => {
        cancelled = true
      }
    }

    const fetchPool1Questions = async () => {
      const startedAt = Date.now()
      setIsLoading(true)
      try {
        const response = await generatePool1(cinsiyet, yasAraligi)
        const elapsed = Date.now() - startedAt
        const remaining = Math.max(0, MIN_POOL1_LOADING_MS - elapsed)
        await new Promise((resolve) => setTimeout(resolve, remaining))

        if (cancelled) return

        if (response?.error || !Array.isArray(response?.sorular)) {
          console.error('[Pool1] Sorular hazırlanamadı:', response?.details || response)
          setSorular([])
          setIsLoading(false)
          return
        }

        setSorular(response.sorular)
        setCurrentQuestionIndex(0)
        setIsLoading(false)
      } catch (error) {
        const elapsed = Date.now() - startedAt
        const remaining = Math.max(0, MIN_POOL1_LOADING_MS - elapsed)
        await new Promise((resolve) => setTimeout(resolve, remaining))
        if (cancelled) return
        console.error('[Pool1] Sorular hazırlanamadı:', error)
        setSorular([])
        setIsLoading(false)
      }
    }

    fetchPool1Questions()

    return () => {
      cancelled = true
    }
  }, [userInfo?.cinsiyet, userInfo?.yasAraligi, navigate])

  useEffect(() => {
    if ((currentQuestionIndex >= 4 || currentQuestionIndex >= sorular.length) && sorular.length > 0) {
      navigate('/yukleniyor-havuz2')
    }
  }, [currentQuestionIndex, sorular, navigate])

  const handleAnswer = ({
    soruId,
    secilenCevap,
    sinyalVerisi,
    questionMetadata,
    selectedOptionMetadata,
  }) => {
    addAnswer('havuz1', soruId, secilenCevap, sinyalVerisi, {
      questionMetadata,
      selectedOptionMetadata,
    })
    setCurrentQuestionIndex((prev) => prev + 1)
  }

  if (isLoading) {
    return (
      <main className="page-shell status">
        <section className="status-card">
          <div className="loading-orb" />
          <p className="eyebrow">Havuz 1</p>
          <h1 className="status-title">İlk keşif rotan hazırlanıyor</h1>
          <p className="page-text">Anima, başlangıç bilgilerine uygun kısa keşif sorularını hazırlıyor.</p>
          <div className="loading-dots">
            <span /><span /><span />
          </div>
        </section>
      </main>
    )
  }

  if (!sorular.length) {
    return (
      <main className="page-shell status">
        <section className="status-card danger">
          <h1 className="status-title error">Sorular hazırlanamadı.</h1>
          <p className="page-text">Birazdan tekrar deneyebilirsin.</p>
        </section>
      </main>
    )
  }

  const totalQuestions = Math.min(sorular.length, 4)
  const progressPercent = ((currentQuestionIndex + 1) / totalQuestions) * 100

  return (
    <main className="page-shell question-page">
      <div className="progress-wrap">
        <div className="progress-meta">
          <span>Keşif Sorusu {currentQuestionIndex + 1} / {totalQuestions}</span>
          <span>Havuz 1</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      {currentQuestionIndex < sorular.length && currentQuestionIndex < 4 ? (
        <QuestionCard
          question={sorular[currentQuestionIndex]}
          currentEmotion={dominantEmotion}
          currentEmotionScore={emotionScore}
          onAnswer={handleAnswer}
        />
      ) : null}
    </main>
  )
}
