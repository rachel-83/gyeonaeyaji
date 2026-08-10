import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { SymptomNewPage } from './pages/SymptomNewPage'
import { MedicationNewPage } from './pages/MedicationNewPage'
import { SleepNewPage } from './pages/SleepNewPage'
import { MoodNewPage } from './pages/MoodNewPage'
import { MealNewPage } from './pages/MealNewPage'
import { TimelinePage } from './pages/TimelinePage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/symptoms/new" element={<SymptomNewPage />} />
        <Route path="/medications/new" element={<MedicationNewPage />} />
        <Route path="/sleep/new" element={<SleepNewPage />} />
        <Route path="/mood/new" element={<MoodNewPage />} />
        <Route path="/meals/new" element={<MealNewPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
