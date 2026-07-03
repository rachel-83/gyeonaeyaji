import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { strings } from '../strings/strings.ko'
import { Card } from '../components/Card'
import { upsertMood } from '../lib/api/mood'

const MOOD_EMOJIS = ['😞', '😕', '😐', '🙂', '😄']

function todayLocal() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function MoodNewPage() {
  const navigate = useNavigate()
  const [moodScore, setMoodScore] = useState<number | null>(null)
  const [stress, setStress] = useState(false)
  const [memo, setMemo] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!moodScore) return
    setSaving(true)
    setError(null)
    try {
      await upsertMood({
        mood_date: todayLocal(),
        mood_score: moodScore,
        stress,
        memo: memo.trim() || undefined,
      })
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen px-5 py-6">
      <h1 className="mb-4 text-xl font-bold text-primary-700">{strings.mood.newTitle}</h1>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <Card>
          <p className="mb-3 font-semibold text-text-primary">{strings.mood.moodLabel}</p>
          <div className="flex justify-between gap-2">
            {MOOD_EMOJIS.map((emoji, i) => {
              const level = i + 1
              const selected = level === moodScore
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setMoodScore(level)}
                  aria-label={`기분 ${level}`}
                  className={`flex h-14 w-14 items-center justify-center rounded-pill border-2 text-2xl transition-colors ${
                    selected ? 'border-primary-500 bg-primary-100' : 'border-transparent bg-surface-1'
                  }`}
                >
                  {emoji}
                </button>
              )
            })}
          </div>
        </Card>

        <Card>
          <label className="flex items-center justify-between">
            <span className="font-semibold text-text-primary">{strings.mood.stressLabel}</span>
            <input
              type="checkbox"
              checked={stress}
              onChange={(e) => setStress(e.target.checked)}
              className="h-6 w-6 accent-primary-500"
            />
          </label>
        </Card>

        <Card>
          <label className="flex flex-col gap-2">
            <span className="font-semibold text-text-primary">{strings.mood.memoLabel}</span>
            <input
              type="text"
              placeholder={strings.mood.memoPlaceholder}
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              className="rounded-card border border-primary-200 px-4 py-3 text-base"
            />
          </label>
        </Card>

        {error && <p className="text-sm text-danger-500">{error}</p>}

        <button
          type="submit"
          disabled={!moodScore || saving}
          className="rounded-pill bg-primary-500 px-4 py-3 text-base font-semibold text-white disabled:opacity-50"
        >
          {strings.mood.saveButton}
        </button>
      </form>
    </main>
  )
}
