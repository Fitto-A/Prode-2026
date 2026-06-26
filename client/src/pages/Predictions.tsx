import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { NavTabs } from '../components/NavTabs';
import { MatchCard } from '../components/MatchCard';
import { useMatches } from '../hooks/useMatches';
import { usePredictions } from '../hooks/usePredictions';
import type { Match } from '../lib/types';
import { CalendarDays, Trophy } from 'lucide-react';

type SortMode = 'group' | 'date';

function groupByGroup(matches: Match[]): [string, Match[]][] {
    const map = matches.reduce(
        (acc, m) => {
            const g = m.group ?? 'Sin grupo';
            acc[g] = [...(acc[g] ?? []), m];
            return acc;
        },
        {} as Record<string, Match[]>,
    );
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
}

function groupByDate(matches: Match[]): [string, Match[]][] {
    const sorted = [...matches].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
    const map = sorted.reduce(
        (acc, m) => {
            const key = new Date(m.startsAt).toLocaleDateString('es-AR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
            });
            acc[key] = [...(acc[key] ?? []), m];
            return acc;
        },
        {} as Record<string, Match[]>,
    );
    return Object.entries(map);
}

export function Predictions() {
    const { data: matches = [], isLoading: loadingMatches } = useMatches();
    const { data: predictions = [], isLoading: loadingPredictions, savePrediction, isSaving } = usePredictions();
    const [activeGroup, setActiveGroup] = useState<string | null>(null);
    const [sortMode, setSortMode] = useState<SortMode>('group');
    const [hideFinished, setHideFinished] = useState(false);

    const predMap = Object.fromEntries(predictions.map((p) => [p.matchId, p]));
    const totalPoints = predictions.reduce((sum, p) => sum + (p.points ?? 0), 0);
    const predicted = predictions.length;
    const evaluated = predictions.filter((p) => p.points !== null).length;

    const groups = [...new Set(matches.map((m) => m.group).filter(Boolean))].sort() as string[];

    const visibleMatches = hideFinished ? matches.filter((m) => m.status !== 'FINISHED') : matches;

    const sections =
        sortMode === 'date'
            ? groupByDate(visibleMatches)
            : groupByGroup(activeGroup ? visibleMatches.filter((m) => m.group === activeGroup) : visibleMatches);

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
                    ].map((stat) => (
                        <div key={stat.label} className="bg-bg-surface border border-border rounded-xl p-4 text-center">
                            <div className="font-display text-3xl font-black text-accent">{stat.value}</div>
                            <div className="text-xs text-muted mt-1">{stat.label}</div>
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-between mb-4 gap-3">
                    <div className="flex gap-2 flex-wrap flex-1">
                        {sortMode === 'group' && groups.length > 0 && (
                            <>
                                <button
                                    onClick={() => setActiveGroup(null)}
                                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                                        activeGroup === null
                                            ? 'bg-accent border-accent text-white'
                                            : 'border-border text-muted hover:border-accent/40'
                                    }`}
                                >
                                    Todos
                                </button>
                                {groups.map((g) => (
                                    <button
                                        key={g}
                                        onClick={() => setActiveGroup(activeGroup === g ? null : g)}
                                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                                            activeGroup === g
                                                ? 'bg-accent border-accent text-white'
                                                : 'border-border text-muted hover:border-accent/40'
                                        }`}
                                    >
                                        {g}
                                    </button>
                                ))}
                            </>
                        )}
                    </div>

                    <div className="flex bg-bg-surface border border-border rounded-lg p-0.5 flex-shrink-0">
                        <button
                            onClick={() => setSortMode('group')}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                                sortMode === 'group' ? 'bg-accent text-white' : 'text-muted hover:text-white'
                            }`}
                        >
                            Por grupo
                        </button>
                        <button
                            onClick={() => setSortMode('date')}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                                sortMode === 'date' ? 'bg-accent text-white' : 'text-muted hover:text-white'
                            }`}
                        >
                            Por fecha
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2 mb-4">
                    <button
                        role="switch"
                        aria-checked={hideFinished}
                        onClick={() => setHideFinished((v) => !v)}
                        className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                            hideFinished ? 'bg-accent' : 'bg-border'
                        }`}
                    >
                        <span
                            className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform duration-200 ${
                                hideFinished ? 'translate-x-4' : 'translate-x-0'
                            }`}
                        />
                    </button>
                    <span className="text-xs text-muted font-medium select-none">Ocultar partidos finalizados</span>
                </div>

                {loadingMatches || loadingPredictions ? (
                    <p className="text-muted text-sm text-center py-12">Cargando partidos...</p>
                ) : (
                    sections.map(([label, sectionMatches]) => {
                        const groupTeams =
                            sortMode === 'group'
                                ? Array.from(
                                      new Map(
                                          sectionMatches
                                              .flatMap((m) => [m.homeTeam, m.awayTeam])
                                              .filter((t): t is NonNullable<typeof t> => t !== null && t !== undefined)
                                              .map((t) => [t.id, t]),
                                      ).values(),
                                  )
                                : [];

                        return (
                            <div key={label} className="mb-6">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="flex items-center gap-3 border border-muted rounded-md p-2 text-sm font-semibold text-muted uppercase tracking-widest">
                                        <span className="">
                                            {sortMode === 'group' ? (
                                                `Grupo ${label}`
                                            ) : (
                                                <span className="flex items-center gap-1">
                                                    {<CalendarDays size={16} />} {label}
                                                </span>
                                            )}
                                        </span>
                                        {groupTeams.length > 0 && <span>•</span>}
                                        {groupTeams.length > 0 && (
                                            <div className="flex items-center gap-2">
                                                {groupTeams.map((team) => (
                                                    <img
                                                        key={team.id}
                                                        src={team.flag}
                                                        title={team.name}
                                                        className="w-5 h-3.5 object-cover rounded-sm opacity-80"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).style.display = 'none';
                                                        }}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </span>
                                    <div className="flex-1 h-px bg-muted" />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {sectionMatches.map((match) => (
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
                        );
                    })
                )}

                {!loadingMatches && !loadingPredictions && (
                    <div className="mt-8 mb-4 flex justify-center">
                        <Link
                            to="/knockout"
                            className="flex items-center gap-2 px-6 py-3 bg-accent text-white font-semibold rounded-xl hover:bg-accent/90 transition-colors"
                        >
                            <Trophy size={18} />
                            Continuar con Eliminatorias
                        </Link>
                    </div>
                )}
            </main>
        </div>
    );
}
