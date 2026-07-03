import { supabase } from '../supabaseClient'

export interface SleepLog {
  id: string
  sleep_date: string
  bedtime: string | null
  wake_time: string | null
}

export async function getLatestSleep(): Promise<SleepLog | null> {
  const { data, error } = await supabase
    .from('sleep_log')
    .select('*')
    .order('sleep_date', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw error
  return data
}

export async function upsertSleep(input: { sleep_date: string; bedtime: string; wake_time: string }) {
  const { error } = await supabase.from('sleep_log').upsert(input, { onConflict: 'user_id,sleep_date' })
  if (error) throw error
}
