import type { Stats } from './types'

const STORAGE_KEY = 'mindbender:stats:v1'
export const EMPTY_STATS: Stats = { games: 0, questions: 0, correct: 0 }

export function loadStats(): Stats {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (typeof value !== 'object' || value === null) return EMPTY_STATS
    const candidate = value as Partial<Stats>
    const numbers = [candidate.games, candidate.questions, candidate.correct]
    if (!numbers.every((number) => Number.isSafeInteger(number) && Number(number) >= 0)) {
      return EMPTY_STATS
    }
    return {
      games: candidate.games!,
      questions: candidate.questions!,
      correct: candidate.correct!,
    }
  } catch {
    return EMPTY_STATS
  }
}

export function saveStats(stats: Stats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
  } catch {
    // Storage may be unavailable in private mode or when the quota is exhausted.
  }
}

export function clearStats(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage may be unavailable.
  }
}
