import { Header } from '../components/Header'
import { NavTabs } from '../components/NavTabs'
import { useLeaderboard } from '../hooks/useLeaderboard'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs'
import type { LeaderboardEntry } from '../lib/types'

function toTitleCase(str: string) {
  return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
}

const MEDALS = ['🥇', '🥈', '🥉']
const POS_COLORS = ['text-yellow-400', 'text-slate-300', 'text-orange-400']
const ESTABLECIMIENTOS = ['Mar del Plata', 'Rawson', 'Puerto Deseado']

function RankingTable({ entries, meId }: { entries: LeaderboardEntry[]; meId?: string }) {
  const maxExact = entries.length > 0 ? Math.max(...entries.map(e => e.exactCount)) : 0
  const hasExactLeader = maxExact > 0

  return (
    <div className="bg-bg-surface border border-border rounded-xl overflow-hidden">
      <div className="grid grid-cols-[36px_1fr_52px] sm:grid-cols-[48px_1fr_80px_80px] px-4 py-3 text-[11px] text-muted uppercase tracking-widest border-b border-border">
        <div>#</div>
        <div>Participante</div>
        <div className="hidden sm:block text-right">Pronóst.</div>
        <div className="text-right">Puntos</div>
      </div>

      {entries.map((entry, i) => {
        const isMe = entry.userId === meId
        const isExactLeader = hasExactLeader && entry.exactCount === maxExact
        return (
          <div
            key={entry.userId}
            className={`grid grid-cols-[36px_1fr_52px] sm:grid-cols-[48px_1fr_80px_80px] px-4 py-3 items-center border-b border-border last:border-0 transition-colors ${
              isMe ? 'bg-accent/5' : 'hover:bg-bg-surface2'
            }`}
          >
            <div className={`font-display text-xl font-bold ${POS_COLORS[i] ?? 'text-muted'}`}>
              {i < 3 ? MEDALS[i] : i + 1}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium flex items-center gap-1.5 flex-wrap">
                <span className="truncate">{toTitleCase(entry.name)}</span>
                {isMe && (
                  <span className="text-[10px] bg-accent/15 text-accent px-2 py-0.5 rounded-full font-semibold flex-shrink-0">
                    Vos
                  </span>
                )}
                {isExactLeader && (
                  <span className="text-[10px] bg-orange-500/15 text-orange-400 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1 flex-shrink-0">
                    🎯 {entry.exactCount} exacto{entry.exactCount !== 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <div className="text-xs text-muted truncate">
                <span className="sm:hidden">{entry.establecimiento ?? entry.email}</span>
                <span className="hidden sm:inline">{entry.email}{entry.establecimiento ? ` · ${entry.establecimiento}` : ''}</span>
              </div>
            </div>
            <div className="hidden sm:block text-xs text-muted text-right">{entry.predictedCount}</div>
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
  )
}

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
          <Tabs defaultValue="general">
            <TabsList className="w-full">
              <TabsTrigger value="general">General</TabsTrigger>
              {ESTABLECIMIENTOS.map((est) => (
                <TabsTrigger key={est} value={est}>{est}</TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="general">
              <RankingTable entries={entries} meId={me?.id} />
            </TabsContent>

            {ESTABLECIMIENTOS.map((est) => (
              <TabsContent key={est} value={est}>
                <RankingTable
                  entries={entries.filter((e) => e.establecimiento === est)}
                  meId={me?.id}
                />
              </TabsContent>
            ))}
          </Tabs>
        )}
      </main>
    </div>
  )
}
