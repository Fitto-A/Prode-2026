import { Header } from '../components/Header';
import { NavTabs } from '../components/NavTabs';
import premiosUrl from '../../assets/PRODE_2026.png';

const POINTS = [
    { label: 'Resultado exacto', desc: 'Ej: pronosticás 2-1, termina 2-1', pts: 5, color: 'text-yellow-400' },
    { label: 'Resultado correcto', desc: 'Ganador o empate bien, marcador diferente', pts: 2, color: 'text-accent' },
    { label: 'Goles del local exactos', desc: 'Solo los goles del equipo local', pts: 1, color: 'text-accent' },
    { label: 'Goles del visitante exactos', desc: 'Solo los goles del equipo visitante', pts: 1, color: 'text-accent' },
];

export function Scoring() {
    return (
        <div className="min-h-screen bg-bg">
            <Header />
            <NavTabs />
            <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
                <div>
                    <h2 className="text-xl font-bold mb-1">Sistema de puntuación</h2>
                    <p className="text-sm text-muted">Así se calculan los puntos del Prode</p>
                </div>

                <div className="bg-bg-surface border border-border rounded-xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-border">
                        <p className="text-sm font-semibold">⭐ Puntos por partido</p>
                    </div>
                    {POINTS.map((item) => (
                        <div
                            key={item.label}
                            className="flex items-center justify-between px-4 py-4 border-b border-border last:border-0"
                        >
                            <div>
                                <div className="text-sm font-medium">{item.label}</div>
                                <div className="text-xs text-muted">{item.desc}</div>
                            </div>
                            <div className={`font-display text-2xl font-bold ${item.color} ml-4`}>{item.pts}</div>
                        </div>
                    ))}
                </div>

                <div className="bg-bg-surface border border-border rounded-xl p-4 space-y-2">
                    <p className="text-sm font-semibold">📅 Calendario</p>
                    <div className="text-sm text-muted space-y-1">
                        <div>📍 Estados Unidos, Canadá y México</div>
                        <div>🗓 Fase de grupos: 11 de junio – 2 de julio de 2026</div>
                        <div>⚔️ Octavos: 5–13 de julio de 2026</div>
                        <div>🏆 Final: 19 de julio de 2026</div>
                    </div>
                </div>

                <div className="bg-bg-surface border border-border rounded-xl p-4">
                    <p className="text-sm font-semibold mb-2">🔒 Cierre de pronósticos</p>
                    <p className="text-sm text-muted">
                        Los pronósticos se cierran <strong className="text-white">1 hora antes</strong> del inicio de
                        cada partido. Podés seguir cargando otros partidos mientras ese ya esté bloqueado.
                    </p>
                </div>

                <div className="bg-bg-surface border border-border rounded-xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-border">
                        <p className="text-sm font-semibold">🏅 Premios</p>
                    </div>
                    <img src={premiosUrl} alt="Premios del Prode 2026" className="w-full object-contain" />
                </div>
            </main>
        </div>
    );
}
