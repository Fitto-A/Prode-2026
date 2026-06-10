import { NavLink } from 'react-router-dom';

const TABS = [
    { to: '/predictions', label: '📋 Pronósticos', labelFull: '📋 Mis Pronósticos grupos' },
    { to: '/knockout', label: '⚔️ Eliminatorias', labelFull: '⚔️ Eliminatorias' },
    { to: '/leaderboard', label: '🏆 Tabla', labelFull: '🏆 Tabla General' },
    { to: '/scoring', label: 'ℹ️ Puntuación', labelFull: 'ℹ️ Puntuación' },
];

export function NavTabs() {
    return (
        <nav className="bg-bg-surface border-b border-border flex overflow-x-auto scrollbar-none">
            {TABS.map((tab) => (
                <NavLink
                    key={tab.to}
                    to={tab.to}
                    className={({ isActive }) =>
                        `px-3 sm:px-5 py-3 sm:py-4 text-xs font-medium whitespace-nowrap border-b-2 transition-all flex-1 sm:flex-none text-center sm:text-left ${
                            isActive ? 'text-accent border-accent' : 'text-muted border-transparent hover:text-white'
                        }`
                    }
                >
                    <span className="sm:hidden">{tab.label}</span>
                    <span className="hidden sm:inline">{tab.labelFull}</span>
                </NavLink>
            ))}
        </nav>
    );
}
