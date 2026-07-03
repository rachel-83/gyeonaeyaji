import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { strings } from '../strings/strings.ko'
import { Card } from '../components/Card'

export function LoginPage() {
  const { session, signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (session) return <Navigate to="/" replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setSubmitting(true)

    const result = mode === 'login' ? await signIn(email, password) : await signUp(email, password)

    if (result.error) {
      setError(result.error)
    } else if (mode === 'signup') {
      setNotice(strings.auth.signupSuccessNeedsConfirm)
    }
    setSubmitting(false)
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 px-6">
      <h1 className="text-2xl font-bold text-primary-700">{strings.app.name}</h1>
      <Card className="w-full max-w-sm">
        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <h2 className="text-lg font-semibold text-text-primary">
            {mode === 'login' ? strings.auth.loginTitle : strings.auth.signupTitle}
          </h2>
          <input
            type="email"
            required
            placeholder={strings.auth.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-card border border-primary-200 px-4 py-3 text-base"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder={strings.auth.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-card border border-primary-200 px-4 py-3 text-base"
          />
          {error && <p className="text-sm text-danger-500">{error}</p>}
          {notice && <p className="text-sm text-accent-700">{notice}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="rounded-pill bg-primary-500 px-4 py-3 text-base font-semibold text-white disabled:opacity-50"
          >
            {mode === 'login' ? strings.auth.loginButton : strings.auth.signupButton}
          </button>
          <button
            type="button"
            className="text-sm text-text-secondary underline"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login')
              setError(null)
              setNotice(null)
            }}
          >
            {mode === 'login' ? strings.auth.switchToSignup : strings.auth.switchToLogin}
          </button>
        </form>
      </Card>
    </main>
  )
}
