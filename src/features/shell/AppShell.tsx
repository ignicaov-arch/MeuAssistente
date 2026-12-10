import { Link, Outlet, useLocation } from 'react-router-dom';
import { LogOut, Sparkles, User } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { BottomNav } from './BottomNav';
import { SidebarNav } from './SidebarNav';
import { isPillarActive, NAV_PILLARS } from './nav-config';

export function AppShell() {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const activePillar = NAV_PILLARS.find((p) => isPillarActive(p, pathname));

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex">
      <SidebarNav />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[var(--hairline)] px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--blush)] text-white flex items-center justify-center">
              <Sparkles width={16} height={16} className="shrink-0" />
            </div>
            <span className="font-display text-xl font-semibold">
              MeuAssistente
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/perfil"
              aria-label="Perfil"
              className="w-9 h-9 rounded-full bg-[var(--bg)] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink)]"
            >
              <User width={16} height={16} className="shrink-0" />
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              aria-label="Sair"
              className="w-9 h-9 rounded-full bg-[var(--bg)] border border-[var(--hairline)] flex items-center justify-center text-[var(--muted)] cursor-pointer"
            >
              <LogOut width={16} height={16} className="shrink-0" />
            </button>
          </div>
        </header>

        {activePillar?.subLinks && (
          <div className="lg:hidden border-b border-[var(--hairline)] bg-white/70 px-4 py-2 overflow-x-auto">
            <div className="flex items-center gap-2 min-w-max">
              {activePillar.subLinks.map((sub) => {
                const subActive = sub.exact
                  ? pathname === sub.to
                  : pathname === sub.to || pathname.startsWith(`${sub.to}/`);
                return (
                  <Link
                    key={sub.to}
                    to={sub.to}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                      subActive
                        ? 'bg-[var(--blush)] text-white'
                        : 'bg-[var(--bg)] text-[var(--muted)] border border-[var(--hairline)]'
                    }`}
                  >
                    {sub.label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          <Outlet />
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
