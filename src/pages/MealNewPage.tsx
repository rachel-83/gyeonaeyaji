import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { strings } from '../strings/strings.ko'
import { Card } from '../components/Card'
import { uploadMealPhoto, createMeal, type MealType } from '../lib/api/meals'

const MEAL_TYPES: { value: MealType; label: string }[] = [
  { value: 'breakfast', label: strings.meal.mealTypeBreakfast },
  { value: 'lunch', label: strings.meal.mealTypeLunch },
  { value: 'dinner', label: strings.meal.mealTypeDinner },
  { value: 'snack', label: strings.meal.mealTypeSnack },
]

export function MealNewPage() {
  const navigate = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [mealType, setMealType] = useState<MealType | null>(null)
  const [tagsInput, setTagsInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null
    setFile(selected)
    setPreviewUrl(selected ? URL.createObjectURL(selected) : null)
  }

  const canSave = mealType !== null

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!mealType) return
    setSaving(true)
    setError(null)
    try {
      const photo_path = file ? await uploadMealPhoto(file) : undefined
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
      await createMeal({ photo_path, meal_type: mealType, tags })
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen px-5 py-6">
      <h1 className="mb-4 text-xl font-bold text-primary-700">{strings.meal.newTitle}</h1>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <Card>
          <p className="mb-3 font-semibold text-text-primary">{strings.meal.photoLabel}</p>
          {previewUrl && (
            <img src={previewUrl} alt="" className="mb-3 h-48 w-full rounded-card object-cover" />
          )}
          <label className="inline-block rounded-pill bg-surface-1 px-4 py-3 text-center text-sm font-semibold text-text-primary">
            {strings.meal.photoTakeButton}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </Card>

        <Card>
          <p className="mb-3 font-semibold text-text-primary">{strings.meal.mealTypeLabel}</p>
          <div className="grid grid-cols-4 gap-2">
            {MEAL_TYPES.map((t) => {
              const selected = t.value === mealType
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setMealType(t.value)}
                  className={`rounded-card px-2 py-3 text-sm font-medium transition-colors ${
                    selected ? 'bg-primary-500 text-white' : 'bg-surface-1 text-text-primary hover:bg-primary-100'
                  }`}
                >
                  {t.label}
                </button>
              )
            })}
          </div>
        </Card>

        <Card>
          <label className="flex flex-col gap-2">
            <span className="font-semibold text-text-primary">{strings.meal.tagsLabel}</span>
            <input
              type="text"
              placeholder={strings.meal.tagsPlaceholder}
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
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
          {strings.meal.saveButton}
        </button>
      </form>
    </main>
  )
}
