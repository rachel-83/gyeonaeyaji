import { supabase } from '../supabaseClient'

export interface WeatherSnapshot {
  id: string
  source_id: string
  temperature: number | null
  humidity: number | null
  pressure: number | null
  pm25: number | null
}

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('geolocation unsupported'))
      return
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 })
  })
}

async function fetchJson(url: string, timeoutMs = 6000): Promise<Record<string, unknown> | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

// 위치 권한 거부/네트워크 실패는 조용히 무시한다 — F8은 사용자 입력을 절대 막지 않는 배경 수집이다.
// 날씨/대기질 중 하나만 실패해도 나머지는 저장한다(allSettled 대신 각 fetch를 독립적으로 null-safe 처리).
export async function captureWeatherFor(sourceTable: string, sourceId: string) {
  try {
    const position = await getPosition()
    const { latitude, longitude } = position.coords

    const [weather, air] = await Promise.all([
      fetchJson(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,surface_pressure`,
      ),
      fetchJson(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=pm2_5`,
      ),
    ])

    if (!weather && !air) return

    const weatherCurrent = (weather?.current as Record<string, number>) ?? {}
    const airCurrent = (air?.current as Record<string, number>) ?? {}

    await supabase.from('weather_snapshot').insert({
      source_table: sourceTable,
      source_id: sourceId,
      temperature: weatherCurrent.temperature_2m ?? null,
      humidity: weatherCurrent.relative_humidity_2m ?? null,
      pressure: weatherCurrent.surface_pressure ?? null,
      pm25: airCurrent.pm2_5 ?? null,
    })
  } catch {
    // no-op: 조용히 무시
  }
}

export async function listWeatherFor(
  sourceTable: string,
  sourceIds: string[],
): Promise<Record<string, WeatherSnapshot>> {
  if (sourceIds.length === 0) return {}
  const { data, error } = await supabase
    .from('weather_snapshot')
    .select('*')
    .eq('source_table', sourceTable)
    .in('source_id', sourceIds)
    .order('recorded_at', { ascending: false })

  if (error) throw error
  const map: Record<string, WeatherSnapshot> = {}
  for (const row of data) {
    if (!map[row.source_id]) map[row.source_id] = row
  }
  return map
}
