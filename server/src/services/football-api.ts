import 'dotenv/config'

const BASE_URL = 'https://api.wc2026api.com'

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${process.env.WC2026_API_KEY}` },
  })
  if (!res.ok) throw new Error(`WC2026 API ${res.status}: ${path}`)
  return res.json() as Promise<T>
}

export interface WC2026Match {
  id: number
  match_number: number
  round: string
  group_name: string | null
  home_team_id: number | null
  home_team: string | null
  home_team_code: string | null
  home_team_flag: string | null
  away_team_id: number | null
  away_team: string | null
  away_team_code: string | null
  away_team_flag: string | null
  stadium_id: number | null
  stadium: string | null
  stadium_city: string | null
  stadium_country: string | null
  kickoff_utc: string
  status: string
  home_score: number | null
  away_score: number | null
  home_pen: number | null
  away_pen: number | null
}

export async function fetchAllMatches(): Promise<WC2026Match[]> {
  return apiFetch<WC2026Match[]>('/matches')
}

export async function fetchLiveMatches(): Promise<WC2026Match[]> {
  return apiFetch<WC2026Match[]>('/matches?status=live')
}

export function mapStatus(status: string): string {
  const s = status.toLowerCase().trim()
  if (s === 'finished' || s === 'ft' || s === 'aet' || s === 'pen' || s === 'complete' || s === 'completed' || s === 'ended') {
    return 'FINISHED'
  }
  if (s === 'live' || s === 'in_play' || s === 'playing' || s === 'ht' || s === 'halftime' || s === 'half_time') {
    return 'LIVE'
  }
  console.warn(`[mapStatus] Unknown API status: "${status}", defaulting to SCHEDULED`)
  return 'SCHEDULED'
}

export function mapStage(round: string): string {
  const r = round.toLowerCase()
  if (r.includes('group')) return 'GROUP'
  if (r.includes('32')) return 'R32'
  if (r.includes('16')) return 'R16'
  if (r === 'qf' || r.includes('quarter')) return 'QF'
  if (r === 'sf' || r.includes('semi')) return 'SF'
  if (r.includes('third') || r.includes('3rd') || r.includes('place')) return '3RD'
  if (r.includes('final')) return 'FINAL'
  console.warn(`[mapStage] Unknown round: "${round}", defaulting to GROUP`)
  return 'GROUP'
}
