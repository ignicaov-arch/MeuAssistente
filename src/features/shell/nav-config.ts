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
  exact?: boolean;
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
    to: '/app',
    icon: Home,
    matchPrefixes: ['/app'],
  },
  {
    id: 'toxina',
    label: 'Toxina',
    to: '/app/toxina',
    icon: Syringe,
    matchPrefixes: ['/app/toxina'],
    subLinks: [
      { label: 'Central Toxina', to: '/app/toxina', exact: true },
      { label: 'Calculadora', to: '/app/toxina/calculadora' },
      { label: 'Diluição', to: '/app/toxina/diluicao' },
      { label: 'Mapa Facial c/ Foto', to: '/app/toxina/mapa' },
      { label: 'Frasco Aberto 24h', to: '/app/toxina/frasco-aberto' },
      { label: 'Anamnese 11 Etapas', to: '/app/toxina/anamnese' },
      { label: 'Geladeira 2°C-8°C', to: '/app/toxina/geladeira' },
      { label: 'Orientações Pós', to: '/app/toxina/orientacoes' },
      { label: 'Fórmulas & Receitas', to: '/app/toxina/formulas' },
      { label: 'Intercorrências', to: '/app/toxina/intercorrencias' },
      { label: 'Antes & Depois', to: '/app/toxina/antes-depois' },
      { label: 'Teoria & Estudo', to: '/app/toxina/teoria' },
      { label: 'Referências', to: '/app/toxina/referencias' },
      { label: 'Alertas ANVISA', to: '/app/toxina/alertas' },
      { label: 'Procedimentos', to: '/app/toxina/procedimentos' },
    ],
  },
  {
    id: 'gestao',
    label: 'Gestão',
    to: '/app/agenda',
    icon: Briefcase,
    matchPrefixes: ['/app/agenda', '/app/pacientes', '/app/precificacao', '/app/fluxo-de-caixa'],
    subLinks: [
      { label: 'Agenda', to: '/app/agenda' },
      { label: 'Pacientes', to: '/app/pacientes' },
      { label: 'Precificação', to: '/app/precificacao' },
      { label: 'Fluxo de Caixa', to: '/app/fluxo-de-caixa' },
    ],
  },
  {
    id: 'campanhas',
    label: 'Campanhas',
    to: '/app/campanhas',
    icon: Megaphone,
    matchPrefixes: [
      '/app/campanhas',
      '/app/estrategias',
      '/app/grupo-vip',
      '/app/aumento-ticket',
      '/app/biblioteca',
    ],
    subLinks: [
      { label: 'Campanhas', to: '/app/campanhas' },
      { label: 'Estratégias', to: '/app/estrategias' },
      { label: 'Grupo VIP 70/30', to: '/app/grupo-vip' },
      { label: 'Aumento de Ticket', to: '/app/aumento-ticket' },
      { label: 'Biblioteca & Estúdio', to: '/app/biblioteca' },
    ],
  },
  {
    id: 'mais',
    label: 'Mais',
    to: '/app/leads',
    icon: LayoutGrid,
    matchPrefixes: ['/app/leads', '/app/links-confiaveis', '/app/suporte', '/app/perfil'],
    subLinks: [
      { label: 'Leads & Formulários', to: '/app/leads' },
      { label: 'Links Confiáveis', to: '/app/links-confiaveis' },
      { label: 'Suporte', to: '/app/suporte' },
      { label: 'Perfil', to: '/app/perfil' },
    ],
  },
];

export function isPillarActive(pillar: NavPillar, pathname: string): boolean {
  if (pillar.to === '/app') {
    return pathname === '/app' || pathname === '/app/';
  }
  return pillar.matchPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
