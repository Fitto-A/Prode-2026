import { useCurrentUser } from '../hooks/useCurrentUser';
import { api } from '../lib/api';
import { useQueryClient } from '@tanstack/react-query';
import {
    AlertDialog,
    AlertDialogTrigger,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogAction,
    AlertDialogCancel,
} from './ui/AlertDialog';

function getInitials(name: string): string {
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
}

export function Header() {
    const { data: user } = useCurrentUser();
    const queryClient = useQueryClient();

    async function handleLogout() {
        await api.post('/auth/logout', {});
        queryClient.clear();
        window.location.href = '/login';
    }

    return (
        <header className="bg-bg-surface border-b border-border px-6 py-3 flex items-center justify-between sticky top-0 z-50">
            <div className="flex items-center gap-3">
                <img src="/LogoGrupoVeraz.ico" alt="Grupo Veraz" className="h-9 w-auto object-contain" />
                <div>
                    <div className="font-display font-bold text-xl leading-none">PRODE 2026</div>
                    <div className="text-[10px] text-muted uppercase tracking-widest">Mundial de Fútbol</div>
                </div>
            </div>

            {user && (
                <div className="flex items-center gap-3">
                    <div className="flex flex-col items-center select-none">
                        <span className="flex items-center gap-1 text-yellow-400 text-lg leading-none">★ ★ ★</span>
                        <img src="/Argentina.webp" alt="Argentina" className="h-3.5 w-auto mt-0.5 rounded-sm" />
                    </div>
                    <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <button className="flex items-center gap-2 bg-bg-surface2 border border-border rounded-full px-3 py-1 hover:border-accent/40 transition-colors">
                            <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center text-xs font-bold flex-shrink-0">
                                {getInitials(user.name)}
                            </div>
                            <div className="flex flex-col items-start">
                                <span className="text-xs text-white leading-tight">{user.name}</span>
                                {user.establecimiento && (
                                    <span className="text-[10px] text-muted leading-tight">{user.establecimiento}</span>
                                )}
                            </div>
                        </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>¿Cerrar sesión?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Vas a salir del prode. Podés volver a ingresar en cualquier momento con tu email.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={handleLogout}>Cerrar sesión</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
                </div>
            )}
        </header>
    );
}
