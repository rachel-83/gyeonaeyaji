import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { LoginPage } from './pages/LoginPage'
import { HomePage } from './pages/HomePage'
import { SymptomNewPage } from './pages/SymptomNewPage'
import { MedicationNewPage } from './pages/MedicationNewPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/symptoms/new"
            element={
              <ProtectedRoute>
                <SymptomNewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/medications/new"
            element={
              <ProtectedRoute>
                <MedicationNewPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
