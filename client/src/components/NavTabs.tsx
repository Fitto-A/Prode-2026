import { NavLink } from 'react-router-dom';

const TABS = [
    { to: '/predictions', label: '📋 Mis Pronósticos grupos' },
    { to: '/knockout', label: '⚔️ Eliminatorias' },
    { to: '/leaderboard', label: '🏆 Tabla General' },
    { to: '/scoring', label: 'ℹ️ Puntuación' },
];

export function NavTabs() {
    return (
        <nav className="bg-bg-surface border-b border-border flex overflow-x-auto">
            {TABS.map((tab) => (
                <NavLink
                    key={tab.to}
                    to={tab.to}
                    className={({ isActive }) =>
                        `px-5 py-4 text-xs font-medium whitespace-nowrap border-b-2 transition-all ${
                            isActive ? 'text-accent border-accent' : 'text-muted border-transparent hover:text-white'
                        }`
                    }
                >
                    {tab.label}
                </NavLink>
            ))}
        </nav>
    );
}
