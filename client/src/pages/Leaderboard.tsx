import { Header } from '../components/Header'
import { NavTabs } from '../components/NavTabs'
import { useLeaderboard } from '../hooks/useLeaderboard'
import { useCurrentUser } from '../hooks/useCurrentUser'

const MEDALS = ['🥇', '🥈', '🥉']
const POS_COLORS = ['text-yellow-400', 'text-slate-300', 'text-orange-400']

export function Leaderboard() {
  const { data: entries = [], isLoading } = useLeaderboard()
  const { data: me } = useCurrentUser()

  return (
    <div className="min-h-screen bg-bg">
      <Header />
      <NavTabs />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <h2 className="text-xl font-bold mb-1">Tabla de posiciones</h2>
        <p className="text-sm text-muted mb-5">Ranking actualizado con los partidos disputados</p>

        {isLoading ? (
          <p className="text-muted text-sm text-center py-12">Cargando...</p>
        ) : (
          <div className="bg-bg-surface border border-border rounded-xl overflow-hidden">
            <div className="grid grid-cols-[48px_1fr_80px_80px] px-4 py-3 text-[11px] text-muted uppercase tracking-widest border-b border-border">
              <div>#</div>
              <div>Participante</div>
              <div className="text-right">Pronóst.</div>
              <div className="text-right">Puntos</div>
            </div>

            {entries.map((entry, i) => {
              const isMe = entry.userId === me?.id
              return (
                <div
                  key={entry.userId}
                  className={`grid grid-cols-[48px_1fr_80px_80px] px-4 py-3 items-center border-b border-border last:border-0 transition-colors ${
                    isMe ? 'bg-accent/5' : 'hover:bg-bg-surface2'
                  }`}
                >
                  <div className={`font-display text-xl font-bold ${POS_COLORS[i] ?? 'text-muted'}`}>
                    {i < 3 ? MEDALS[i] : i + 1}
                  </div>
                  <div>
                    <div className="text-sm font-medium flex items-center gap-2">
                      {entry.name}
                      {isMe && (
                        <span className="text-[10px] bg-accent/15 text-accent px-2 py-0.5 rounded-full font-semibold">
                          Vos
                        </span>
                      )}
                    </div>
                    {entry.establecimiento && (
                      <div className="text-xs text-muted">{entry.establecimiento}</div>
                    )}
                  </div>
                  <div className="text-xs text-muted text-right">{entry.predictedCount}</div>
                  <div className="font-display text-xl text-accent font-bold text-right">
                    {entry.totalPoints}
                  </div>
                </div>
              )
            })}

            {entries.length === 0 && (
              <div className="py-12 text-center text-muted text-sm">
                Aún no hay pronósticos registrados.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
