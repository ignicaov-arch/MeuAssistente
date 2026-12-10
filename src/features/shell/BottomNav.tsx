import { Link, useLocation } from 'react-router-dom';
import { isPillarActive, NAV_PILLARS } from './nav-config';

export function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Navegação principal"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[var(--hairline)] px-1 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16">
        {NAV_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          const active = isPillarActive(pillar, pathname);
          return (
            <Link
              key={pillar.id}
              to={pillar.to}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                active ? 'text-[var(--blush)]' : 'text-[var(--muted)]'
              }`}
            >
              <Icon width={20} height={20} className="shrink-0" />
              <span className="truncate max-w-[68px]">{pillar.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
