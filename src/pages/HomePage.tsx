import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { strings } from '../strings/strings.ko'
import { Card } from '../components/Card'
import { listOpenSymptoms, endSymptom, type SymptomEpisode } from '../lib/api/symptoms'
import {
  listMedications,
  listTodayDoses,
  addDose,
  removeDose,
  type Medication,
  type DoseLog,
} from '../lib/api/medications'
import { getLatestSleep, type SleepLog } from '../lib/api/sleep'
import { getTodayMood, type MoodLog } from '../lib/api/mood'

const MOOD_EMOJIS = ['😞', '😕', '😐', '🙂', '😄']

function daysSince(startedAt: string) {
  const start = new Date(startedAt + 'T00:00:00')
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return Math.max(diffDays + 1, 1)
}

function sleepDuration(sleep: SleepLog) {
  if (!sleep.bedtime || !sleep.wake_time) return null
  const ms = new Date(sleep.wake_time).getTime() - new Date(sleep.bedtime).getTime()
  const totalMinutes = Math.round(ms / 60000)
  return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 }
}

export function HomePage() {
  const { signOut } = useAuth()
  const [symptoms, setSymptoms] = useState<SymptomEpisode[]>([])
  const [medications, setMedications] = useState<Medication[]>([])
  const [todayDoses, setTodayDoses] = useState<DoseLog[]>([])
  const [latestSleep, setLatestSleep] = useState<SleepLog | null>(null)
  const [todayMood, setTodayMood] = useState<MoodLog | null>(null)
  const [loading, setLoading] = useState(true)

  async function refresh() {
    setLoading(true)
    const [s, m, d, sleep, mood] = await Promise.all([
      listOpenSymptoms(),
      listMedications(),
      listTodayDoses(),
      getLatestSleep(),
      getTodayMood(),
    ])
    setSymptoms(s)
    setMedications(m)
    setTodayDoses(d)
    setLatestSleep(sleep)
    setTodayMood(mood)
    setLoading(false)
  }

  useEffect(() => {
    refresh()
  }, [])

  async function handleEnd(id: string) {
    await endSymptom(id)
    refresh()
  }

  async function handleToggleDose(medicationId: string) {
    const existing = todayDoses.find((d) => d.medication_id === medicationId)
    if (existing) {
      await removeDose(existing.id)
    } else {
      await addDose(medicationId)
    }
    refresh()
  }

  const hasAnyData = symptoms.length > 0 || medications.length > 0 || latestSleep || todayMood
  const duration = latestSleep ? sleepDuration(latestSleep) : null

  return (
    <main className="min-h-screen flex flex-col gap-4 px-5 py-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-primary-700">{strings.home.title}</h1>
        <button className="text-sm text-text-secondary underline" onClick={signOut}>
          {strings.auth.logout}
        </button>
      </header>

      {!loading && !hasAnyData && (
        <Card>
          <p className="text-text-secondary">{strings.home.emptyState}</p>
        </Card>
      )}

      {symptoms.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-text-secondary">{strings.home.ongoingSymptoms}</h2>
          {symptoms.map((s) => (
            <Card key={s.id} className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-text-primary">
                  {s.body_part} · {s.symptom_type}
                </p>
                <p className="text-sm text-text-muted">
                  {strings.home.dayCount(daysSince(s.started_at))} · 강도 {s.severity}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleEnd(s.id)}
                className="rounded-pill bg-surface-1 px-3 py-2 text-sm text-text-secondary"
              >
                {strings.home.endSymptom}
              </button>
            </Card>
          ))}
        </section>
      )}

      {medications.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-text-secondary">{strings.home.todayMedications}</h2>
          {medications.map((m) => {
            const taken = todayDoses.some((d) => d.medication_id === m.id)
            return (
              <Card key={m.id} className="flex items-center justify-between">
                <p className="font-semibold text-text-primary">{m.name}</p>
                <button
                  type="button"
                  onClick={() => handleToggleDose(m.id)}
                  className={`rounded-pill px-3 py-2 text-sm font-semibold ${
                    taken ? 'bg-accent-500 text-white' : 'bg-surface-1 text-text-secondary'
                  }`}
                >
                  {taken ? strings.home.doseTaken : strings.home.doseDone}
                </button>
              </Card>
            )
          })}
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-text-secondary">{strings.home.sleepSummary}</h2>
        <Card>
          {latestSleep && duration ? (
            <p className="text-text-primary">
              {strings.home.sleepHours(duration.hours, duration.minutes)}
              <span className="ml-2 text-sm text-text-muted">({latestSleep.sleep_date})</span>
            </p>
          ) : (
            <p className="text-text-secondary">{strings.home.noSleepYet}</p>
          )}
        </Card>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-text-secondary">{strings.home.moodSummary}</h2>
        <Card>
          {todayMood ? (
            <div className="flex items-center gap-3">
              <span className="text-2xl">{MOOD_EMOJIS[todayMood.mood_score - 1]}</span>
              {todayMood.stress && <span className="text-sm text-danger-500">{strings.home.stressYes}</span>}
              {todayMood.memo && <span className="text-sm text-text-muted">{todayMood.memo}</span>}
            </div>
          ) : (
            <p className="text-text-secondary">{strings.home.noMoodYet}</p>
          )}
        </Card>
      </section>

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
        <Link
          to="/sleep/new"
          className="rounded-pill bg-primary-300 px-4 py-3 text-center text-base font-semibold text-white"
        >
          {strings.home.addSleep}
        </Link>
        <Link
          to="/mood/new"
          className="rounded-pill bg-accent-300 px-4 py-3 text-center text-base font-semibold text-white"
        >
          {strings.home.addMood}
        </Link>
      </div>

      <p className="text-center text-xs text-text-muted">{strings.common.medicalDisclaimer}</p>
    </main>
  )
}
