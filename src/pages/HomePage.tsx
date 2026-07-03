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

function daysSince(startedAt: string) {
  const start = new Date(startedAt + 'T00:00:00')
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return Math.max(diffDays + 1, 1)
}

export function HomePage() {
  const { signOut } = useAuth()
  const [symptoms, setSymptoms] = useState<SymptomEpisode[]>([])
  const [medications, setMedications] = useState<Medication[]>([])
  const [todayDoses, setTodayDoses] = useState<DoseLog[]>([])
  const [loading, setLoading] = useState(true)

  async function refresh() {
    setLoading(true)
    const [s, m, d] = await Promise.all([listOpenSymptoms(), listMedications(), listTodayDoses()])
    setSymptoms(s)
    setMedications(m)
    setTodayDoses(d)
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

  const hasAnyData = symptoms.length > 0 || medications.length > 0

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
