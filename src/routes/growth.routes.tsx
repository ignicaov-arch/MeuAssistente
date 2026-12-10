import { Route } from 'react-router-dom';
import { BibliotecaPage } from '../features/biblioteca/BibliotecaPage';
import { CampanhaDetailPage } from '../features/campanhas/CampanhaDetailPage';
import { CampanhasPage } from '../features/campanhas/CampanhasPage';
import { EstrategiasPage } from '../features/estrategias/EstrategiasPage';
import { GrupoVipPage } from '../features/estrategias/GrupoVipPage';
import { LeadsPerformancePage } from '../features/leads/LeadsPerformancePage';
import { PublicLeadFormPage } from '../features/leads/PublicLeadFormPage';
import { LinksConfiaveisPage } from '../features/links/LinksConfiaveisPage';
import { SuportePage } from '../features/suporte/SuportePage';
import { AumentoTicketPage } from '../features/ticket/AumentoTicketPage';

export { PublicLeadFormPage };

export const growthRoutes = [
  <Route key="/campanhas" path="/campanhas" element={<CampanhasPage />} />,
  <Route key="/campanhas/:slug" path="/campanhas/:slug" element={<CampanhaDetailPage />} />,
  <Route key="/estrategias" path="/estrategias" element={<EstrategiasPage />} />,
  <Route key="/estrategias/grupo-vip" path="/estrategias/grupo-vip" element={<GrupoVipPage />} />,
  <Route key="/estrategias/:slug" path="/estrategias/:slug" element={<EstrategiasPage />} />,
  <Route key="/grupo-vip" path="/grupo-vip" element={<GrupoVipPage />} />,
  <Route key="/aumento-ticket" path="/aumento-ticket" element={<AumentoTicketPage />} />,
  <Route key="/biblioteca" path="/biblioteca" element={<BibliotecaPage />} />,
  <Route key="/links-confiaveis" path="/links-confiaveis" element={<LinksConfiaveisPage />} />,
  <Route key="/suporte" path="/suporte" element={<SuportePage />} />,
  <Route key="/leads" path="/leads" element={<LeadsPerformancePage />} />,
];
