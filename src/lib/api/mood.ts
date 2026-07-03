import { supabase } from '../supabaseClient'

export interface MoodLog {
  id: string
  mood_date: string
  mood_score: number
  stress: boolean
  memo: string | null
}

function todayLocal() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export async function getTodayMood(): Promise<MoodLog | null> {
  const { data, error } = await supabase
    .from('mood_log')
    .select('*')
    .eq('mood_date', todayLocal())
    .maybeSingle()

  if (error) throw error
  return data
}

export async function upsertMood(input: { mood_date: string; mood_score: number; stress: boolean; memo?: string }) {
  const { error } = await supabase.from('mood_log').upsert(input, { onConflict: 'user_id,mood_date' })
  if (error) throw error
}
