/**
 * Centralized environment-aware application logger.
 * Suppresses noisy debug/warn chatter in production while keeping structured error diagnostics.
 */

function isDevEnvironment(): boolean {
  try {
    if (typeof import.meta !== 'undefined' && (import.meta as { env?: { DEV?: boolean; MODE?: string } }).env) {
      const env = (import.meta as { env?: { DEV?: boolean; MODE?: string } }).env!;
      if (env.MODE === 'test') return false;
      return Boolean(env.DEV);
    }
  } catch {
    // Ignore when not running inside Vite
  }
  return typeof process !== 'undefined' && process.env?.NODE_ENV === 'development';
}

export const logger = {
  debug(scope: string, message: string, ...args: unknown[]): void {
    if (isDevEnvironment()) {
      console.log(`[${scope}] ${message}`, ...args);
    }
  },
  warn(scope: string, message: string, ...args: unknown[]): void {
    if (isDevEnvironment()) {
      console.warn(`[${scope}] ${message}`, ...args);
    }
  },
  error(scope: string, message: string, ...args: unknown[]): void {
    console.error(`[${scope}] ${message}`, ...args);
  },
};
