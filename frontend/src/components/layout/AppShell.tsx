import { NavLink, Outlet, useParams } from 'react-router-dom';
import clsx from 'clsx';
import { DomainSwitcher } from './DomainSwitcher';

const navItems = [
  { to: '', label: 'Dashboard', end: true },
  { to: 'health-check', label: 'Email Health Check' },
  { to: 'dmarc/aggregate', label: 'DMARC Aggregate' },
  { to: 'dmarc/forensic', label: 'DMARC Forensic' },
];

export function AppShell() {
  const { domainId } = useParams();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-lg font-semibold text-gray-900">Email Health Module</p>
            <p className="text-xs text-gray-500">Domain deliverability &amp; authentication monitoring</p>
          </div>
          <DomainSwitcher />
        </div>
        {domainId && (
          <nav className="mx-auto flex max-w-6xl gap-1 px-6">
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.to ? `/domains/${domainId}/${item.to}` : `/domains/${domainId}`}
                end={item.end}
                className={({ isActive }) =>
                  clsx(
                    'rounded-t-md px-4 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'border-b-2 border-blue-600 text-blue-600'
                      : 'border-b-2 border-transparent text-gray-500 hover:text-gray-800',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
