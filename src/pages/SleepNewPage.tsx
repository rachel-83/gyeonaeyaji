import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { strings } from '../strings/strings.ko'
import { Card } from '../components/Card'
import { upsertSleep } from '../lib/api/sleep'

function localDateString(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function yesterday() {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return localDateString(d)
}

export function SleepNewPage() {
  const navigate = useNavigate()
  const [sleepDate, setSleepDate] = useState(yesterday())
  const [bedtime, setBedtime] = useState('23:00')
  const [wakeTime, setWakeTime] = useState('07:00')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const bedtimeIso = `${sleepDate}T${bedtime}:00`
      // 기상 시각이 취침 시각보다 이르면 다음날 새벽에 일어난 것으로 간주
      const wakeDate = new Date(`${sleepDate}T${wakeTime}:00`)
      if (wakeTime <= bedtime) wakeDate.setDate(wakeDate.getDate() + 1)
      const wakeTimeIso = `${localDateString(wakeDate)}T${wakeTime}:00`

      await upsertSleep({ sleep_date: sleepDate, bedtime: bedtimeIso, wake_time: wakeTimeIso })
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen px-5 py-6">
      <h1 className="mb-4 text-xl font-bold text-primary-700">{strings.sleep.newTitle}</h1>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <Card>
          <label className="flex flex-col gap-2">
            <span className="font-semibold text-text-primary">{strings.sleep.dateLabel}</span>
            <input
              type="date"
              value={sleepDate}
              max={localDateString(new Date())}
              onChange={(e) => setSleepDate(e.target.value)}
              className="rounded-card border border-primary-200 px-4 py-3 text-base"
            />
          </label>
        </Card>

        <Card>
          <label className="flex flex-col gap-2">
            <span className="font-semibold text-text-primary">{strings.sleep.bedtimeLabel}</span>
            <input
              type="time"
              value={bedtime}
              onChange={(e) => setBedtime(e.target.value)}
              className="rounded-card border border-primary-200 px-4 py-3 text-base"
            />
          </label>
        </Card>

        <Card>
          <label className="flex flex-col gap-2">
            <span className="font-semibold text-text-primary">{strings.sleep.wakeTimeLabel}</span>
            <input
              type="time"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              className="rounded-card border border-primary-200 px-4 py-3 text-base"
            />
          </label>
        </Card>

        {error && <p className="text-sm text-danger-500">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="rounded-pill bg-primary-500 px-4 py-3 text-base font-semibold text-white disabled:opacity-50"
        >
          {strings.sleep.saveButton}
        </button>
      </form>
    </main>
  )
}
