// Scraper session type
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ScraperSession = any

// Global map to store active scraper sessions
// Using globalThis to persist across hot reloads in development
const globalForSessions = globalThis as unknown as {
  activeSessions: Map<string, ScraperSession> | undefined
}

export const activeSessions =
  globalForSessions.activeSessions ?? new Map<string, ScraperSession>()

if (process.env.NODE_ENV !== 'production') {
  globalForSessions.activeSessions = activeSessions
}

export function generateSessionId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}
