import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTestContext } from '../context/TestContext'
import { useFaceTracking } from '../context/FaceTrackingContext'
import { generatePool2 } from '../services/aiService'

const MIN_POOL2_LOADING_MS = 3000

export default function LoadingPool2() {
  const navigate = useNavigate()
  const { isCameraActive, startCamera } = useFaceTracking()
  const fetchStartedRef = useRef(false)

  const {
    pool2Status,
    setPool2Status,
    havuz1Data,
    userInfo,
    cameraMode,
    setHavuz2Questions,
    setPool2RouteMeta,
  } = useTestContext()

  useEffect(() => {
    if (cameraMode === 'with_camera' && !isCameraActive) {
      startCamera()
    }
  }, [cameraMode, isCameraActive, startCamera])

  useEffect(() => {
    if (pool2Status !== 'idle') return

    const fetchQuestions = async () => {
      const startedAt = Date.now()
      const cinsiyet = userInfo?.cinsiyet
      const yasAraligi = userInfo?.yasAraligi

      if (!cinsiyet || !yasAraligi || havuz1Data.length === 0) {
        setPool2Status('error')
        return
      }

      if (fetchStartedRef.current) return
      fetchStartedRef.current = true

      setPool2Status('loading')

      try {
        const data = await generatePool2(havuz1Data, cinsiyet, yasAraligi)
        const elapsed = Date.now() - startedAt
        const remaining = Math.max(0, MIN_POOL2_LOADING_MS - elapsed)
        await new Promise((resolve) => setTimeout(resolve, remaining))

        if (data?.error || !Array.isArray(data?.sorular)) {
          console.error('[LoadingPool2] Havuz 2 soruları hazırlanamadı:', data?.details || data, {
            briefs: data?.briefs,
          })
          setPool2Status('error')
          return
        }

        setHavuz2Questions(data.sorular)
        setPool2RouteMeta({
          adaptiveState: data.adaptiveState || null,
          routeSummary: data.routeSummary || null,
          havuz1_analizi: data.havuz1_analizi || null,
        })
        if (import.meta.env.DEV) {
          console.info('[Pool2Route] Route meta saved', {
            hasAdaptiveState: Boolean(data.adaptiveState),
            hasRouteSummary: Boolean(data.routeSummary),
            hasPool1Analysis: Boolean(data.havuz1_analizi),
          })
        }
        setPool2Status('success')
      } catch (error) {
        const elapsed = Date.now() - startedAt
        const remaining = Math.max(0, MIN_POOL2_LOADING_MS - elapsed)
        await new Promise((resolve) => setTimeout(resolve, remaining))
        console.error('[LoadingPool2] Havuz 2 soruları hazırlanamadı:', error)
        setPool2Status('error')
      }
    }

    fetchQuestions()
  }, [pool2Status, havuz1Data, userInfo, setHavuz2Questions, setPool2RouteMeta, setPool2Status])

  useEffect(() => {
    if (pool2Status === 'success') {
      navigate('/havuz2')
    }
  }, [pool2Status, navigate])

  if (pool2Status === 'error') {
    return (
      <main className="page-shell status">
        <section className="status-card danger">
          <h1 className="status-title error">Sorular hazırlanamadı.</h1>
          <p className="page-text" style={{ marginTop: 12 }}>
            Birazdan tekrar deneyebilirsin.
          </p>
        </section>
      </main>
    )
  }

  return (
    <main className="page-shell status">
      <section className="status-card">
        <div className="loading-orb" />
        <p className="eyebrow">Havuz 2</p>
        <h1 className="status-title">İkinci bölüm kişiselleştiriliyor</h1>
        <p className="page-text" style={{ marginTop: 10 }}>
          İlk cevaplarından çıkan sinyallerle derinleşme rotan hazırlanıyor.
        </p>
        <div className="loading-dots">
          <span /><span /><span />
        </div>
      </section>
    </main>
  )
}
