import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Kvkk from './pages/Kvkk'
import CameraPermission from './pages/CameraPermission'
import Pool1 from './pages/Pool1'
import LoadingPool2 from './pages/LoadingPool2'
import Pool2 from './pages/Pool2'
import Analyzing from './pages/Analyzing'
import Result from './pages/Result'
import LiveDashboard from './pages/LiveDashboard'
import { TestProvider } from './context/TestContext'
import { FaceTrackingProvider } from './context/FaceTrackingContext'

export default function App() {
  return (
    <TestProvider>
      <FaceTrackingProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/kvkk" element={<Kvkk />} />
            <Route path="/kamera-izni" element={<CameraPermission />} />
            <Route path="/havuz1" element={<Pool1 />} />
            <Route path="/yukleniyor-havuz2" element={<LoadingPool2 />} />
            <Route path="/havuz2" element={<Pool2 />} />
            <Route path="/analiz-ediliyor" element={<Analyzing />} />
            <Route path="/sonuc" element={<Result />} />
            <Route path="/live" element={<LiveDashboard />} />
          </Routes>
        </BrowserRouter>
      </FaceTrackingProvider>
    </TestProvider>
  )
}
