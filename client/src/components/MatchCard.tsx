import { useState } from 'react'
import type { Match, Prediction } from '../lib/types'
import { translateTeam } from '../lib/teamNames'

interface Props {
  match: Match
  prediction?: Prediction
  onSave: (matchId: number, homeScore: number, awayScore: number) => void
  isSaving: boolean
}

function TeamFlag({ flag }: { flag?: string | null }) {
  if (flag) {
    return (
      <img
        src={flag}
        className="w-6 h-4 object-cover rounded-sm flex-shrink-0"
        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
      />
    )
  }
  return <span className="w-6 h-4 rounded-sm bg-white/10 flex-shrink-0 inline-block" />
}

function isLocked(match: Match): boolean {
  const lockMs = parseInt(import.meta.env.VITE_LOCK_HOURS_BEFORE ?? '1') * 60 * 60 * 1000
  return new Date() > new Date(new Date(match.startsAt).getTime() - lockMs)
}

function getPointsColor(pts: number): string {
  if (pts === 5) return 'text-accent'
  if (pts >= 2) return 'text-yellow-400'
  if (pts === 1) return 'text-orange-400'
  return 'text-red-400'
}

export function MatchCard({ match, prediction, onSave, isSaving }: Props) {
  const [home, setHome] = useState(prediction?.homeScore?.toString() ?? '')
  const [away, setAway] = useState(prediction?.awayScore?.toString() ?? '')

  const locked = isLocked(match)
  const hasPrediction = prediction !== undefined
  const hasResult = match.homeScore !== null && match.awayScore !== null
  const teamsUnknown = !match.homeTeam || !match.awayTeam
  const pts = prediction?.points

  const matchDate = new Date(match.startsAt).toLocaleDateString('es-AR', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  })

  function handleSave() {
    const h = parseInt(home)
    const a = parseInt(away)
    if (isNaN(h) || isNaN(a)) return
    onSave(match.id, h, a)
  }

  return (
    <div className={`bg-bg-surface border rounded-xl p-4 transition-colors ${hasPrediction ? 'border-accent/30' : 'border-border hover:border-white/15'}`}>
      <div className="flex justify-between items-center mb-3">
        <span className="text-[11px] text-muted uppercase tracking-widest">
          {match.group ? `Grupo ${match.group} · ` : ''}{matchDate}
        </span>
        {hasResult ? (
          <span className="text-[11px] text-muted">
            Real: {match.homeScore}-{match.awayScore}
            {pts !== null && pts !== undefined && (
              <span className={`ml-2 font-bold font-display ${getPointsColor(pts)}`}>
                {pts > 0 ? '+' : ''}{pts} pts
              </span>
            )}
          </span>
        ) : hasPrediction ? (
          <span className="text-[11px] text-accent">✓ guardado</span>
        ) : locked ? (
          <span className="text-[11px] text-muted">🔒 cerrado</span>
        ) : (
          <span className="text-[11px] text-muted">pendiente</span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="flex-1 text-sm font-semibold flex items-center gap-2">
          <TeamFlag flag={match.homeTeam?.flag} />
          {match.homeTeam?.name ? translateTeam(match.homeTeam.name) : 'Por definir'}
        </span>

        <div className="flex items-center gap-1.5">
          <input
            type="number"
            min={0}
            max={20}
            placeholder="–"
            value={home}
            onChange={e => setHome(e.target.value)}
            disabled={locked || hasResult || teamsUnknown}
            className="w-11 h-10 bg-bg-surface2 border border-border rounded-lg text-center text-lg font-bold outline-none focus:border-accent transition-colors disabled:opacity-40"
          />
          <span className="text-muted text-sm font-medium">–</span>
          <input
            type="number"
            min={0}
            max={20}
            placeholder="–"
            value={away}
            onChange={e => setAway(e.target.value)}
            disabled={locked || hasResult || teamsUnknown}
            className="w-11 h-10 bg-bg-surface2 border border-border rounded-lg text-center text-lg font-bold outline-none focus:border-accent transition-colors disabled:opacity-40"
          />
        </div>

        <span className="flex-1 text-sm font-semibold text-right flex items-center justify-end gap-2">
          {match.awayTeam?.name ? translateTeam(match.awayTeam.name) : 'Por definir'}
          <TeamFlag flag={match.awayTeam?.flag} />
        </span>
      </div>

      {!locked && !hasResult && !teamsUnknown && (
        <button
          onClick={handleSave}
          disabled={isSaving || home === '' || away === ''}
          className={`mt-3 w-full py-2 rounded-lg text-xs font-medium border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
            hasPrediction
              ? 'border-accent/40 text-accent'
              : 'border-border text-muted hover:border-accent hover:text-accent'
          }`}
        >
          {isSaving ? 'Guardando...' : hasPrediction ? '✓ Pronóstico guardado' : 'Guardar pronóstico'}
        </button>
      )}
    </div>
  )
}
