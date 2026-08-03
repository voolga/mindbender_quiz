import type { Stats } from './types'

const KEY = 'mindbender:stats:v1'
export const EMPTY_STATS: Stats = { games: 0, questions: 0, correct: 0 }

export function loadStats(): Stats {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (typeof value !== 'object' || value === null) return EMPTY_STATS
    const candidate = value as Partial<Stats>
    if (![candidate.games, candidate.questions, candidate.correct].every((number) => Number.isSafeInteger(number) && Number(number) >= 0)) return EMPTY_STATS
    return { games: candidate.games!, questions: candidate.questions!, correct: candidate.correct! }
  } catch { return EMPTY_STATS }
}

export function saveStats(stats: Stats): void {
  try { localStorage.setItem(KEY, JSON.stringify(stats)) } catch { /* Private mode or exhausted quota. */ }
}

export function clearStats(): void {
  try { localStorage.removeItem(KEY) } catch { /* Storage may be unavailable. */ }
}
