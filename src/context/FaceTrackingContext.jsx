import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import * as faceapi from 'face-api.js'

const FaceTrackingContext = createContext(null)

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

const FACE_DETECTOR_OPTIONS = new faceapi.TinyFaceDetectorOptions({
  inputSize: 224,
  scoreThreshold: 0.35,
})

function getDominantEmotion(expressions) {
  return Object.entries(expressions).reduce(
    (best, current) => (current[1] > best[1] ? current : best),
    ['neutral', 0],
  )
}

export function FaceTrackingProvider({ children }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const intervalRef = useRef(null)
  const modelsLoadedRef = useRef(false)
  const modelsPromiseRef = useRef(null)
  const startPromiseRef = useRef(null)
  const detectBusyRef = useRef(false)
  const isMountedRef = useRef(true)

  const [isModelsLoaded, setIsModelsLoaded] = useState(false)
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [isDetecting, setIsDetecting] = useState(false)
  const [dominantEmotion, setDominantEmotion] = useState('')
  const [emotionScore, setEmotionScore] = useState(0)
  const [faceSignalStatus, setFaceSignalStatus] = useState('idle')
  const [error, setError] = useState('')

  const loadModels = useCallback(async () => {
    if (modelsLoadedRef.current) return

    if (!modelsPromiseRef.current) {
      modelsPromiseRef.current = Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_PATH),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_PATH),
      ])
        .then(() => {
          modelsLoadedRef.current = true
          if (isMountedRef.current) {
            setIsModelsLoaded(true)
          }
        })
        .catch((loadError) => {
          modelsPromiseRef.current = null
          throw loadError
        })
    }

    await modelsPromiseRef.current
  }, [])

  const stopCamera = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    detectBusyRef.current = false

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    const videoEl = videoRef.current
    if (videoEl) {
      videoEl.srcObject = null
    }

    if (isMountedRef.current) {
      setIsCameraActive(false)
      setIsDetecting(false)
      setFaceSignalStatus('idle')
    }
  }, [])

  const startDetection = useCallback(() => {
    if (intervalRef.current) return

    setIsDetecting(true)

    intervalRef.current = setInterval(async () => {
      const videoEl = videoRef.current

      if (!videoEl || !streamRef.current || videoEl.readyState < 2) return
      if (detectBusyRef.current) return

      detectBusyRef.current = true

      try {
        const detection = await faceapi
          .detectSingleFace(videoEl, FACE_DETECTOR_OPTIONS)
          .withFaceExpressions()

        if (!isMountedRef.current || !streamRef.current) return

        if (!detection?.expressions) {
          setDominantEmotion('Yuz Algilanamadi')
          setEmotionScore(0)
          setFaceSignalStatus('lost')
          return
        }

        const [emotionKey, score] = getDominantEmotion(detection.expressions)
        setDominantEmotion(EMOTION_LABELS[emotionKey] || emotionKey)
        setEmotionScore(score)
        
        if (score > 0.01) {
          setFaceSignalStatus('detected')
        } else {
          setFaceSignalStatus('searching')
        }
      } catch (detectionError) {
        console.error('Face detection error:', detectionError)
      } finally {
        detectBusyRef.current = false
      }
    }, 500)
  }, [])

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Kamera erisimi reddedildi veya bulunamadi')
      return false
    }

    if (streamRef.current && intervalRef.current) {
      setIsCameraActive(true)
      setIsDetecting(true)
      setFaceSignalStatus((prev) => (prev === 'idle' ? 'searching' : prev))
      return true
    }

    if (startPromiseRef.current) {
      return startPromiseRef.current
    }

    startPromiseRef.current = (async () => {
      try {
        setError('')
        await loadModels()

        if (streamRef.current) {
          startDetection()
          setIsCameraActive(true)
          return true
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { 
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
        })

        if (!isMountedRef.current) {
          stream.getTracks().forEach((track) => track.stop())
          return false
        }

        const videoEl = videoRef.current
        if (!videoEl) {
          stream.getTracks().forEach((track) => track.stop())
          setError('Kamera erisimi reddedildi veya bulunamadi')
          return false
        }

        streamRef.current = stream
        videoEl.srcObject = stream

        try {
          await videoEl.play()
        } catch (playError) {
          console.warn('Video play warning:', playError)
        }

        if (!isMountedRef.current) {
          stopCamera()
          return false
        }

        setIsCameraActive(true)
        setFaceSignalStatus('searching')
        startDetection()
        return true
      } catch (startError) {
        console.error('Face tracking start error:', startError)
        setError('Kamera erisimi reddedildi veya bulunamadi')
        stopCamera()
        return false
      } finally {
        startPromiseRef.current = null
      }
    })()

    return startPromiseRef.current
  }, [loadModels, startDetection, stopCamera])

  const resetFaceTracking = useCallback(() => {
    stopCamera()
    if (!isMountedRef.current) return

    setDominantEmotion('')
    setEmotionScore(0)
    setFaceSignalStatus('idle')
    setError('')
  }, [stopCamera])

  useEffect(() => {
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false
      stopCamera()
    }
  }, [stopCamera])

  const value = useMemo(
    () => ({
      isModelsLoaded,
      isCameraActive,
      isDetecting,
      dominantEmotion,
      emotionScore,
      faceSignalStatus,
      error,
      startCamera,
      stopCamera,
      resetFaceTracking,
    }),
    [
      isModelsLoaded,
      isCameraActive,
      isDetecting,
      dominantEmotion,
      emotionScore,
      faceSignalStatus,
      error,
      startCamera,
      stopCamera,
      resetFaceTracking,
    ],
  )

  return (
    <FaceTrackingContext.Provider value={value}>
      {children}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={isCameraActive ? 'face-video-feed is-active' : 'face-video-feed'}
      />
    </FaceTrackingContext.Provider>
  )
}

export function useFaceTracking() {
  const context = useContext(FaceTrackingContext)

  if (!context) {
    throw new Error('useFaceTracking must be used within a FaceTrackingProvider')
  }

  return context
}
