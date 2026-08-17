import { useState } from 'react';
import { LoginIcon, LogoutIcon } from './NavIcons';

/**
 * Visual stand-in for account/session state — auth is explicitly out of scope
 * for this draft (design doc Section 7.2), so this only toggles local UI state
 * and doesn't wire up any real session.
 */
export function UserMenu() {
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  if (!isLoggedIn) {
    return (
      <button
        type="button"
        onClick={() => setIsLoggedIn(true)}
        className="flex w-full items-center gap-2 rounded-tremor-default border border-tremor-border px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
      >
        <LoginIcon className="h-4 w-4" />
        Log in
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-tremor-default border border-tremor-border bg-tremor-background-muted px-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-tremor-full bg-tremor-brand text-xs font-semibold text-white">
        JT
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-800">Jordan Traxler</p>
        <p className="truncate text-xs text-gray-500">Technician</p>
      </div>
      <button
        type="button"
        onClick={() => setIsLoggedIn(false)}
        aria-label="Log out"
        title="Log out"
        className="shrink-0 rounded-tremor-small p-1.5 text-gray-400 hover:bg-gray-200 hover:text-gray-700"
      >
        <LogoutIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
