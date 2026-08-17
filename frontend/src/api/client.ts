/**
 * Fake network layer — simulates async API latency so the TanStack Query wiring
 * exercises real loading/error states even though the data is static/local.
 * Swapping in a real backend later should only require changing this file's
 * internals (e.g. to `fetch(...)`), not the hooks or components that call it.
 */

const SIMULATED_LATENCY_MS = 350;

export function simulateNetwork<T>(value: T, latencyMs = SIMULATED_LATENCY_MS): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), latencyMs);
  });
}

export class ApiNotFoundError extends Error {
  constructor(resource: string) {
    super(`Not found: ${resource}`);
    this.name = 'ApiNotFoundError';
  }
}
