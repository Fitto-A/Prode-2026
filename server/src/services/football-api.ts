import 'dotenv/config'

const BASE_URL = 'https://v3.football.api-sports.io'

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'x-apisports-key': process.env.API_FOOTBALL_KEY! },
  })
  if (!res.ok) throw new Error(`API-Football ${res.status}: ${path}`)
  const data = await res.json() as { response: T }
  return data.response
}

interface ApiTeam {
  team: { id: number; name: string }
}

interface ApiFixture {
  fixture: { id: number; date: string; status: { short: string } }
  league: { round: string }
  teams: {
    home: { id: number }
    away: { id: number }
  }
  goals: { home: number | null; away: number | null }
}

const LEAGUE_ID = () => process.env.FOOTBALL_LEAGUE_ID ?? '1'
const SEASON = 2026

export async function fetchTeams() {
  return apiFetch<ApiTeam[]>(`/teams?league=${LEAGUE_ID()}&season=${SEASON}`)
}

export async function fetchFixtures() {
  return apiFetch<ApiFixture[]>(`/fixtures?league=${LEAGUE_ID()}&season=${SEASON}`)
}

export async function fetchLiveFixtures() {
  return apiFetch<ApiFixture[]>('/fixtures?live=all')
}

export function mapStatus(short: string): string {
  if (['FT', 'AET', 'PEN'].includes(short)) return 'FINISHED'
  if (['1H', '2H', 'ET', 'P', 'HT', 'BT'].includes(short)) return 'LIVE'
  return 'SCHEDULED'
}

export function mapStage(round: string): string {
  const r = round.toLowerCase()
  if (r.includes('group')) return 'GROUP'
  if (r.includes('round of 32')) return 'R32'
  if (r.includes('round of 16')) return 'R16'
  if (r.includes('quarter')) return 'QF'
  if (r.includes('semi')) return 'SF'
  if (r.includes('final')) return 'FINAL'
  return 'GROUP'
}
