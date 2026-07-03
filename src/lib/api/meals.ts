import { supabase } from '../supabaseClient'

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface MealLog {
  id: string
  photo_path: string | null
  meal_type: MealType
  tags: string[]
  occurred_at: string
}

export interface MealLogWithUrl extends MealLog {
  photoUrl: string | null
}

const BUCKET = 'meal-photos'

export async function uploadMealPhoto(file: File): Promise<string> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('로그인이 필요합니다.')

  const ext = file.type === 'image/png' ? 'png' : 'jpg'
  const path = `${user.id}/${crypto.randomUUID()}.${ext}`

  const { error } = await supabase.storage.from(BUCKET).upload(path, file)
  if (error) throw error
  return path
}

export async function createMeal(input: { photo_path?: string; meal_type: MealType; tags: string[] }) {
  const { error } = await supabase.from('meal_log').insert(input)
  if (error) throw error
}

function todayRange() {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return { start: start.toISOString(), end: end.toISOString() }
}

export async function listTodayMeals(): Promise<MealLogWithUrl[]> {
  const { start, end } = todayRange()
  const { data, error } = await supabase
    .from('meal_log')
    .select('*')
    .gte('occurred_at', start)
    .lt('occurred_at', end)
    .order('occurred_at', { ascending: true })

  if (error) throw error

  const withUrls = await Promise.all(
    data.map(async (meal) => {
      if (!meal.photo_path) return { ...meal, photoUrl: null }
      const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrl(meal.photo_path, 3600)
      return { ...meal, photoUrl: signed?.signedUrl ?? null }
    }),
  )
  return withUrls
}
