import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { LeaderboardEntry } from '../lib/types'

export function useLeaderboard() {
  return useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => api.get<LeaderboardEntry[]>('/leaderboard'),
    refetchInterval: 60_000,
  })
}
