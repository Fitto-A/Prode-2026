import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { Prediction } from '../lib/types'

export function usePredictions() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['predictions'],
    queryFn: () => api.get<Prediction[]>('/predictions/me'),
  })

  const mutation = useMutation({
    mutationFn: ({ matchId, homeScore, awayScore }: { matchId: number; homeScore: number; awayScore: number }) =>
      api.post<Prediction>(`/predictions/${matchId}`, { homeScore, awayScore }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['predictions'] })
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] })
    },
  })

  function savePrediction(matchId: number, homeScore: number, awayScore: number) {
    mutation.mutate({ matchId, homeScore, awayScore })
  }

  return {
    ...query,
    savePrediction,
    isSaving: mutation.isPending,
    saveError: mutation.error,
  }
}
