import { useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, OPEN_ACCESS_MODE, useAuth } from './features/auth/AuthContext';
import { LoginPage } from './features/auth/LoginPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { LandingPage } from './features/landing/LandingPage';
import { PrivacidadePage, TermosPage } from './features/profile/LegalPages';
import { ProfilePage } from './features/profile/ProfilePage';
import { AppShell } from './features/shell/AppShell';
import { gestaoRoutes } from './routes/gestao.routes';
import { growthRoutes, PublicLeadFormPage } from './routes/growth.routes';
import { toxinaRoutes } from './routes/toxina.routes';

const LEGACY_APP_REDIRECTS = [
  'toxina', 'agenda', 'pacientes', 'precificacao', 'fluxo-de-caixa',
  'campanhas', 'estrategias', 'grupo-vip', 'aumento-ticket',
  'biblioteca', 'links-confiaveis', 'suporte', 'leads', 'perfil',
] as const;

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, enterPreviewSession } = useAuth();
  const [tryingPreview, setTryingPreview] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    if (!loading && !user && OPEN_ACCESS_MODE && !tryingPreview && !previewFailed) {
      setTryingPreview(true);
      void enterPreviewSession()
        .then((u) => {
          if (!u) setPreviewFailed(true);
        })
        .finally(() => setTryingPreview(false));
    }
  }, [loading, user, tryingPreview, previewFailed, enterPreviewSession]);

  if (loading || tryingPreview || (!user && OPEN_ACCESS_MODE && !previewFailed)) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center text-sm text-[var(--muted)]">
        Preparando ambiente clínico...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/acesso" replace />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/boas-vindas" element={<Navigate to="/" replace />} />
          <Route path="/acesso" element={OPEN_ACCESS_MODE ? <Navigate to="/app" replace /> : <LoginPage />} />
          <Route path="/privacidade" element={<PrivacidadePage />} />
          <Route path="/termos" element={<TermosPage />} />
          <Route path="/f/:slug" element={<PublicLeadFormPage />} />

          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="perfil" element={<ProfilePage />} />
            {toxinaRoutes}
            {gestaoRoutes}
            {growthRoutes}
          </Route>

          {LEGACY_APP_REDIRECTS.map((seg) => (
            <Route key={seg} path={`/${seg}`} element={<Navigate to={`/app/${seg}`} replace />} />
          ))}

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
