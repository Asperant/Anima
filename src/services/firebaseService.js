import { getApp, getApps, initializeApp } from 'firebase/app'
import { addDoc, collection, getDocs, getFirestore, serverTimestamp } from 'firebase/firestore'

// Eksen isimleri — tüm sistemde bu isimler kullanılacak
export const SCORE_KEYS = [
  'dusunme_tarzi',
  'duygusal_durum',
  'iletisim_tarzi',
  'baski_altindaki_davranis',
  'oz_algi',
  'empati_duzeyi',
  'risk_alma_egilimi',
]

// 20 kullanıcıdan önce gösterilecek fallback ortalamalar
// Bunlar ileride bilimsel referans verisiyle güncellenecek
const FALLBACK_AVERAGES = {
  dusunme_tarzi: 0.6,
  duygusal_durum: 0.5,
  iletisim_tarzi: 0.7,
  baski_altindaki_davranis: 0.4,
  oz_algi: 0.5,
  empati_duzeyi: 0.6,
  risk_alma_egilimi: 0.5,
}

// 20 kullanıcı eşiği — bu sayının altında stant verisi gösterilmez
export const MIN_USER_THRESHOLD = 20

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

let db = null

try {
  const hasCoreConfig =
    firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId

  if (hasCoreConfig) {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig)
    db = getFirestore(app)
  }
} catch (error) {
  console.warn('Firebase initialization failed, fallback mode active:', error)
}

function normalizeScores(skorlar = {}) {
  return SCORE_KEYS.reduce((acc, key) => {
    const value = skorlar?.[key]
    acc[key] = typeof value === 'number' ? value : null
    return acc
  }, {})
}

// Kullanıcı skorlarını Firebase'e kaydet
export async function saveUserScores(skorlar) {
  try {
    if (!db) {
      throw new Error('Firestore is not initialized')
    }

    const payload = {
      ...normalizeScores(skorlar),
      createdAt: serverTimestamp(),
    }

    await addDoc(collection(db, 'eksen_skorlari'), payload)
    return true
  } catch (error) {
    console.error('saveUserScores failed:', error)
    return false
  }
}

// Ortalama skorları ve toplam kullanıcı sayısını getir
// Dönen değer: { averages: {...}, userCount: number, isAboveThreshold: boolean }
export async function getAverageScores() {
  try {
    if (!db) {
      return {
        averages: { ...FALLBACK_AVERAGES },
        userCount: 0,
        isAboveThreshold: false,
      }
    }

    const snapshot = await getDocs(collection(db, 'eksen_skorlari'))

    const userCount = snapshot.size

    // 20 kullanıcı eşiği aşılmamışsa fallback döndür
    if (userCount < MIN_USER_THRESHOLD) {
      return {
        averages: { ...FALLBACK_AVERAGES },
        userCount,
        isAboveThreshold: false,
      }
    }

    // Eşik aşıldıysa gerçek ortalamaları hesapla
    const sums = SCORE_KEYS.reduce((acc, key) => {
      acc[key] = 0
      return acc
    }, {})

    const counts = SCORE_KEYS.reduce((acc, key) => {
      acc[key] = 0
      return acc
    }, {})

    snapshot.forEach((docSnap) => {
      const data = docSnap.data()
      SCORE_KEYS.forEach((key) => {
        const value = data?.[key]
        if (typeof value === 'number' && Number.isFinite(value)) {
          sums[key] += value
          counts[key] += 1
        }
      })
    })

    const averages = SCORE_KEYS.reduce((acc, key) => {
      if (counts[key] > 0) {
        acc[key] = sums[key] / counts[key]
      } else {
        acc[key] = FALLBACK_AVERAGES[key]
      }
      return acc
    }, {})

    return {
      averages,
      userCount,
      isAboveThreshold: true,
    }
  } catch (error) {
    console.error('getAverageScores failed:', error)
    return {
      averages: { ...FALLBACK_AVERAGES },
      userCount: 0,
      isAboveThreshold: false,
    }
  }
}