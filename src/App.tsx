import { useEffect, useState } from 'react'
import { supabase } from './lib/supabaseClient'
import { strings } from './strings/strings.ko'

function App() {
  const [supabaseStatus, setSupabaseStatus] = useState<'checking' | 'ok' | 'error'>('checking')

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(() => setSupabaseStatus('ok'))
      .catch(() => setSupabaseStatus('error'))
  }, [])

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold text-primary-700">{strings.app.name}</h1>
      <p className="text-text-secondary">{strings.app.tagline}</p>
      <div className="rounded-card bg-surface-card px-5 py-4 shadow-sm">
        <p className="text-sm text-text-muted">
          Supabase 연결 상태:{' '}
          {supabaseStatus === 'checking' && '확인 중...'}
          {supabaseStatus === 'ok' && '정상'}
          {supabaseStatus === 'error' && '연결 실패'}
        </p>
      </div>
      <p className="text-xs text-text-muted">{strings.common.medicalDisclaimer}</p>
    </main>
  )
}

export default App
