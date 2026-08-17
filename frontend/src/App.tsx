import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { HealthCheckPage } from './pages/HealthCheckPage';
import { DmarcAggregatePage } from './pages/DmarcAggregatePage';
import { DmarcForensicPage } from './pages/DmarcForensicPage';
import { DOMAINS } from './data/domains';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
    },
  },
});

const defaultDomainId = DOMAINS[0].id;

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to={`/domains/${defaultDomainId}`} replace />} />
          <Route path="/domains/:domainId" element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="health-check" element={<HealthCheckPage />} />
            <Route path="dmarc/aggregate" element={<DmarcAggregatePage />} />
            <Route path="dmarc/forensic" element={<DmarcForensicPage />} />
          </Route>
          <Route path="*" element={<Navigate to={`/domains/${defaultDomainId}`} replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
