import { supabase } from '../supabaseClient'

export type MedicationCategory = 'oral' | 'topical' | 'supplement'

export interface Medication {
  id: string
  name: string
  category: MedicationCategory
  applied_body_part: string | null
  steroid_flag: boolean
}

export interface DoseLog {
  id: string
  medication_id: string
}

export async function listMedications(): Promise<Medication[]> {
  const { data, error } = await supabase
    .from('medication')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function createMedication(input: {
  name: string
  category: MedicationCategory
  applied_body_part?: string
}) {
  const { error } = await supabase.from('medication').insert(input)
  if (error) throw error
}

function todayRange() {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return { start: start.toISOString(), end: end.toISOString() }
}

export async function listTodayDoses(): Promise<DoseLog[]> {
  const { start, end } = todayRange()
  const { data, error } = await supabase
    .from('dose_log')
    .select('id, medication_id')
    .gte('occurred_at', start)
    .lt('occurred_at', end)

  if (error) throw error
  return data
}

export async function addDose(medicationId: string) {
  const { error } = await supabase.from('dose_log').insert({ medication_id: medicationId })
  if (error) throw error
}

export async function removeDose(doseId: string) {
  const { error } = await supabase.from('dose_log').delete().eq('id', doseId)
  if (error) throw error
}
