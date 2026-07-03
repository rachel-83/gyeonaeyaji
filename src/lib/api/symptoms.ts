import { supabase } from '../supabaseClient'

export interface SymptomEpisode {
  id: string
  body_part: string
  symptom_type: string
  severity: number
  started_at: string
  ended_at: string | null
  notes: string | null
}

export async function listOpenSymptoms(): Promise<SymptomEpisode[]> {
  const { data, error } = await supabase
    .from('symptom_episode')
    .select('*')
    .is('ended_at', null)
    .order('started_at', { ascending: true })

  if (error) throw error
  return data
}

export async function createSymptom(input: {
  body_part: string
  symptom_type: string
  severity: number
  started_at: string
}): Promise<string> {
  const { data, error } = await supabase.from('symptom_episode').insert(input).select('id').single()
  if (error) throw error
  return data.id
}

export async function listSymptomsForMonth(year: number, month: number): Promise<SymptomEpisode[]> {
  const monthStart = `${year}-${String(month).padStart(2, '0')}-01`
  const lastDay = new Date(year, month, 0).getDate()
  const monthEnd = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

  const { data, error } = await supabase
    .from('symptom_episode')
    .select('*')
    .lte('started_at', monthEnd)
    .or(`ended_at.is.null,ended_at.gte.${monthStart}`)
    .order('started_at', { ascending: true })

  if (error) throw error
  return data
}

export async function endSymptom(id: string) {
  const today = new Date().toISOString().slice(0, 10)
  const { error } = await supabase.from('symptom_episode').update({ ended_at: today }).eq('id', id)
  if (error) throw error
}
