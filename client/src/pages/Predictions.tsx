import { Header } from '../components/Header'
import { NavTabs } from '../components/NavTabs'
import { MatchCard } from '../components/MatchCard'
import { useMatches } from '../hooks/useMatches'
import { usePredictions } from '../hooks/usePredictions'
import type { Match } from '../lib/types'

function groupByGroup(matches: Match[]): Record<string, Match[]> {
  return matches.reduce((acc, m) => {
    const g = m.group ?? 'Eliminatorias'
    acc[g] = [...(acc[g] ?? []), m]
    return acc
  }, {} as Record<string, Match[]>)
}

export function Predictions() {
  const { data: matches = [], isLoading: loadingMatches } = useMatches()
  const { data: predictions = [], savePrediction, isSaving } = usePredictions()

  const predMap = Object.fromEntries(predictions.map(p => [p.matchId, p]))
  const totalPoints = predictions.reduce((sum, p) => sum + (p.points ?? 0), 0)
  const predicted = predictions.length
  const evaluated = predictions.filter(p => p.points !== null).length

  const grouped = groupByGroup(matches)

  return (
    <div className="min-h-screen bg-bg">
      <Header />
      <NavTabs />
      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { value: totalPoints, label: 'puntos totales' },
            { value: `${predicted}/${matches.length}`, label: 'pronosticados' },
            { value: evaluated, label: 'evaluados' },
          ].map(stat => (
            <div key={stat.label} className="bg-bg-surface border border-border rounded-xl p-4 text-center">
              <div className="font-display text-3xl font-black text-accent">{stat.value}</div>
              <div className="text-xs text-muted mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {loadingMatches ? (
          <p className="text-muted text-sm text-center py-12">Cargando partidos...</p>
        ) : (
          Object.entries(grouped).sort().map(([group, groupMatches]) => (
            <div key={group} className="mb-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs font-semibold text-muted uppercase tracking-widest">
                  Grupo {group}
                </span>
                <div className="flex-1 h-px bg-border" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {groupMatches.map(match => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    prediction={predMap[match.id]}
                    onSave={savePrediction}
                    isSaving={isSaving}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  )
}
