import { useEffect, useMemo, useState } from 'react'
import { getAverageScores } from '../services/firebaseService'

const AXIS_LABELS = [
  { key: 'dusunme_tarzi', label: 'Karar öncesi tartma ve anlamlandırma' },
  { key: 'duygusal_durum', label: 'Anlık duygu tonunun görünürlüğü' },
  { key: 'iletisim_tarzi', label: 'Sosyal bağlamda ifade ve uyum' },
  { key: 'baski_altindaki_davranis', label: 'Zaman veya belirsizlik altında yönelim' },
  { key: 'oz_algi', label: 'Kendi konumunu fark etme biçimi' },
  { key: 'empati_duzeyi', label: 'Karşı tarafın sinyalini okuma eğilimi' },
  { key: 'risk_alma_egilimi', label: 'Belirsizlikte adım atma tonu' },
]

const FALLBACK_AVERAGE_DATA = {
  averages: {
    dusunme_tarzi: 0.6,
    duygusal_durum: 0.5,
    iletisim_tarzi: 0.7,
    baski_altindaki_davranis: 0.4,
    oz_algi: 0.5,
    empati_duzeyi: 0.6,
    risk_alma_egilimi: 0.5,
  },
  userCount: 0,
  isAboveThreshold: false,
}

const FALLBACK_LIVE_STATUS = {
  ok: true,
  activeAiRequests: 0,
  queuedAiRequests: 0,
  averageAiMs: null,
  completedAiJobs: 0,
}

export default function LiveDashboard() {
  const [averageData, setAverageData] = useState(FALLBACK_AVERAGE_DATA)
  const [liveStatus, setLiveStatus] = useState(FALLBACK_LIVE_STATUS)
  const [qrAvailable, setQrAvailable] = useState(true)
  const [slideIndex, setSlideIndex] = useState(0)
  const participantCount = averageData?.userCount || liveStatus?.completedAiJobs || 0

  // Carousel timer
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % 4)
    }, 7000)
    return () => window.clearInterval(intervalId)
  }, [])

  // Firebase Ortalama Data
  useEffect(() => {
    let cancelled = false

    const loadAverageData = async () => {
      try {
        const next = await getAverageScores()
        if (!cancelled && next) {
          setAverageData(next)
        }
      } catch (error) {
        console.warn('[LiveDashboard] Ortalama verisi alınamadı:', error)
      }
    }

    loadAverageData()
    const intervalId = window.setInterval(loadAverageData, 30_000)

    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [])

  // Live Status API
  useEffect(() => {
    let cancelled = false

    const loadLiveStatus = async () => {
      try {
        const response = await fetch('/api/live-status')
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const next = await response.json()
        if (!cancelled && next?.ok) {
          setLiveStatus(next)
        }
      } catch (error) {
        console.warn('[LiveDashboard] Live status alınamadı:', error)
      }
    }

    loadLiveStatus()
    const intervalId = window.setInterval(loadLiveStatus, 5_000)

    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [])

  // Mod Hesaplama (Slide 2)
  const todaysMode = useMemo(() => {
    const scores = averageData?.averages || {}
    const entries = Object.entries(scores).map(([k, v]) => ({ key: k, val: v }))
    entries.sort((a, b) => b.val - a.val)

    const top1Key = entries[0]?.key
    const top2Key = entries[1]?.key

    const has = (k1, k2) => (top1Key === k1 && top2Key === k2) || (top1Key === k2 && top2Key === k1)

    let title = "Dengeli Gözlemci"
    if (has('empati_duzeyi', 'iletisim_tarzi')) title = "İlişki Okuyucusu"
    else if (has('dusunme_tarzi', 'oz_algi')) title = "Dengeli Tartıcı"
    else if (has('baski_altindaki_davranis', 'risk_alma_egilimi')) title = "Anlık Karar Verici"
    else if (has('duygusal_durum', 'empati_duzeyi')) title = "Duygu Sinyali Takipçisi"

    const getLabel = (k) => AXIS_LABELS.find(a => a.key === k)?.label || ''

    return {
      title,
      top1: { label: getLabel(top1Key), percent: Math.round(Number(entries[0]?.val || 0) * 100) },
      top2: { label: getLabel(top2Key), percent: Math.round(Number(entries[1]?.val || 0) * 100) }
    }
  }, [averageData])

  // Top 3 Ekseni (Slide 4)
  const top3Axes = useMemo(() => {
    const SHORT_NAMES = {
      dusunme_tarzi: 'Düşünme Tarzı',
      duygusal_durum: 'Duygusal Ton',
      iletisim_tarzi: 'İletişim Tarzı',
      baski_altindaki_davranis: 'Baskı Altında Davranış',
      oz_algi: 'Öz Algı',
      empati_duzeyi: 'Empati Sinyali',
      risk_alma_egilimi: 'Risk Alma Eğilimi'
    }

    const entries = Object.entries(averageData?.averages || {})
      .map(([k, v]) => {
        const score = Number(v)
        return {
          key: k,
          val: Number.isFinite(score) ? score : 0.5,
          label: AXIS_LABELS.find(a => a.key === k)?.label || '',
          shortName: SHORT_NAMES[k] || ''
        }
      })
    entries.sort((a, b) => b.val - a.val)
    return entries.slice(0, 3).map(e => ({
      ...e,
      percent: Math.round(e.val * 100)
    }))
  }, [averageData])

  const commonReadSentence = useMemo(() => {
    if (top3Axes.length < 3) return "Bugünkü cevaplarda karar verme, iletişim ve tepki örüntüleri birlikte okunuyor."
    
    const SENTENCE_FRAGMENTS = {
      dusunme_tarzi: 'karar öncesi tartma',
      duygusal_durum: 'anlık duygu tonu',
      iletisim_tarzi: 'sosyal bağlamda uyum',
      baski_altindaki_davranis: 'baskı altında yönelim',
      oz_algi: 'öz algı konumu',
      empati_duzeyi: 'karşı tarafın sinyalini okuma',
      risk_alma_egilimi: 'risk alma tonu'
    }
    
    const f1 = SENTENCE_FRAGMENTS[top3Axes[0].key]
    const f2 = SENTENCE_FRAGMENTS[top3Axes[1].key]
    const f3 = SENTENCE_FRAGMENTS[top3Axes[2].key]

    return `Bugünkü cevaplarda ${f1}, ${f2} ve ${f3} daha görünür.`
  }, [top3Axes])

  return (
    <main className="live-presentation-shell">
      <div className="live-presentation-layout">
        
        {/* SOL PANEL - DÖNEN SLAYTLAR */}
        <div className="live-slide-container">
          <div className="live-stage-bar">
            <div className="live-stage-brand">
              <span className="live-stage-glow-dot" aria-hidden="true" />
              <span>Anima Live</span>
            </div>
            <div className="live-stage-meta">
              <span className="live-stage-chip">{participantCount} katılımcı</span>
              <span className="live-stage-chip">Yerel AI ile hazırlanır</span>
              <span className="live-stage-chip">Anonim vitrin ekranı</span>
            </div>
          </div>
          
          {/* SLAYT 1 */}
          <div className={`live-slide live-slide-tone-brand ${slideIndex === 0 ? 'active' : ''}`}>
            <div className="live-slide-content">
              <p className="result-kicker live-pulse-line">ANİMA LIVE</p>
              <h1 className="live-mega-title">Bugünün Anima Haritası Canlı Oluşuyor</h1>
              
              <p className="live-slide-lead">
                3 dakikalık test; cevaplarını, tepki süreni ve seçim örüntünü birlikte okuyarak sana özel bir Anima modu oluşturur.
              </p>

              <div className="live-hero-stat-row">
                <div className="live-hero-pill">
                  <strong>{participantCount}</strong>
                  <span>bugünkü anonim akış</span>
                </div>
                <div className="live-hero-pill">
                  <strong>15 soru</strong>
                  <span>adaptif soru rotası</span>
                </div>
                <div className="live-hero-pill">
                  <strong>{liveStatus?.averageAiMs ? `${Math.round(liveStatus.averageAiMs / 1000)} sn` : '~30 sn'}</strong>
                  <span>ortalama sonuç süresi</span>
                </div>
              </div>
              
              <div className="live-slide-highlight">
                Senin sonucun bugünün anonim haritasını değiştirebilir.
              </div>

              <div className="live-micro-card-grid" style={{ marginTop: '32px' }}>
                <div className="live-micro-card">
                  <strong>15 soru</strong>
                  <span>Adaptif akış</span>
                </div>
                <div className="live-micro-card">
                  <strong>~3 dakika</strong>
                  <span>Hızlı deneyim</span>
                </div>
                <div className="live-micro-card">
                  <strong>Gizlilik Odaklı</strong>
                  <span>Görüntü kaydedilmez</span>
                </div>
              </div>
            </div>
          </div>

          {/* SLAYT 2 */}
          <div className={`live-slide live-slide-tone-community ${slideIndex === 1 ? 'active' : ''}`}>
             <div className="live-slide-content">
              <p className="result-kicker">Kitle Dinamiği</p>
              <h1 className="live-mega-title">Bugünün Öne Çıkan Modu</h1>
              
              <div className="live-mega-mode-card">
                <span className="live-mode-label">Anonim ortak ton</span>
                <h2>{todaysMode.title}</h2>
              </div>

              <div className="live-micro-card-grid" style={{ marginTop: '24px', gridTemplateColumns: '1fr 1fr' }}>
                <div className="live-micro-card">
                  <span>{todaysMode.top1.label}</span>
                  <strong>%{todaysMode.top1.percent} daha görünür</strong>
                </div>
                <div className="live-micro-card">
                  <span>{todaysMode.top2.label}</span>
                  <strong>%{todaysMode.top2.percent} daha görünür</strong>
                </div>
              </div>

              <p className="live-small-note" style={{ marginTop: '24px' }}>
                Bu bir kişilik etiketi değil; bugünkü katılımcıların ortak cevap tonudur.
              </p>
            </div>
          </div>

          {/* SLAYT 3 */}
          <div className={`live-slide live-slide-tone-method ${slideIndex === 2 ? 'active' : ''}`}>
            <div className="live-slide-content">
              <p className="result-kicker">Nasıl Çalışır?</p>
              <h1 className="live-mega-title">Anima Herkese Aynı Soruları Sormaz</h1>
              <p className="live-slide-lead">
                İlk cevapların, ikinci bölümde hangi soruların geleceğini belirler.
              </p>

              <div className="live-method-compact-grid">
                <div className="live-method-compact-card">
                  <h3>1 · İlk Keşif</h3>
                  <p>Geniş sinyal toplar.</p>
                </div>
                <div className="live-method-compact-card">
                  <h3>2 · Adaptif Rota</h3>
                  <p>İkinci bölüm ilk cevaplarına göre şekillenir.</p>
                </div>
                <div className="live-method-compact-card">
                  <h3>3 · Kişisel Okuma</h3>
                  <p>Sonuç, yalnızca ne seçtiğine değil, nasıl seçtiğine de bakar.</p>
                </div>
              </div>

              <div className="live-signal-badge-row" style={{ marginTop: '32px' }}>
                <span className="live-signal-badge">Cevap tercihi</span>
                <span className="live-signal-badge">Tepki süresi</span>
                <span className="live-signal-badge">Cevap değiştirme</span>
                <span className="live-signal-badge">Yüz-cevap uyumu</span>
                <span className="live-signal-badge">Duygu seyri</span>
                <span className="live-signal-badge">Adaptif rota</span>
              </div>

              <p className="live-small-note" style={{ marginTop: '24px' }}>
                Görüntü kaydedilmez; yüz sinyali yalnızca anlık yorumlanır.
              </p>
            </div>
          </div>

          {/* SLAYT 4 */}
          <div className={`live-slide live-slide-tone-signal ${slideIndex === 3 ? 'active' : ''}`}>
             <div className="live-slide-content">
              <p className="result-kicker">Anonim İstatistikler</p>
              <h1 className="live-mega-title">Bugünün Stand Sinyali</h1>
              <p className="live-slide-lead" style={{ marginBottom: '16px' }}>
                Katılımcıların cevaplarında bugün bu üç sinyal daha görünür.
              </p>
              
              <div className="live-common-read-card">
                <h3 className="live-common-read-title">Ortak okuma</h3>
                <p className="live-common-read-text">{commonReadSentence}</p>
              </div>

              <div className="live-big-axis-list" style={{ marginTop: '16px' }}>
                {top3Axes.map((axis) => (
                  <div className="live-big-axis-row" key={axis.key}>
                    <div className="live-big-axis-head">
                      <div>
                        <h3 className="live-axis-name">{axis.shortName}</h3>
                        <span className="live-axis-desc">{axis.label}</span>
                      </div>
                      <strong className="live-axis-meta">%{axis.percent}</strong>
                    </div>
                    <div className="live-axis-track live-big-track">
                      <div className="live-axis-fill" style={{ width: `${axis.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="live-slide-footer" style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p className="live-small-note">
                  Her yeni katılımcı, anonim haritanın dengesini biraz daha günceller.
                </p>
                <div className="live-stat-badge-row">
                  <span className="live-stat-badge">Anonim</span>
                  <span className="live-stat-badge">Canlı güncellenir</span>
                  <span className="live-stat-badge">İyi/kötü puan değildir</span>
                </div>
              </div>
            </div>
          </div>

          {/* PROGRESS DOTS */}
          <div className="live-slide-dots">
            {[0, 1, 2, 3].map((idx) => (
              <span 
                key={idx} 
                className={`live-dot ${slideIndex === idx ? 'active' : ''}`}
                onClick={() => setSlideIndex(idx)}
              />
            ))}
          </div>
        </div>

        {/* SAĞ PANEL - SABİT QR & METRİKLER */}
        <aside className="live-fixed-sidebar live-card">
          <div className="live-sidebar-top">
            <p className="live-sidebar-kicker">Stand ekranı</p>
            <h2 className="live-sidebar-title">Telefonunla okut</h2>
            
            {qrAvailable ? (
              <img
                src="/qr.png"
                alt="Anima QR kodu"
                className="live-sidebar-qr"
                onError={() => setQrAvailable(false)}
              />
            ) : (
              <div className="live-qr-placeholder">
                <span className="live-qr-icon">📱</span>
                <strong>QR kod eklenecek</strong>
                <p>public/qr.png</p>
              </div>
            )}
            
            <div className="live-sidebar-cta">
              <strong>QR'ı okut, deneyimi telefonunda başlat.</strong>
              <span>Kısa testin sonunda kişisel Anima okuman birkaç dakika içinde hazır olur.</span>
            </div>

            <div className="live-sidebar-caption-row">
              <span>Anonim</span>
              <span>Yerel AI</span>
              <span>Kayıtsız görüntü</span>
            </div>
          </div>

          <div className="live-sidebar-bottom">
            <div className="live-sidebar-social-proof">
              <span className="live-sidebar-social-label">Canlı katılım</span>
              <div className="live-sidebar-social-number">
                Toplam {participantCount} kişi denedi
              </div>
              <p className="live-sidebar-social-text">
                Her yeni sonuç, anonim haritanın dengesini günceller.
              </p>
            </div>

            <div className="live-live-indicator">
              <span className="live-pulse-dot"></span>
              Canlı anonim harita güncelleniyor
            </div>

            <div className="live-sidebar-compact-badges">
              <span className="checklist-item"><span aria-hidden="true">✓</span>Görüntü kaydedilmez</span>
              <span className="checklist-item"><span aria-hidden="true">✓</span>Klinik değerlendirme değildir</span>
              <span className="checklist-item"><span aria-hidden="true">✓</span>Sonuç anonimleşir</span>
            </div>

            <div className="live-sidebar-time-card">
              <div>
                <span>Ortalama sonuç hazırlama</span>
                <p>Yerel analiz hazırlanır.</p>
              </div>
              <strong className="live-sidebar-time-value">
                {liveStatus?.averageAiMs ? `${Math.round(liveStatus.averageAiMs / 1000)} sn` : '~30 sn'}
              </strong>
            </div>
          </div>
        </aside>

      </div>
    </main>
  )
}
