import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import DeekshaPage from './pages/DeekshaPage'
import QuestionPage from './pages/QuestionPage'
import NishantPage from './pages/NishantPage'
import ActressQuestionPage from './pages/ActressQuestionPage'
import LoveLetterPage from './pages/LoveLetterPage'
import HowIDescribeYouPage from './pages/HowIDescribeYouPage'
import SumitPage from './pages/SumitPage'
import ErrorBoundary from './components/ErrorBoundary'

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/deeksha" element={<DeekshaPage />} />
          <Route path="/question" element={<QuestionPage />} />
          <Route path="/jaggu" element={<Navigate to="/question" replace />} />
          <Route path="/jaagu" element={<Navigate to="/question" replace />} />
          <Route path="/nishant" element={<NishantPage />} />
          <Route path="/nishant/beauty" element={<ActressQuestionPage />} />
          <Route path="/nishant/letter" element={<LoveLetterPage />} />
          <Route path="/nishant/describe" element={<HowIDescribeYouPage />} />
          <Route path="/memories" element={<SumitPage />} />
          <Route path="/sumit" element={<Navigate to="/memories" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
