import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTestContext } from '../context/TestContext'
import { useFaceTracking } from '../context/FaceTrackingContext'
import { getAverageScores, saveUserScores } from '../services/firebaseService'
import { AXIS_CONFIG, buildChartRows } from '../utils/resultEngine'

function fallbackStrongestAxes(scores = {}) {
  return AXIS_CONFIG.map((axis) => ({
    key: axis.key,
    label: axis.label,
    score: typeof scores[axis.key] === 'number' ? scores[axis.key] : 0.52,
  }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
}

function cleanAxisPoleLabel(label = '') {
  const cleaned = String(label)
    .replace(/^Daha\s+/i, '')
    .replace(/^daha\s+/i, '')
    .trim()
  if (!cleaned) return ''
  return cleaned.charAt(0).toLocaleUpperCase('tr-TR') + cleaned.slice(1).toLocaleLowerCase('tr-TR')
}

function sanitizeUserFacingSignalLabel(label, cameraMode) {
  if (!label) return null
  const lower = label.toLocaleLowerCase('tr-TR')
  const hasSystemRouteLanguage =
    lower.includes('ikinci bölüm') ||
    lower.includes('rota') ||
    lower.includes('sistem') ||
    lower.includes('sorular') ||
    lower.includes('yöneldi') ||
    lower.includes('hazırlandı')

  if (hasSystemRouteLanguage) {
    return cameraMode === 'without_camera'
      ? 'Farklı sorularda benzer cevap yönelimleri tekrarlandı.'
      : 'Farklı bağlamlarda benzer karar tonunu korudun.'
  }

  return label
}

const FALLBACK_PRODUCT_INSIGHT = {
  profileMode: {
    title: 'Dengeli Tartıcı',
    description: 'Bu testte cevapların birkaç farklı işareti birlikte değerlendirerek ilerlediğini düşündürüyor.',
  },
  miniSummary: 'Kararlarında tek bir işarete değil, birden fazla sinyale birlikte bakıyorsun. Bu dengeli tartma biçimi, bu testte belirgin bir çizgi oluşturdu.',
  reflectionQuestion: 'Bir seçimi yapmadan önce hangi işaretin yeterli olduğuna nasıl karar veriyorsun?',
  signalSummaryCard: {
    averageReactionLabel: 'Tepki süresi verisi bu testte sınırlı kaldı.',
    answerChangeLabel: 'Cevap değiştirme görülmedi.',
    faceAnswerLabel: 'Yüz-cevap uyumu bu testte sınırlı veriyle değerlendirildi.',
    routeLabel: 'İkinci bölüm, ilk cevaplarından gelen genel yönelime göre derinleşti.',
  },
  systemReadSummary: {
    title: 'Bu okuma nasıl oluşturuldu?',
    description:
      'Anima bu sonucu yalnızca seçtiğin cevaplara göre üretmedi. Tepki süren, cevap değiştirme davranışın, soru bazlı yüz-cevap uyumu ve ikinci bölümde seçilen adaptif soru rotası birlikte değerlendirildi.',
    signals: [
      'Cevap tercihleri',
      'Yüz ifadesi',
      'Duygu yoğunluğu',
      'Duygu seyri',
      'Yüz-cevap uyumu',
      'Tepki süresi',
      'Cevap değiştirme',
      'Adaptif Pool2 rotası',
    ],
  },
}

export default function Result() {
  const navigate = useNavigate()
  const { finalResults, isScoreSaved, setIsScoreSaved, resetTestState, cameraMode } = useTestContext()
  const { resetFaceTracking } = useFaceTracking()

  const [averageScores, setAverageScores] = useState(null)

  useEffect(() => {
    if (!finalResults) {
      navigate('/')
      return
    }

    const initData = async () => {
      try {
        if (!isScoreSaved) {
          setIsScoreSaved(true)
          await saveUserScores(finalResults?.eksen_skorlari || {})
        }
      } catch (error) {
        console.warn('[Result] saveUserScores failed:', error)
      }

      try {
        const avg = await getAverageScores()
        setAverageScores(avg)
      } catch (error) {
        console.warn('[Result] getAverageScores failed:', error)
      }
    }

    initData()
  }, [finalResults, isScoreSaved, setIsScoreSaved, navigate])

  const chartRows = useMemo(() => {
    return buildChartRows({
      scores: finalResults?.eksen_skorlari || {},
      averageContext: averageScores || finalResults?.meta?.averageContext || null,
    })
  }, [averageScores, finalResults])

  const strongestAxes = useMemo(() => {
    if (Array.isArray(finalResults?.highlights?.strongestAxes) && finalResults.highlights.strongestAxes.length > 0) {
      return finalResults.highlights.strongestAxes
    }
    return fallbackStrongestAxes(finalResults?.eksen_skorlari || {})
  }, [finalResults])

  const productInsight = finalResults?.productInsight || FALLBACK_PRODUCT_INSIGHT
  const profileMode = productInsight?.profileMode || FALLBACK_PRODUCT_INSIGHT.profileMode
  const signalSummaryCard =
    productInsight?.signalSummaryCard || FALLBACK_PRODUCT_INSIGHT.signalSummaryCard
  const systemReadSummary =
    productInsight?.systemReadSummary || FALLBACK_PRODUCT_INSIGHT.systemReadSummary
  const reflectionQuestion =
    productInsight?.reflectionQuestion || FALLBACK_PRODUCT_INSIGHT.reflectionQuestion
  const rawSignalLabels = [
    signalSummaryCard.averageReactionLabel,
    signalSummaryCard.answerChangeLabel,
    cameraMode === 'without_camera' ? null : signalSummaryCard.faceAnswerLabel,
    signalSummaryCard.routeLabel,
  ].filter(Boolean)
  const signalLabels = rawSignalLabels.map(label => sanitizeUserFacingSignalLabel(label, cameraMode)).filter(Boolean)
  const readSignals = Array.isArray(systemReadSummary?.signals)
    ? systemReadSummary.signals.filter(Boolean)
    : FALLBACK_PRODUCT_INSIGHT.systemReadSummary.signals
  const filteredReadSignals = cameraMode === 'without_camera'
    ? readSignals.filter(
        (signal) =>
          signal !== 'Yüz ifadesi' &&
          signal !== 'Duygu yoğunluğu' &&
          signal !== 'Duygu seyri' &&
          signal !== 'Yüz-cevap uyumu',
      )
    : readSignals

  const handleFinish = () => {
    resetFaceTracking()
    resetTestState()
    navigate('/')
  }

  if (!finalResults) {
    return null
  }

  return (
    <main className="result-shell result-v2">
      <section className="result-hero result-card profile-mode-card">
        <p className="result-kicker">Bugünkü Anima Modun</p>
        <h1 className="profile-mode-title">{profileMode.title}</h1>
        <p className="profile-mode-description">{profileMode.description}</p>
        <p className="result-helper-text">
          {productInsight?.miniSummary || 'Bu mod, bu testte kararlarının hangi tonda öne çıktığını gösterir.'}
        </p>

        <div className="highlight-grid" style={{ marginTop: '20px' }}>
          {strongestAxes.map((axis) => (
            <div className="highlight-chip" key={axis.key}>
              <strong>{axis.label}</strong>
              <span>Bu testte %{Math.round((axis.score || 0.52) * 100)} öne çıktı</span>
            </div>
          ))}
        </div>
        <p className="result-context-note">
          Öne çıkma oranı, ilgili eksenin cevapların ve sinyallerin içinde ne kadar görünür olduğunu anlatır; iyi/kötü puan değildir.
        </p>
      </section>

      <section className="result-card">
        <p className="result-kicker">Aşama 1</p>
        <h2>Bu mod neden öne çıktı?</h2>
        <p className="result-context-note" style={{ marginBottom: '12px' }}>
          Bu bölüm, bugünkü Anima modunu oluşturan karar izlerini açıklar.
        </p>
        <p className="page-text" style={{ marginBottom: '16px' }}>{finalResults?.sonuc?.asama1_profil || '-'}</p>
        
        {Array.isArray(finalResults?.sonuc?.asama1_kanitlar) && finalResults.sonuc.asama1_kanitlar.length > 0 && (
          <div className="signal-chip-grid">
            {finalResults.sonuc.asama1_kanitlar.map((kanit, idx) => (
              <span className="signal-chip" key={idx}>{kanit}</span>
            ))}
          </div>
        )}
      </section>

      <section className="result-card">
        <p className="result-kicker">Aşama 2</p>
        <h2>Anonim ortalamayla karşılaştırma</h2>
        <p className="result-context-note" style={{ marginBottom: '12px' }}>
          Bu bölüm, skorlarını anonim ortalama ile yan yana gösterir. Ortalama çizgisi diğer katılımcıların toplu eğilimini temsil eder.
        </p>
        <p className="page-text">{finalResults?.sonuc?.asama2_karsilastirma || '-'}</p>
        {finalResults?.sonuc?.asama2_yorum && (
          <p className="page-text result-emphasis" style={{ marginTop: '12px' }}>
            {finalResults.sonuc.asama2_yorum}
          </p>
        )}

        {!averageScores?.isAboveThreshold && (
          <div className="average-note">
            Anonim ortalama için 20 katılımcı eşiği henüz dolmadığı için grafik demo referansı ile gösteriliyor.
            <br />
            Şu an kayıtlı anonim sonuç: {averageScores?.userCount || 0}
          </div>
        )}

        {averageScores?.isAboveThreshold && (
          <p className="result-disclaimer">
            Şu an kayıtlı anonim sonuç: {averageScores?.userCount || 0}
          </p>
        )}

        <div className="axis-list">
          {chartRows.map((row) => (
            <div className="axis-card" key={row.key}>
              <div className="axis-card-head">
                <div>
                  <h3>{row.label}</h3>
                </div>
              </div>

              <div className="axis-bars">
                <div className="axis-pole-row">
                  <div className="axis-pole-spacer" />
                  <div className="axis-pole-spacer" />
                  <div className="axis-pole-labels">
                    <span>{cleanAxisPoleLabel(row.lowLabel)}</span>
                    <span>{cleanAxisPoleLabel(row.highLabel)}</span>
                  </div>
                </div>
                <div className="axis-bar-row">
                  <span className="axis-bar-label">Sen</span>
                  <strong className="axis-bar-value">%{row.userPercent}</strong>
                  <div className="axis-track">
                    <div className="axis-fill user" style={{ width: `${row.userPercent}%` }} />
                  </div>
                </div>
                <div className="axis-bar-row">
                  <span className="axis-bar-label">Ortalama</span>
                  <strong className="axis-bar-value">%{row.averagePercent}</strong>
                  <div className="axis-track">
                    <div className="axis-fill average" style={{ width: `${row.averagePercent}%` }} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="result-card">
        <p className="result-kicker">Aşama 3</p>
        <h2>Dikkat çeken desen</h2>
        <p className="result-context-note" style={{ marginBottom: '12px' }}>
          Bu bölüm, cevaplarında tekrar eden küçük ayrımları veya karar anındaki dikkat çekici deseni özetler.
        </p>
        <p className="page-text result-emphasis">
          {finalResults?.sonuc?.asama3_tutarsizlik_veya_kapanis || '-'}
        </p>
      </section>

      <section className="result-card insight-card">
        <p className="result-kicker">Test Sırasındaki Desen</p>
        <h2>
          {cameraMode === 'without_camera'
            ? 'Cevap odaklı okumadan görünen kısa izler'
            : '6 katmanlı okumadan görünen kısa izler'}
        </h2>
        <div className="signal-chip-grid">
          {signalLabels.map((label) => (
            <span className="signal-chip" key={label}>
              {label}
            </span>
          ))}
        </div>
      </section>

      <section className="result-card insight-card">
        <p className="result-kicker">Okuma Katmanı</p>
        <h2>{systemReadSummary.title}</h2>
        <p className="page-text">{systemReadSummary.description}</p>
        <div className="checklist-grid">
          {filteredReadSignals.map((signal) => (
            <span className="checklist-item" key={signal}>
              <span aria-hidden="true">✓</span>
              {signal}
            </span>
          ))}
        </div>
      </section>

      <section className="result-card reflection-card">
        <p className="result-kicker">Kendine Sor</p>
        <p>{finalResults?.sonuc?.reflection_question || reflectionQuestion}</p>
      </section>

      <div className="restart-row">
        <button type="button" onClick={handleFinish} className="btn-primary">
          Yeniden Dene
        </button>
      </div>
    </main>
  )
}
