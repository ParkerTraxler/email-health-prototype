import type { ReactNode } from 'react';
import { Callout } from '@tremor/react';

interface QueryStateProps {
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  children: ReactNode;
  loadingLabel?: string;
}

/** Shared loading/error boundary so every page doesn't reimplement this. */
export function QueryState({ isLoading, isError, error, children, loadingLabel }: QueryStateProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white py-16 text-sm text-gray-400 dark:border-dark-tremor-border dark:bg-dark-tremor-background dark:text-dark-tremor-content-subtle">
        {loadingLabel ?? 'Loading…'}
      </div>
    );
  }
  if (isError) {
    return (
      <Callout title="Couldn't load this data" color="red">
        {error instanceof Error ? error.message : 'An unexpected error occurred.'}
      </Callout>
    );
  }
  return <>{children}</>;
}
