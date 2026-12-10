import {
  Briefcase,
  Home,
  LayoutGrid,
  Megaphone,
  Syringe,
  type LucideIcon,
} from 'lucide-react';

export interface NavSubLink {
  label: string;
  to: string;
}

export interface NavPillar {
  id: string;
  label: string;
  to: string;
  icon: LucideIcon;
  matchPrefixes: string[];
  subLinks?: NavSubLink[];
}

export const NAV_PILLARS: NavPillar[] = [
  {
    id: 'inicio',
    label: 'Início',
    to: '/',
    icon: Home,
    matchPrefixes: ['/'],
  },
  {
    id: 'toxina',
    label: 'Toxina',
    to: '/toxina',
    icon: Syringe,
    matchPrefixes: ['/toxina'],
  },
  {
    id: 'gestao',
    label: 'Gestão',
    to: '/agenda',
    icon: Briefcase,
    matchPrefixes: ['/agenda', '/pacientes', '/precificacao', '/fluxo-de-caixa'],
    subLinks: [
      { label: 'Agenda', to: '/agenda' },
      { label: 'Pacientes', to: '/pacientes' },
      { label: 'Precificação', to: '/precificacao' },
      { label: 'Fluxo de Caixa', to: '/fluxo-de-caixa' },
    ],
  },
  {
    id: 'campanhas',
    label: 'Campanhas',
    to: '/campanhas',
    icon: Megaphone,
    matchPrefixes: [
      '/campanhas',
      '/estrategias',
      '/aumento-ticket',
      '/biblioteca',
    ],
    subLinks: [
      { label: 'Campanhas', to: '/campanhas' },
      { label: 'Estratégias', to: '/estrategias' },
      { label: 'Aumento de Ticket', to: '/aumento-ticket' },
      { label: 'Biblioteca & Estúdio', to: '/biblioteca' },
    ],
  },
  {
    id: 'mais',
    label: 'Mais',
    to: '/leads',
    icon: LayoutGrid,
    matchPrefixes: ['/leads', '/links-confiaveis', '/suporte', '/perfil'],
    subLinks: [
      { label: 'Leads & Formulários', to: '/leads' },
      { label: 'Links Confiáveis', to: '/links-confiaveis' },
      { label: 'Suporte', to: '/suporte' },
      { label: 'Perfil', to: '/perfil' },
    ],
  },
];

export function isPillarActive(pillar: NavPillar, pathname: string): boolean {
  if (pillar.to === '/') {
    return pathname === '/';
  }
  return pillar.matchPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
