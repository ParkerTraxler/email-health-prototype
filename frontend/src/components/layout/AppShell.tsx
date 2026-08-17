import { NavLink, Outlet, useParams } from 'react-router-dom';
import clsx from 'clsx';
import { DomainSwitcher } from './DomainSwitcher';
import { UserMenu } from './UserMenu';
import { DashboardIcon, DmarcAggregateIcon, DmarcForensicIcon, HealthCheckIcon } from './NavIcons';

const navItems = [
  { to: '', label: 'Dashboard', end: true, Icon: DashboardIcon },
  { to: 'health-check', label: 'Email Health Check', end: false, Icon: HealthCheckIcon },
  { to: 'dmarc/aggregate', label: 'DMARC Aggregate', end: false, Icon: DmarcAggregateIcon },
  { to: 'dmarc/forensic', label: 'DMARC Forensic', end: false, Icon: DmarcForensicIcon },
];

export function AppShell() {
  const { domainId } = useParams();

  return (
    <div className="flex min-h-screen bg-tremor-background-muted">
      <aside className="flex w-64 shrink-0 flex-col border-r border-tremor-border bg-tremor-background px-4 py-5">
        <div className="px-2">
          <p className="text-tremor-title font-semibold text-gray-900">Email Health Module</p>
          <p className="mt-0.5 text-xs text-gray-500">Domain deliverability &amp; authentication monitoring</p>
        </div>

        <div className="mt-5">
          <DomainSwitcher />
        </div>

        {domainId && (
          <nav className="mt-6 flex flex-1 flex-col gap-1">
            {navItems.map(({ to, label, end, Icon }) => (
              <NavLink
                key={label}
                to={to ? `/domains/${domainId}/${to}` : `/domains/${domainId}`}
                end={end}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 rounded-tremor-default px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-tremor-brand-faint text-tremor-brand-emphasis'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                  )
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                {label}
              </NavLink>
            ))}
          </nav>
        )}

        <div className={clsx('px-0', !domainId && 'mt-auto')}>
          <UserMenu />
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-6 py-8 lg:px-10">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
