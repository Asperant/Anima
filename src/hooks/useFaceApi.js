import { useEffect, useRef, useState } from 'react'
import * as faceapi from 'face-api.js'

const MODEL_PATH = '/models'

const EMOTION_LABELS = {
  angry: 'Kizgin',
  disgusted: 'Igrenmis',
  fearful: 'Korkmus',
  happy: 'Mutlu',
  neutral: 'Notr',
  sad: 'Uzgun',
  surprised: 'Saskin',
}

function getDominantEmotion(expressions) {
  return Object.entries(expressions).reduce(
    (best, current) => (current[1] > best[1] ? current : best),
    ['neutral', 0],
  )
}

export default function useFaceApi(videoRef) {
  const [isModelsLoaded, setIsModelsLoaded] = useState(false)
  const [dominantEmotion, setDominantEmotion] = useState('')
  const [emotionScore, setEmotionScore] = useState(0)
  const [error, setError] = useState('')

  const detectionIntervalRef = useRef(null)
  const streamRef = useRef(null)
  const isDetectingRef = useRef(false)

  useEffect(() => {
    let isUnmounted = false
    let handleVideoPlay

    const clearDetection = () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current)
        detectionIntervalRef.current = null
      }
    }

    const stopCamera = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
        streamRef.current = null
      }
    }

    const startDetection = () => {
      clearDetection()

      detectionIntervalRef.current = setInterval(async () => {
        const videoEl = videoRef.current
        if (!videoEl || videoEl.readyState < 2 || isDetectingRef.current) {
          return
        }

        isDetectingRef.current = true

        try {
          const detection = await faceapi
            .detectSingleFace(videoEl, new faceapi.TinyFaceDetectorOptions())
            .withFaceExpressions()

          if (isUnmounted) return

          if (!detection?.expressions) {
            setDominantEmotion('Yuz Algilanamadi')
            setEmotionScore(0)
            return
          }

          const [emotionKey, score] = getDominantEmotion(detection.expressions)
          setDominantEmotion(EMOTION_LABELS[emotionKey] || emotionKey)
          setEmotionScore(score)
        } catch (detectionError) {
          console.error('Duygu algilama hatasi:', detectionError)
        } finally {
          isDetectingRef.current = false
        }
      }, 500)
    }

    const init = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_PATH),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_PATH),
        ])

        if (isUnmounted) return
        setIsModelsLoaded(true)

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'user' },
        })

        if (isUnmounted) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        streamRef.current = stream

        const videoEl = videoRef.current
        if (!videoEl) {
          stream.getTracks().forEach((track) => track.stop())
          streamRef.current = null
          return
        }

        videoEl.srcObject = stream
        handleVideoPlay = () => startDetection()
        videoEl.addEventListener('play', handleVideoPlay)

        await videoEl.play()
      } catch (initError) {
        console.error('Face API baslatma hatasi:', initError)
        if (!isUnmounted) {
          setError('Kamera erisimi reddedildi veya bulunamadi')
        }
        clearDetection()
        stopCamera()
      }
    }

    init()

    return () => {
      isUnmounted = true
      clearDetection()

      const videoEl = videoRef.current
      if (videoEl && handleVideoPlay) {
        videoEl.removeEventListener('play', handleVideoPlay)
      }
      if (videoEl) {
        videoEl.srcObject = null
      }

      stopCamera()
    }
  }, [videoRef])

  return { isModelsLoaded, dominantEmotion, emotionScore, error }
}
