import { Header } from '../components/Header'
import { NavTabs } from '../components/NavTabs'
import { MatchCard } from '../components/MatchCard'
import { useKnockoutMatches, KNOCKOUT_STAGES, STAGE_LABELS } from '../hooks/useKnockoutMatches'
import { usePredictions } from '../hooks/usePredictions'

export function Knockout() {
  const { data: stages, isLoading } = useKnockoutMatches()
  const { data: predictions = [], savePrediction, isSaving } = usePredictions()

  const predMap = Object.fromEntries(predictions.map(p => [p.matchId, p]))

  const hasAnyMatches = stages && KNOCKOUT_STAGES.some(s => (stages[s]?.length ?? 0) > 0)

  return (
    <div className="min-h-screen bg-bg">
      <Header />
      <NavTabs />
      <main className="max-w-4xl mx-auto px-4 py-6">
        {isLoading ? (
          <p className="text-muted text-sm text-center py-12">Cargando eliminatorias...</p>
        ) : !hasAnyMatches ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
            <div className="text-5xl">🏆</div>
            <p className="font-semibold text-lg">Las eliminatorias aún no comenzaron</p>
            <p className="text-muted text-sm">Los cruces se definirán al terminar la fase de grupos.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {KNOCKOUT_STAGES.map(stage => {
              const matches = stages?.[stage] ?? []
              if (matches.length === 0) return null
              return (
                <section key={stage}>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs font-semibold text-muted uppercase tracking-widest">
                      {STAGE_LABELS[stage]}
                    </span>
                    <div className="flex-1 h-px bg-border" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {matches.map(match => (
                      <MatchCard
                        key={match.id}
                        match={match}
                        prediction={predMap[match.id]}
                        onSave={savePrediction}
                        isSaving={isSaving}
                      />
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
