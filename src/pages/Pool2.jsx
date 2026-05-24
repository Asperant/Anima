import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import QuestionCard from '../components/QuestionCard'
import { useTestContext } from '../context/TestContext'
import { useFaceTracking } from '../context/FaceTrackingContext'

export default function Pool2() {
  const navigate = useNavigate()

  const { userInfo, havuz2Questions, addAnswer, cameraMode } = useTestContext()
  const {
    dominantEmotion: currentEmotion,
    emotionScore,
    isCameraActive,
    startCamera,
  } = useFaceTracking()

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)

  useEffect(() => {
    if (cameraMode === 'with_camera' && !isCameraActive) {
      startCamera()
    }
  }, [cameraMode, isCameraActive, startCamera])

  useEffect(() => {
    if (!havuz2Questions || havuz2Questions.length === 0) {
      navigate('/')
    }
  }, [havuz2Questions, navigate])

  useEffect(() => {
    const totalQuestions = Math.min(havuz2Questions.length, 11)
    if (currentQuestionIndex >= totalQuestions && totalQuestions > 0) {
      navigate('/analiz-ediliyor')
    }
  }, [currentQuestionIndex, havuz2Questions, navigate])

  const handleAnswer = ({
    soruId,
    secilenCevap,
    sinyalVerisi,
    questionMetadata,
    selectedOptionMetadata,
  }) => {
    addAnswer('havuz2', soruId, secilenCevap, sinyalVerisi, {
      questionMetadata,
      selectedOptionMetadata,
    })
    setCurrentQuestionIndex((prev) => prev + 1)
  }

  if (!userInfo?.cinsiyet || !userInfo?.yasAraligi) {
    return null
  }

  if (!havuz2Questions || havuz2Questions.length === 0) {
    return null
  }

  const totalQuestions = Math.min(havuz2Questions.length, 11)
  const activeQuestions = havuz2Questions.slice(0, totalQuestions)
  const safeStep = Math.min(currentQuestionIndex + 1, totalQuestions)
  const progressPercent = (safeStep / totalQuestions) * 100

  return (
    <main className="page-shell question-page">
      <div className="progress-wrap">
        <div className="progress-meta">
          <span>Derinleşme Sorusu {currentQuestionIndex + 1} / {totalQuestions}</span>
          <span>Havuz 2</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      {currentQuestionIndex < totalQuestions ? (
        <QuestionCard
          question={activeQuestions[currentQuestionIndex]}
          currentEmotion={currentEmotion}
          currentEmotionScore={emotionScore}
          onAnswer={handleAnswer}
        />
      ) : null}
    </main>
  )
}
