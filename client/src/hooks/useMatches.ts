import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { Match } from '../lib/types'

function hasMatchToday(matches: Match[]): boolean {
  const today = new Date().toDateString()
  return matches.some(m => new Date(m.startsAt).toDateString() === today)
}

export function useMatches() {
  return useQuery({
    queryKey: ['matches'],
    queryFn: () => api.get<Match[]>('/matches?stage=GROUP'),
    refetchInterval: (query) => {
      const data = query.state.data
      return data && hasMatchToday(data) ? 60_000 : false
    },
  })
}
