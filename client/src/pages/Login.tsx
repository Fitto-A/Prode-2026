import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CircleCheckBig } from 'lucide-react';
import { api } from '../lib/api';
import logoUrl from '../../assets/LogoVeraz_Negativo.png';

type Step = 'email' | 'name' | 'sent';

const ESTABLECIMIENTOS = ['Mar del Plata', 'Rawson', 'Puerto Deseado'];

export function Login() {
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [establecimiento, setEstablecimiento] = useState('');
    const [step, setStep] = useState<Step>('email');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [searchParams] = useSearchParams();

    const urlError = searchParams.get('error');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const body = step === 'name' ? { email, name, establecimiento } : { email };
            const data = await api.post<{ ok: boolean; requiresName?: boolean }>('/auth/magic-link', body);
            if (data.requiresName) {
                setStep('name');
            } else {
                setStep('sent');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al enviar el link');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            className="min-h-screen bg-bg flex items-center justify-center p-6"
            style={{
                background: 'radial-gradient(ellipse at 50% 0%, rgba(27,154,170,0.12) 0%, transparent 60%), #1F1D29',
            }}
        >
            <div className="w-full max-w-sm bg-bg-surface border border-border rounded-2xl p-8 text-center">
                <div className="flex items-center justify-center gap-3 mb-8">
                    <span className="text-5xl">🏆</span>
                    <div className="text-left">
                        <h1 className="font-display text-4xl font-black tracking-wide leading-none text-danger-400">
                            PRODE 2026
                        </h1>
                        <p className="text-muted text-sm mt-1">Mundial de Fútbol · Grupo Veraz</p>
                    </div>
                </div>

                {urlError === 'expired' && (
                    <div className="bg-danger/10 border border-danger/30 text-red-300 text-sm rounded-lg p-3 mb-4">
                        El link expiró o ya fue usado. Pedí uno nuevo.
                    </div>
                )}

                {step === 'sent' ? (
                    <div className="space-y-3">
                        <div className="text-4xl">📬</div>
                        <p className="font-semibold">¡Revisá tu casilla!</p>
                        <p className="text-muted text-sm">
                            Enviamos un link a <strong>{email}</strong>.<br />
                            Expira en 15 minutos.
                        </p>
                        <button
                            onClick={() => {
                                setStep('email');
                                setName('');
                                setEstablecimiento('');
                            }}
                            className="text-accent text-sm mt-4"
                        >
                            Enviar de nuevo
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-3 text-left">
                        {step === 'name' && (
                            <div className="space-y-4">
                                <span className="flex flex-col items-center justify-center space-y-2">
                                    <p className="text-sm text-center font-semibold">
                                        Primera vez en el prode. ¿Cuál es tu nombre?
                                    </p>
                                    <input
                                        type="text"
                                        placeholder="Tu nombre completo"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        autoFocus
                                        className="w-full bg-bg-surface2 border border-border rounded-lg px-4 py-3 text-sm outline-none focus:border-accent transition-colors placeholder:text-muted"
                                    />
                                </span>
                                <span className="flex flex-col items-center justify-center space-y-2">
                                    <p className="text-sm text-center font-semibold">¿De qué establecimiento sos?</p>
                                    <div className="flex flex-wrap gap-2 justify-center">
                                        {ESTABLECIMIENTOS.map((est) => (
                                            <button
                                                key={est}
                                                type="button"
                                                onClick={() => setEstablecimiento(est)}
                                                className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                                                    establecimiento === est
                                                        ? 'bg-accent border-accent text-white'
                                                        : 'border-border text-muted hover:border-accent/40'
                                                }`}
                                            >
                                                {est}
                                            </button>
                                        ))}
                                    </div>
                                </span>
                            </div>
                        )}

                        <input
                            type="email"
                            placeholder="tu@grupoveraz.com.ar"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            readOnly={step === 'name'}
                            className={`w-full bg-bg-surface2 border border-border rounded-lg px-4 py-3 text-sm outline-none focus:border-accent transition-colors placeholder:text-muted ${step === 'name' ? 'opacity-60 cursor-default' : ''}`}
                        />

                        {error && <p className="text-red-400 text-xs">{error}</p>}

                        <button
                            type="submit"
                            disabled={loading || !email || (step === 'name' && (!name.trim() || !establecimiento))}
                            className="w-full bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-3 transition-colors text-sm"
                        >
                            {loading ? (
                                'Enviando...'
                            ) : step === 'name' ? (
                                <span className="flex items-center justify-center">
                                    <CircleCheckBig size={18} className="inline mr-1.5" /> CONFIRMAR Y ENTRAR
                                </span>
                            ) : (
                                <span className="flex items-center justify-center">
                                    <CircleCheckBig size={18} className="inline mr-1.5" /> INGRESAR AL PRODE
                                </span>
                            )}
                        </button>

                        {step === 'name' && (
                            <button
                                type="button"
                                onClick={() => {
                                    setStep('email');
                                    setName('');
                                    setEstablecimiento('');
                                    setError('');
                                }}
                                className="w-full text-accent text-sm"
                            >
                                Cambiar email
                            </button>
                        )}
                    </form>
                )}

                <div className="mt-8 py-6 border-y border-border text-left">
                    <p className="text-xs uppercase tracking-widest mb-3 font-semibold">Sistema de puntos</p>
                    <div className="space-y-1 text-xs text-muted">
                        <div className="flex justify-between">
                            <span>⭐ Resultado exacto</span>
                            <span className="text-accent font-bold">5 pts</span>
                        </div>
                        <div className="flex justify-between">
                            <span>✅ Ganador/empate correcto</span>
                            <span className="text-gold font-bold">2 pts</span>
                        </div>
                        <div className="flex justify-between">
                            <span>🎯 Goles exactos (local o visit.)</span>
                            <span className="text-orange font-bold">1 pt</span>
                        </div>
                    </div>
                </div>
                <img src={logoUrl} alt="Grupo Veraz" className="h-10 mx-auto mt-6 object-contain opacity-70" />
            </div>
        </div>
    );
}
