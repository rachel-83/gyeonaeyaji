import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { strings } from '../strings/strings.ko'
import { Card } from '../components/Card'
import { BodyPartGrid } from '../components/BodyPartGrid'
import { ButtonGrid } from '../components/ButtonGrid'
import { SeverityPicker } from '../components/SeverityPicker'
import { createSymptom } from '../lib/api/symptoms'
import { captureWeatherFor } from '../lib/api/weather'

const SYMPTOM_TYPES = [
  '통증',
  '가려움',
  '붓기',
  '발진',
  '저림',
  '소화불량',
  '두통',
  '어지럼증',
  '피로',
  '기타',
] as const

const today = () => new Date().toISOString().slice(0, 10)

export function SymptomNewPage() {
  const navigate = useNavigate()
  const [bodyPart, setBodyPart] = useState<string | null>(null)
  const [symptomType, setSymptomType] = useState<string | null>(null)
  const [otherType, setOtherType] = useState('')
  const [severity, setSeverity] = useState<number | null>(null)
  const [startedAt, setStartedAt] = useState(today())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canSave = bodyPart && symptomType && severity

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!bodyPart || !symptomType || !severity) return
    setSaving(true)
    setError(null)
    try {
      const resolvedType = symptomType === '기타' ? otherType.trim() || '기타' : symptomType
      const id = await createSymptom({
        body_part: bodyPart,
        symptom_type: resolvedType,
        severity,
        started_at: startedAt,
      })
      captureWeatherFor('symptom_episode', id) // 배경 수집 — 완료를 기다리지 않는다
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen px-5 py-6">
      <h1 className="mb-4 text-xl font-bold text-primary-700">{strings.symptom.newTitle}</h1>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <Card>
          <p className="mb-3 font-semibold text-text-primary">{strings.symptom.bodyPartLabel}</p>
          <BodyPartGrid value={bodyPart} onChange={setBodyPart} />
        </Card>

        <Card>
          <p className="mb-3 font-semibold text-text-primary">{strings.symptom.symptomTypeLabel}</p>
          <ButtonGrid options={SYMPTOM_TYPES} value={symptomType} onChange={setSymptomType} />
          {symptomType === '기타' && (
            <input
              type="text"
              placeholder={strings.symptom.otherTypeLabel}
              value={otherType}
              onChange={(e) => setOtherType(e.target.value)}
              className="mt-3 w-full rounded-card border border-primary-200 px-4 py-3 text-base"
            />
          )}
        </Card>

        <Card>
          <p className="mb-3 font-semibold text-text-primary">{strings.symptom.severityLabel}</p>
          <SeverityPicker value={severity} onChange={setSeverity} />
        </Card>

        <Card>
          <label className="flex flex-col gap-2">
            <span className="font-semibold text-text-primary">{strings.symptom.startedAtLabel}</span>
            <input
              type="date"
              value={startedAt}
              max={today()}
              onChange={(e) => setStartedAt(e.target.value)}
              className="rounded-card border border-primary-200 px-4 py-3 text-base"
            />
          </label>
        </Card>

        {error && <p className="text-sm text-danger-500">{error}</p>}

        <button
          type="submit"
          disabled={!canSave || saving}
          className="rounded-pill bg-primary-500 px-4 py-3 text-base font-semibold text-white disabled:opacity-50"
        >
          {strings.symptom.saveButton}
        </button>
      </form>
    </main>
  )
}
