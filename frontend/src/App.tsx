import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { AllDomainsPage } from './pages/AllDomainsPage';
import { AddDomainPage } from './pages/AddDomainPage';
import { DashboardPage } from './pages/DashboardPage';
import { HealthCheckPage } from './pages/HealthCheckPage';
import { DmarcAggregatePage } from './pages/DmarcAggregatePage';
import { DmarcForensicPage } from './pages/DmarcForensicPage';
import { ReportsPage } from './pages/ReportsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppShell />}>
            <Route index element={<AllDomainsPage />} />
            <Route path="domains/new" element={<AddDomainPage />} />
          </Route>
          <Route path="/domains/:domainId" element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="health-check" element={<HealthCheckPage />} />
            <Route path="dmarc/aggregate" element={<DmarcAggregatePage />} />
            <Route path="dmarc/forensic" element={<DmarcForensicPage />} />
            <Route path="reports" element={<ReportsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
