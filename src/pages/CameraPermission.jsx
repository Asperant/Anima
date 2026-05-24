import { useNavigate } from 'react-router-dom'
import { useTestContext } from '../context/TestContext'
import { useFaceTracking } from '../context/FaceTrackingContext'

export default function CameraPermission() {
  const navigate = useNavigate()
  const { setCameraMode } = useTestContext()
  const {
    startCamera,
    isModelsLoaded,
    isCameraActive,
    emotionScore,
    faceSignalStatus,
    error,
  } = useFaceTracking()

  const hasUsableSignal = faceSignalStatus === 'detected' && emotionScore > 0.01

  const handleStartCamera = async () => {
    const started = await startCamera()
    if (started) {
      setCameraMode('with_camera')
    }
  }

  const handleContinueWithoutCamera = () => {
    setCameraMode('without_camera')
    navigate('/havuz1')
  }

  const handleContinueWithCamera = () => {
    setCameraMode('with_camera')
    navigate('/havuz1')
  }

  return (
    <main className="page-shell">
      <section className="page-content">
        <h1 className="page-title">Kamera ile Anlık Sinyal Okuması</h1>

        <p className="hero-copy">
          Kamera görüntün kaydedilmez. Yüz ifaden ve sinyal yoğunluğun yalnızca cihazında anlık olarak yorumlanır.
        </p>

        <div className="glass-card" style={{ marginTop: 24 }}>
          {/* Status Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            <span className={`status-pill ${isModelsLoaded ? 'success' : 'warning'}`}>
              Modeller: {isModelsLoaded ? 'Hazır' : 'Hazırlanıyor…'}
            </span>
            <span className={`status-pill ${isCameraActive ? 'success' : ''}`}>
              Kamera: {isCameraActive ? 'Aktif' : 'Kapalı'}
            </span>
            <span className={`status-pill ${faceSignalStatus === 'detected' && emotionScore > 0.01 ? 'success' : ''}`}>
              Sinyal: {isCameraActive
                ? (faceSignalStatus === 'detected' && emotionScore > 0.01 ? 'Yüz sinyali alınıyor' : 'Yüz aranıyor')
                : 'Kamera kapalı'}
            </span>
          </div>

          {/* Emotion Score */}
          {isCameraActive && (
            <div style={{
              textAlign: 'center',
              padding: '12px 16px',
              borderRadius: 14,
              background: 'rgba(139, 92, 246, 0.08)',
              border: '1px solid rgba(139, 92, 246, 0.15)',
              marginBottom: 20,
              fontSize: '0.9rem',
              color: 'var(--primary-2)',
              fontWeight: 600,
            }}>
              <div>
                {hasUsableSignal
                  ? `Anlık sinyal gücü: %${Math.round((emotionScore || 0) * 100)}`
                  : 'Yüz aranıyor'}
              </div>
              {!hasUsableSignal && (
                <div style={{ fontSize: '0.8rem', opacity: 0.8, marginTop: 4 }}>
                  Yüzünü kadrajda ve aydınlıkta tut.
                </div>
              )}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="status-card danger" style={{ marginBottom: 16, padding: '14px 18px' }}>
              <p className="status-title error" style={{ fontSize: '0.95rem' }}>
                Kamera erişimi reddedildi veya bulunamadı.
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="form-grid">
            {!isCameraActive ? (
              <>
                <button type="button" className="btn-primary" onClick={handleStartCamera}>
                  Kamerayı Başlat
                </button>

                <button
                  type="button"
                  className="btn-secondary-text"
                  onClick={handleContinueWithoutCamera}
                >
                  Kamera olmadan devam et
                </button>

                <p className="camera-skip-note">
                  Kamera olmadan devam edersen okuma, yüz sinyali yerine cevap tercihlerin, tepki süren ve cevap değiştirme davranışın üzerinden daha sınırlı oluşturulur.
                </p>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleContinueWithCamera}
                >
                  Teste Geç
                </button>
                <p className="camera-skip-note">
                  Anlık sinyal okuması açık. Hazırsan teste geçebilirsin.
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
