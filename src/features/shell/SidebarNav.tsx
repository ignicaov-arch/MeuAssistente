import { Link, useLocation } from 'react-router-dom';
import { LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { isPillarActive, NAV_PILLARS } from './nav-config';

export function SidebarNav() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  return (
    <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-[var(--hairline)] bg-[var(--surface)] min-h-screen sticky top-0">
      <div className="px-5 py-5 border-b border-[var(--hairline)] flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-[var(--blush)] text-white flex items-center justify-center">
          <Sparkles width={18} height={18} className="shrink-0" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-xl font-semibold leading-none text-[var(--ink)]">
            MeuAssistente
          </p>
          <p className="text-[11px] text-[var(--muted)] mt-0.5 truncate">
            {user?.name || 'Clínica'}
          </p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {NAV_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          const active = isPillarActive(pillar, pathname);
          return (
            <div key={pillar.id}>
              <Link
                to={pillar.to}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--blush-soft)] text-[var(--blush)]'
                    : 'text-[var(--ink)] hover:bg-[var(--bg)]'
                }`}
              >
                <Icon width={18} height={18} className="shrink-0" />
                <span>{pillar.label}</span>
              </Link>

              {pillar.subLinks && active && (
                <div className="mt-1 ml-6 pl-3 border-l border-[var(--hairline)] space-y-1">
                  {pillar.subLinks.map((sub) => {
                    const subActive =
                      pathname === sub.to ||
                      pathname.startsWith(`${sub.to}/`);
                    return (
                      <Link
                        key={sub.to}
                        to={sub.to}
                        className={`block px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          subActive
                            ? 'text-[var(--blush)] bg-[var(--bg)]'
                            : 'text-[var(--muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[var(--hairline)]">
        <button
          type="button"
          onClick={() => void logout()}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--bg)] transition-colors cursor-pointer"
        >
          <LogOut width={17} height={17} className="shrink-0" />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
}
