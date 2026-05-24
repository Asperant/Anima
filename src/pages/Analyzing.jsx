import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTestContext } from '../context/TestContext'
import { useFaceTracking } from '../context/FaceTrackingContext'
import { getAverageScores } from '../services/firebaseService'
import { generateResults } from '../services/aiService'

export default function Analyzing() {
  const navigate = useNavigate()
  const { stopCamera } = useFaceTracking()
  const analysisStartedRef = useRef(false)
  const [aiQueueStatus, setAiQueueStatus] = useState(null)

  const {
    userInfo,
    havuz1Data,
    havuz2Data,
    pool2RouteMeta,
    analyzingStatus,
    setAnalyzingStatus,
    setFinalResults,
  } = useTestContext()

  const handleRetryAnalysis = () => {
    setAiQueueStatus(null)
    analysisStartedRef.current = false
    setAnalyzingStatus('idle')
  }

  useEffect(() => {
    stopCamera()
  }, [stopCamera])

  useEffect(() => {
    if (analysisStartedRef.current) return
    if (analyzingStatus !== 'idle') return
    analysisStartedRef.current = true

    const runAnalysis = async () => {
      const cinsiyet = userInfo?.cinsiyet
      const yasAraligi = userInfo?.yasAraligi

      if (!cinsiyet || !yasAraligi) {
        setAnalyzingStatus('error')
        return
      }

      const tumVeri = {
        havuz1: havuz1Data,
        havuz2: havuz2Data,
        pool2RouteMeta,
      }
      if (havuz1Data.length === 0 && havuz2Data.length === 0) {
        setAnalyzingStatus('error')
        return
      }

      setAnalyzingStatus('loading')

      try {
        let averageContext = null
        try {
          averageContext = await getAverageScores()
        } catch (error) {
          console.warn('[Analyzing] Ortalama bağlam verisi alınamadı:', error)
        }

        let data
        try {
          data = await generateResults(tumVeri, cinsiyet, yasAraligi, averageContext, {
            onAiJobUpdate: setAiQueueStatus,
          })
        } catch (queueError) {
          try {
            const parsedError = JSON.parse(queueError.message)
            setAiQueueStatus(parsedError)
            setAnalyzingStatus('queue_error')
            return
          } catch {
            setAnalyzingStatus('error')
            return
          }
        }

        if (!data || !data.eksen_skorlari || !data.sonuc) {
          setAnalyzingStatus('error')
          return
        }

        setFinalResults(data)
        setAnalyzingStatus('success')
      } catch {
        setAnalyzingStatus('error')
      }
    }

    runAnalysis()
  }, [
    analyzingStatus,
    userInfo?.cinsiyet,
    userInfo?.yasAraligi,
    navigate,
    setFinalResults,
    setAnalyzingStatus,
    havuz1Data,
    havuz2Data,
    pool2RouteMeta,
  ])

  useEffect(() => {
    if (analyzingStatus === 'success') {
      navigate('/sonuc')
    }
  }, [analyzingStatus, navigate])

  if (analyzingStatus === 'error' || analyzingStatus === 'queue_error') {
    const isQueueError = analyzingStatus === 'queue_error'
    return (
      <main className="page-shell status">
        <section className="status-card danger">
          <h1 className="status-title error">
            {isQueueError ? 'Analiz kuyruğu şu anda yoğun' : 'Analiz sırasında bir hata oluştu.'}
          </h1>
          <p className="page-text" style={{ marginTop: 12 }}>
            {isQueueError
              ? 'Test cevapların bu oturumda korunuyor. Biraz bekleyip aynı cevaplarla yeniden analiz kuyruğuna girmeyi deneyebilirsin.'
              : 'Bağlantını kontrol edip tekrar deneyebilirsin.'}
          </p>
          {isQueueError ? (
            <button
              type="button"
              className="btn-primary"
              style={{ marginTop: 20 }}
              onClick={handleRetryAnalysis}
            >
              Tekrar Dene
            </button>
          ) : null}
        </section>
      </main>
    )
  }

  return (
    <main className="page-shell status">
      <section className="status-card">
        <div className="loading-orb" />
        <h1 className="status-title">
          {aiQueueStatus?.status === 'queued'
            ? 'Analiz kuyruğundasın'
            : aiQueueStatus?.status === 'processing'
            ? 'Analiz metnin hazırlanıyor'
            : 'Profilin oluşturuluyor'}
        </h1>
        <p className="page-text" style={{ marginTop: 12 }}>
          {aiQueueStatus?.status === 'queued'
            ? `Sıradaki konumun: ${aiQueueStatus.position}. Yerel AI sonuç metinlerini sırayla hazırlıyor. Test cevapların korunuyor.`
            : aiQueueStatus?.status === 'processing'
            ? 'Bu işlem yaklaşık 10 saniye sürebilir. Cevapların korunuyor.'
            : 'Cevapların, tepki süren ve anlık sinyallerin birlikte yorumlanıyor. Cevapların korunuyor.'}
        </p>
        <div className="loading-dots">
          <span /><span /><span />
        </div>
      </section>
    </main>
  )
}
