import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { Match } from '../lib/types'

export const KNOCKOUT_STAGES = ['R32', 'R16', 'QF', 'SF', 'FINAL'] as const
export type KnockoutStage = typeof KNOCKOUT_STAGES[number]

export const STAGE_LABELS: Record<KnockoutStage, string> = {
  R32: 'Ronda de 32',
  R16: 'Octavos de Final',
  QF: 'Cuartos de Final',
  SF: 'Semifinales',
  FINAL: 'Final',
}

export function useKnockoutMatches() {
  return useQuery({
    queryKey: ['matches', 'knockout'],
    queryFn: async () => {
      const results = await Promise.all(
        KNOCKOUT_STAGES.map(stage => api.get<Match[]>(`/matches?stage=${stage}`))
      )
      return Object.fromEntries(
        KNOCKOUT_STAGES.map((stage, i) => [stage, results[i]])
      ) as Record<KnockoutStage, Match[]>
    },
    staleTime: 60_000,
  })
}
