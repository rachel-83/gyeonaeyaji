interface ButtonGridProps {
  options: readonly string[]
  value: string | null
  onChange: (value: string) => void
}

export function ButtonGrid({ options, value, onChange }: ButtonGridProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map((option) => {
        const selected = option === value
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`rounded-card px-3 py-3 text-sm font-medium transition-colors ${
              selected
                ? 'bg-primary-500 text-white'
                : 'bg-surface-1 text-text-primary hover:bg-primary-100'
            }`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}
