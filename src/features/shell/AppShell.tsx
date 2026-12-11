import { Link, Outlet, useLocation } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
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
          <Link to="/app" className="flex items-center gap-2">
            <BrandLogo size={32} />
            <span className="font-display text-xl font-semibold tracking-tight text-[#4C1C1A]">
              Unik
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/app/perfil"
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
          <div className="lg:hidden border-b border-[var(--hairline)] bg-[var(--surface)]/95 px-3 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {activePillar.subLinks.map((sub) => {
                const subActive = sub.exact
                  ? pathname === sub.to
                  : pathname === sub.to || pathname.startsWith(`${sub.to}/`);
                return (
                  <Link
                    key={sub.to}
                    to={sub.to}
                    className={`min-h-[36px] inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                      subActive
                        ? 'bg-[#4C1C1A] text-[#FCFBF8]'
                        : 'bg-[#EFE6DB]/75 text-[#231413] border border-[#4C1C1A]/15 hover:bg-[#EFE6DB]'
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
