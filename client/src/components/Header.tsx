import { useCurrentUser } from '../hooks/useCurrentUser'
import { api } from '../lib/api'
import { useQueryClient } from '@tanstack/react-query'

function getInitials(email: string) {
  const name = email.split('@')[0]
  const parts = name.split(/[._-]/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.substring(0, 2).toUpperCase()
}

export function Header() {
  const { data: user } = useCurrentUser()
  const queryClient = useQueryClient()

  async function handleLogout() {
    if (!confirm('¿Cerrar sesión?')) return
    await api.post('/auth/logout', {})
    queryClient.clear()
    window.location.href = '/login'
  }

  return (
    <header className="bg-bg-surface border-b border-border px-6 py-3 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-accent rounded-lg flex items-center justify-center text-lg">⚽</div>
        <div>
          <div className="font-display font-bold text-xl leading-none">PRODE 2026</div>
          <div className="text-[10px] text-muted uppercase tracking-widest">Mundial de Fútbol</div>
        </div>
      </div>

      {user && (
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-bg-surface2 border border-border rounded-full px-3 py-1 hover:border-accent/40 transition-colors"
        >
          <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center text-xs font-bold">
            {getInitials(user.email)}
          </div>
          <span className="text-xs text-muted">{user.name}</span>
        </button>
      )}
    </header>
  )
}
