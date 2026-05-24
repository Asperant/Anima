import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTestContext } from '../context/TestContext'

const GENDER_OPTIONS = [
  { value: 'Kadın', label: 'Kadın' },
  { value: 'Erkek', label: 'Erkek' },
  { value: 'Belirtmek İstemiyorum', label: 'Belirtmek İstemiyorum' },
]

const AGE_OPTIONS = [
  { value: '18-24', label: '18-24' },
  { value: '25-34', label: '25-34' },
  { value: '35-44', label: '35-44' },
  { value: '45+', label: '45+' },
]

const FEATURE_CARDS = [
  {
    title: 'Adaptif Soru Rotası',
    text: 'İlk cevaplarına göre ikinci bölümde farklı sorular seçilir.',
  },
  {
    title: '6 Katmanlı Sinyal Okuması',
    text: 'Yüz ifadesi, duygu yoğunluğu, duygu seyri, yüz-cevap uyumu, tepki süresi ve cevap değiştirme davranışı birlikte değerlendirilir.',
  },
  {
    title: 'Klinik Olmayan Farkındalık',
    text: 'Anima tanı koymaz; karar verme, iletişim ve tepki örüntülerini görünür hale getirir.',
  },
]

function ChoiceGroup({ label, value, options, onChange, twoCol = false }) {
  return (
    <div className="choice-group">
      <span className="field-label">{label}</span>
      <div className={twoCol ? 'choice-grid two-col' : 'choice-grid'}>
        {options.map((option) => {
          const selected = value === option.value
          return (
            <button
              key={option.value}
              type="button"
              className={selected ? 'choice-card is-selected' : 'choice-card'}
              onClick={() => onChange(option.value)}
              aria-pressed={selected}
            >
              <span>{option.label}</span>
              <span className="choice-check">{selected ? '✓' : ''}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const { setUserInfo } = useTestContext()

  const [cinsiyet, setCinsiyet] = useState('')
  const [yasAraligi, setYasAraligi] = useState('')

  const handleStart = () => {
    if (!cinsiyet || !yasAraligi) return
    setUserInfo({ cinsiyet, yasAraligi })
    navigate('/kamera-izni')
  }

  return (
    <main className="page-shell">
      <section className="page-content">
        <div className="brand-mark">
          <span className="brand-orb" />
          <span>Anima</span>
        </div>

        <h1 className="page-title">Kendine biraz daha yakından bak.</h1>

        <p className="hero-copy">
          Anima; cevap tercihlerini, tepki süreni, cevap değiştirme davranışını ve anlık yüz sinyallerini birlikte okuyarak sana özel, klinik olmayan bir farkındalık profili oluşturur.
        </p>

        <div className="experience-meta" aria-label="Deneyim özeti">
          <span>Yaklaşık 3-4 dakika</span>
          <span>15 soru</span>
          <span>Görüntü kaydedilmez</span>
        </div>

        <p className="trust-copy">
          Anima klinik bir değerlendirme yapmaz; cevap tercihlerin ve anlık sinyallerin üzerinden kişisel farkındalık okuması sunar.
        </p>

        <div className="glass-card">
          <div className="form-grid">
            <ChoiceGroup
              label="Cinsiyet"
              value={cinsiyet}
              options={GENDER_OPTIONS}
              onChange={setCinsiyet}
            />

            <ChoiceGroup
              label="Yaş Aralığı"
              value={yasAraligi}
              options={AGE_OPTIONS}
              onChange={setYasAraligi}
              twoCol
            />

            <button
              type="button"
              onClick={handleStart}
              disabled={!cinsiyet || !yasAraligi}
              className="btn-primary"
            >
              Deneyime Başla
            </button>
          </div>
        </div>

        <div className="privacy-note">
          Görüntün kaydedilmez. Yüz sinyalleri cihazında anlık olarak yorumlanır.
        </div>

        <section className="feature-section" aria-label="Anima nasıl farklı?">
          <p className="eyebrow">Anima nasıl farklı?</p>
          <div className="feature-grid">
            {FEATURE_CARDS.map((feature) => (
              <article className="feature-card" key={feature.title}>
                <h2>{feature.title}</h2>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  )
}
