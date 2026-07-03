import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { strings } from '../strings/strings.ko'
import { Card } from '../components/Card'

export function HomePage() {
  const { signOut } = useAuth()

  return (
    <main className="min-h-screen flex flex-col gap-4 px-5 py-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-primary-700">{strings.home.title}</h1>
        <button className="text-sm text-text-secondary underline" onClick={signOut}>
          {strings.auth.logout}
        </button>
      </header>

      <Card>
        <p className="text-text-secondary">{strings.home.emptyState}</p>
      </Card>

      <div className="mt-auto flex flex-col gap-3">
        <Link
          to="/symptoms/new"
          className="rounded-pill bg-primary-500 px-4 py-3 text-center text-base font-semibold text-white"
        >
          {strings.home.addSymptom}
        </Link>
        <Link
          to="/medications/new"
          className="rounded-pill bg-accent-500 px-4 py-3 text-center text-base font-semibold text-white"
        >
          {strings.home.addMedication}
        </Link>
      </div>

      <p className="text-center text-xs text-text-muted">{strings.common.medicalDisclaimer}</p>
    </main>
  )
}
