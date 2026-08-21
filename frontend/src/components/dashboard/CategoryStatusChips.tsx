import clsx from 'clsx';
import { statusLevelMeta } from '../../types/common';
import type { CategoryId, CategoryStatus } from '../../types/domain';

interface CategoryStatusChipsProps {
  categories: CategoryStatus[];
}

const shortLabel: Record<CategoryId, string> = {
  blacklist: 'Blacklist',
  dmarc: 'DMARC',
  spf: 'SPF',
  dkim: 'DKIM',
  'smtp-diagnostics': 'SMTP',
  'email-health-check': 'Health Check',
  'mta-sts': 'MTA-STS',
};

// Literal per-color class strings (not template-built) so Tailwind's static
// scanner can find them — see tailwind-gotchas note on dynamic color classes.
const chipClasses: Record<'emerald' | 'amber' | 'red' | 'gray', string> = {
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  red: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300',
  gray: 'bg-gray-100 text-gray-600 dark:bg-dark-tremor-background-subtle dark:text-dark-tremor-content',
};

const dotClasses: Record<'emerald' | 'amber' | 'red' | 'gray', string> = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
  gray: 'bg-gray-400',
};

/** Compact per-category status chips — used to fill space where a full table would be too heavy. */
export function CategoryStatusChips({ categories }: CategoryStatusChipsProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {categories.map((category) => {
        const meta = statusLevelMeta[category.status];
        return (
          <span
            key={category.id}
            title={`${category.label}: ${meta.label}`}
            className={clsx(
              'inline-flex items-center gap-1.5 rounded-tremor-small px-2 py-1 text-xs font-medium',
              chipClasses[meta.color],
            )}
          >
            <span className={clsx('h-1.5 w-1.5 shrink-0 rounded-full', dotClasses[meta.color])} />
            {shortLabel[category.id]}
          </span>
        );
      })}
    </div>
  );
}
