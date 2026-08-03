import { decode } from 'html-entities'
import type { Question, QuizSettings } from './types'

interface ApiQuestion {
  category: string
  difficulty: Question['difficulty']
  question: string
  correct_answer: string
  incorrect_answers: string[]
}

interface ApiResponse {
  response_code: number
  results: ApiQuestion[]
}

function shuffle<T>(values: T[]): T[] {
  const result = [...values]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = crypto.getRandomValues(new Uint32Array(1))[0]! % (index + 1)
    ;[result[index], result[randomIndex]] = [result[randomIndex]!, result[index]!]
  }
  return result
}

export async function fetchQuestions(settings: QuizSettings, signal: AbortSignal): Promise<Question[]> {
  const params = new URLSearchParams({ amount: String(settings.amount) })
  if (settings.category) params.set('category', settings.category)
  if (settings.difficulty) params.set('difficulty', settings.difficulty)
  if (settings.type) params.set('type', settings.type)

  const response = await fetch(`https://opentdb.com/api.php?${params}`, {
    signal,
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) throw new Error(`Quiz service returned ${response.status}`)

  const payload = (await response.json()) as ApiResponse
  if (payload.response_code !== 0 || payload.results.length === 0) {
    throw new Error('No questions match these settings')
  }

  return payload.results.map((item) => {
    const correctAnswer = decode(item.correct_answer)
    return {
      category: decode(item.category),
      difficulty: item.difficulty,
      question: decode(item.question),
      correctAnswer,
      answers: shuffle([...item.incorrect_answers.map((answer) => decode(answer)), correctAnswer]),
    }
  })
}
