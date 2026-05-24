import { createContext, useContext, useMemo, useState } from 'react'

export const TestContext = createContext(null)

export function TestProvider({ children }) {
  const [userInfo, setUserInfoState] = useState({
    cinsiyet: '',
    yasAraligi: '',
  })
  const [havuz1Data, setHavuz1Data] = useState([])
  const [havuz2Data, setHavuz2Data] = useState([])
  const [havuz2Questions, setHavuz2QuestionsState] = useState([])
  const [pool2RouteMeta, setPool2RouteMeta] = useState(null)
  const [isPool2Fetched, setIsPool2Fetched] = useState(false)
  const [pool2Status, setPool2Status] = useState('idle')
  const [cameraMode, setCameraMode] = useState('with_camera')
  const [analyzingStatus, setAnalyzingStatus] = useState('idle')
  const [finalResults, setFinalResults] = useState(null)
  const [isScoreSaved, setIsScoreSaved] = useState(false)

  const setUserInfo = (info) => {
    setUserInfoState((prev) => ({ ...prev, ...info }))
  }

  const addAnswer = (havuzTipi, soruId, secilenCevap, sinyalVerisi, extra = {}) => {
    const answerItem = {
      soruId,
      secilenCevap,
      questionMetadata: extra?.questionMetadata || null,
      selectedOptionMetadata: extra?.selectedOptionMetadata || null,
      sinyalVerisi,
    }

    if (havuzTipi === 'havuz1') {
      setHavuz1Data((prev) => [...prev, answerItem])
      return
    }

    if (havuzTipi === 'havuz2') {
      setHavuz2Data((prev) => [...prev, answerItem])
    }
  }

  const setHavuz2Questions = (questions) => {
    setHavuz2QuestionsState(Array.isArray(questions) ? questions : [])
  }

  const resetTestState = () => {
    setUserInfo({ cinsiyet: '', yasAraligi: '' })
    setHavuz1Data([])
    setHavuz2Questions([])
    setPool2RouteMeta(null)
    setHavuz2Data([])
    setIsPool2Fetched(false)
    setPool2Status('idle')
    setCameraMode('with_camera')
    setAnalyzingStatus('idle')
    setFinalResults(null)
    setIsScoreSaved(false)
  }

  const value = useMemo(
    () => ({
      userInfo,
      havuz1Data,
      havuz2Data,
      havuz2Questions,
      pool2RouteMeta,
      isPool2Fetched,
      pool2Status,
      cameraMode,
      analyzingStatus,
      finalResults,
      isScoreSaved,
      setUserInfo,
      setHavuz2Questions,
      setPool2RouteMeta,
      setIsPool2Fetched,
      setPool2Status,
      setCameraMode,
      setAnalyzingStatus,
      setFinalResults,
      setIsScoreSaved,
      resetTestState,
      addAnswer,
    }),
    [
      userInfo,
      havuz1Data,
      havuz2Data,
      havuz2Questions,
      pool2RouteMeta,
      isPool2Fetched,
      pool2Status,
      cameraMode,
      analyzingStatus,
      finalResults,
      isScoreSaved,
    ],
  )

  return <TestContext.Provider value={value}>{children}</TestContext.Provider>
}

export const useTestContext = () => {
  const context = useContext(TestContext)
  if (!context) throw new Error('useTestContext must be used within a TestProvider')
  return context
}
