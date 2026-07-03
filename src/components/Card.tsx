import type { ReactNode } from 'react'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-card bg-surface-card px-5 py-4 shadow-sm ${className}`}>
      {children}
    </div>
  )
}
