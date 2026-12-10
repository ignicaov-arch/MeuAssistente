import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './features/auth/AuthContext';
import { BoasVindasPage } from './features/auth/BoasVindasPage';
import { LoginPage } from './features/auth/LoginPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { PrivacidadePage, TermosPage } from './features/profile/LegalPages';
import { ProfilePage } from './features/profile/ProfilePage';
import { AppShell } from './features/shell/AppShell';
import { gestaoRoutes } from './routes/gestao.routes';
import { growthRoutes, PublicLeadFormPage } from './routes/growth.routes';
import { toxinaRoutes } from './routes/toxina.routes';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center text-sm text-[var(--muted)]">
        Carregando ambiente clínico...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/boas-vindas" replace />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/boas-vindas" element={<BoasVindasPage />} />
          <Route path="/acesso" element={<LoginPage />} />
          <Route path="/privacidade" element={<PrivacidadePage />} />
          <Route path="/termos" element={<TermosPage />} />
          <Route path="/f/:slug" element={<PublicLeadFormPage />} />

          <Route
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<DashboardPage />} />
            <Route path="/perfil" element={<ProfilePage />} />
            {toxinaRoutes}
            {gestaoRoutes}
            {growthRoutes}
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
