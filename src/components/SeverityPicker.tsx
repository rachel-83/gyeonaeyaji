interface SeverityPickerProps {
  value: number | null
  onChange: (value: number) => void
}

export function SeverityPicker({ value, onChange }: SeverityPickerProps) {
  return (
    <div className="flex justify-between gap-2">
      {[1, 2, 3, 4, 5].map((level) => {
        const selected = level === value
        return (
          <button
            key={level}
            type="button"
            onClick={() => onChange(level)}
            aria-label={`강도 ${level}`}
            className={`flex h-12 w-12 items-center justify-center rounded-pill border-2 text-base font-semibold transition-colors ${
              selected
                ? 'border-primary-500 bg-primary-500 text-white'
                : 'border-primary-200 bg-surface-card text-text-primary'
            }`}
          >
            {level}
          </button>
        )
      })}
    </div>
  )
}
