import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { strings } from '../strings/strings.ko'
import { Card } from '../components/Card'
import { createMedication, type MedicationCategory } from '../lib/api/medications'

const CATEGORIES: { value: MedicationCategory; label: string }[] = [
  { value: 'oral', label: strings.medication.categoryOral },
  { value: 'topical', label: strings.medication.categoryTopical },
  { value: 'supplement', label: strings.medication.categorySupplement },
]

export function MedicationNewPage() {
  const navigate = useNavigate()
  const [category, setCategory] = useState<MedicationCategory | null>(null)
  const [name, setName] = useState('')
  const [appliedBodyPart, setAppliedBodyPart] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canSave = category && name.trim().length > 0

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!category || !name.trim()) return
    setSaving(true)
    setError(null)
    try {
      await createMedication({
        name: name.trim(),
        category,
        applied_body_part: category === 'topical' ? appliedBodyPart.trim() || undefined : undefined,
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
      <h1 className="mb-4 text-xl font-bold text-primary-700">{strings.medication.newTitle}</h1>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <Card>
          <p className="mb-3 font-semibold text-text-primary">{strings.medication.categoryLabel}</p>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((c) => {
              const selected = c.value === category
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setCategory(c.value)}
                  className={`rounded-card px-3 py-3 text-sm font-medium transition-colors ${
                    selected ? 'bg-primary-500 text-white' : 'bg-surface-1 text-text-primary hover:bg-primary-100'
                  }`}
                >
                  {c.label}
                </button>
              )
            })}
          </div>
        </Card>

        <Card>
          <label className="flex flex-col gap-2">
            <span className="font-semibold text-text-primary">{strings.medication.nameLabel}</span>
            <input
              type="text"
              required
              placeholder={strings.medication.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-card border border-primary-200 px-4 py-3 text-base"
            />
          </label>
        </Card>

        {category === 'topical' && (
          <Card>
            <label className="flex flex-col gap-2">
              <span className="font-semibold text-text-primary">{strings.medication.appliedBodyPartLabel}</span>
              <input
                type="text"
                placeholder={strings.medication.appliedBodyPartPlaceholder}
                value={appliedBodyPart}
                onChange={(e) => setAppliedBodyPart(e.target.value)}
                className="rounded-card border border-primary-200 px-4 py-3 text-base"
              />
            </label>
          </Card>
        )}

        {error && <p className="text-sm text-danger-500">{error}</p>}

        <button
          type="submit"
          disabled={!canSave || saving}
          className="rounded-pill bg-primary-500 px-4 py-3 text-base font-semibold text-white disabled:opacity-50"
        >
          {strings.medication.saveButton}
        </button>
      </form>
    </main>
  )
}
