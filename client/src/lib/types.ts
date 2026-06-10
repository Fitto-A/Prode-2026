export interface User {
  id: string
  email: string
  name: string
  establecimiento: string | null
}

export interface Team {
  id: number
  name: string
  flag: string
  group: string
}

export interface Match {
  id: number
  group: string | null
  stage: string
  homeTeam: Team | null
  awayTeam: Team | null
  stadium: string
  startsAt: string
  status: 'SCHEDULED' | 'LIVE' | 'FINISHED'
  homeScore: number | null
  awayScore: number | null
}

export interface Prediction {
  id: string
  matchId: number
  homeScore: number
  awayScore: number
  points: number | null
}

export interface LeaderboardEntry {
  userId: string
  name: string
  email: string
  establecimiento: string | null
  totalPoints: number
  predictedCount: number
  exactCount: number
}
