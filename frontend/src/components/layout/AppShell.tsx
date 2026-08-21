import { NavLink, Outlet, useParams } from 'react-router-dom';
import clsx from 'clsx';
import { DomainSwitcher } from './DomainSwitcher';
import { UserMenu } from './UserMenu';
import { ThemeToggle } from './ThemeToggle';
import {
  AllDomainsIcon,
  DashboardIcon,
  DmarcAggregateIcon,
  DmarcForensicIcon,
  HealthCheckIcon,
  ReportsIcon,
} from './NavIcons';

const domainNavItems = [
  { to: '', label: 'Dashboard', end: true, Icon: DashboardIcon },
  { to: 'health-check', label: 'Email Health Check', end: false, Icon: HealthCheckIcon },
  { to: 'dmarc/aggregate', label: 'DMARC Aggregate', end: false, Icon: DmarcAggregateIcon },
  { to: 'dmarc/forensic', label: 'DMARC Forensic', end: false, Icon: DmarcForensicIcon },
  { to: 'reports', label: 'Reports', end: false, Icon: ReportsIcon },
];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  clsx(
    'flex items-center gap-3 rounded-tremor-default px-3 py-2.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-tremor-brand-faint text-tremor-brand-emphasis dark:bg-dark-tremor-brand-muted dark:text-dark-tremor-brand-emphasis'
      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-dark-tremor-content dark:hover:bg-dark-tremor-background-subtle dark:hover:text-dark-tremor-content-strong',
  );

export function AppShell() {
  const { domainId } = useParams();

  return (
    <div className="flex min-h-screen bg-tremor-background-muted dark:bg-dark-tremor-background-muted">
      <aside className="flex w-64 shrink-0 flex-col border-r border-tremor-border bg-tremor-background px-4 py-5 dark:border-dark-tremor-border dark:bg-dark-tremor-background">
        <div className="flex items-start justify-between gap-2 px-2">
          <div>
            <p className="text-tremor-title font-semibold text-gray-900 dark:text-dark-tremor-content-strong">
              Email Health Module
            </p>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-dark-tremor-content">
              Domain deliverability &amp; authentication monitoring
            </p>
          </div>
          <ThemeToggle />
        </div>

        <div className="mt-5">
          <DomainSwitcher />
        </div>

        <nav className="mt-6 flex flex-1 flex-col gap-1">
          <NavLink to="/" end className={navLinkClass}>
            <AllDomainsIcon className="h-5 w-5 shrink-0" />
            All Domains
          </NavLink>

          {domainId && (
            <>
              <p className="mb-1 mt-4 px-3 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-dark-tremor-content-subtle">
                This domain
              </p>
              {domainNavItems.map(({ to, label, end, Icon }) => (
                <NavLink
                  key={label}
                  to={to ? `/domains/${domainId}/${to}` : `/domains/${domainId}`}
                  end={end}
                  className={navLinkClass}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <UserMenu />
      </aside>
      <main className="min-w-0 flex-1 px-6 py-8 lg:px-10 xl:px-14">
        <div className="mx-auto w-full max-w-[1600px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
