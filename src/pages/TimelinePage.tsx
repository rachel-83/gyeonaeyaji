import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { strings } from '../strings/strings.ko'
import { listSymptomsForMonth, type SymptomEpisode } from '../lib/api/symptoms'

const PALETTE = ['bg-primary-500', 'bg-accent-500', 'bg-danger-500', 'bg-primary-300', 'bg-accent-300', 'bg-primary-700']

function colorFor(key: string) {
  let hash = 0
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  return PALETTE[hash % PALETTE.length]
}

function localDateString(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function TimelinePage() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [episodes, setEpisodes] = useState<SymptomEpisode[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    listSymptomsForMonth(year, month).then((data) => {
      setEpisodes(data)
      setLoading(false)
    })
  }, [year, month])

  function goPrevMonth() {
    if (month === 1) {
      setYear(year - 1)
      setMonth(12)
    } else {
      setMonth(month - 1)
    }
  }

  function goNextMonth() {
    if (month === 12) {
      setYear(year + 1)
      setMonth(1)
    } else {
      setMonth(month + 1)
    }
  }

  const daysInMonth = new Date(year, month, 0).getDate()
  const monthStart = `${year}-${String(month).padStart(2, '0')}-01`
  const monthEnd = `${year}-${String(month).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`
  const today = localDateString(now)
  const gridStyle = { gridTemplateColumns: `repeat(${daysInMonth}, minmax(20px, 1fr))` }

  const bars = episodes
    .map((ep) => {
      const effectiveEnd = ep.ended_at ?? today
      const clippedStart = ep.started_at < monthStart ? monthStart : ep.started_at
      const clippedEnd = effectiveEnd > monthEnd ? monthEnd : effectiveEnd
      if (clippedEnd < clippedStart) return null
      const startDay = Number(clippedStart.slice(8, 10))
      const endDay = Number(clippedEnd.slice(8, 10))
      return { ep, startDay, endDay }
    })
    .filter((b): b is { ep: SymptomEpisode; startDay: number; endDay: number } => b !== null)

  return (
    <main className="min-h-screen px-5 py-6">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-primary-700">{strings.timeline.title}</h1>
        <Link to="/" className="text-sm text-text-secondary underline">
          {strings.timeline.backToHome}
        </Link>
      </header>

      <div className="mb-4 flex items-center justify-center gap-4">
        <button type="button" onClick={goPrevMonth} className="rounded-pill bg-surface-1 px-3 py-2 text-text-primary">
          ◀
        </button>
        <span className="font-semibold text-text-primary">
          {year}년 {month}월
        </span>
        <button type="button" onClick={goNextMonth} className="rounded-pill bg-surface-1 px-3 py-2 text-text-primary">
          ▶
        </button>
      </div>

      {!loading && bars.length === 0 && <p className="text-center text-text-secondary">{strings.timeline.emptyState}</p>}

      {bars.length > 0 && (
        <div className="overflow-x-auto">
          <div style={{ minWidth: daysInMonth * 20 }}>
            <div className="grid mb-2" style={gridStyle}>
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => (
                <div key={day} className="text-center text-[10px] text-text-muted">
                  {day === 1 || day % 5 === 0 ? day : ''}
                </div>
              ))}
            </div>
            {bars.map(({ ep, startDay, endDay }) => (
              <div key={ep.id} className="mb-3">
                <p className="mb-1 text-xs text-text-secondary">
                  {ep.body_part} · {ep.symptom_type}
                </p>
                <div className="grid" style={gridStyle}>
                  <div
                    style={{ gridColumnStart: startDay, gridColumnEnd: endDay + 1 }}
                    className={`h-4 rounded-pill ${colorFor(ep.symptom_type)}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
