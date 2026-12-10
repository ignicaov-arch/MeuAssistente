import { Route } from 'react-router-dom';
import { AgendaPage } from '../features/agenda/AgendaPage';
import { FluxoCaixaPage } from '../features/fluxo/FluxoCaixaPage';
import { PacientesPage } from '../features/pacientes/PacientesPage';
import { PrecificacaoPage } from '../features/precificacao/PrecificacaoPage';

export const gestaoRoutes = [
  <Route key="/agenda" path="/agenda" element={<AgendaPage />} />,
  <Route key="/pacientes" path="/pacientes" element={<PacientesPage />} />,
  <Route key="/precificacao" path="/precificacao" element={<PrecificacaoPage />} />,
  <Route key="/fluxo-de-caixa" path="/fluxo-de-caixa" element={<FluxoCaixaPage />} />,
];
