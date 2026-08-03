export type Difficulty = 'easy' | 'medium' | 'hard'
export type QuestionType = 'multiple' | 'boolean'

export interface QuizSettings {
  amount: number
  category: string
  difficulty: '' | Difficulty
  type: '' | QuestionType
  seconds: number
}

export interface Question {
  category: string
  difficulty: Difficulty
  question: string
  correctAnswer: string
  answers: string[]
}

export interface Stats {
  games: number
  questions: number
  correct: number
}
