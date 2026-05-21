import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { User } from '../lib/types'

export function useCurrentUser() {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: () => api.get<User>('/users/me'),
    retry: false,
  })
}
