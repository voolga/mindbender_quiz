import { useCallback, useEffect, useState } from 'react'
import { fetchQuestions } from './api'
import { clearStats, EMPTY_STATS, loadStats, saveStats } from './storage'
import type { Question, QuizSettings, Stats } from './types'

const initialSettings: QuizSettings = { amount: 10, category: '', difficulty: '', type: '', seconds: 20 }
type Screen = 'home' | 'quiz' | 'result' | 'stats'

const categories = [
  ['9', 'General Knowledge'],
  ['10', 'Books'],
  ['11', 'Film'],
  ['12', 'Music'],
  ['13', 'Musicals & Theatres'],
  ['14', 'Television'],
  ['15', 'Video Games'],
  ['16', 'Board Games'],
  ['17', 'Science & Nature'],
  ['18', 'Computers'],
  ['19', 'Mathematics'],
  ['20', 'Mythology'],
  ['21', 'Sports'],
  ['22', 'Geography'],
  ['23', 'History'],
  ['24', 'Politics'],
  ['25', 'Art'],
  ['26', 'Celebrities'],
  ['27', 'Animals'],
  ['28', 'Vehicles'],
  ['29', 'Comics'],
  ['30', 'Gadgets'],
  ['31', 'Japanese Anime & Manga'],
  ['32', 'Cartoon & Animations'],
] as const

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [settings, setSettings] = useState(initialSettings)
  const [questions, setQuestions] = useState<Question[]>([])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [seconds, setSeconds] = useState(settings.seconds)
  const [selected, setSelected] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [stats, setStats] = useState<Stats>(loadStats)

  const current = questions[index]

  const finish = () => {
    const next = { games: stats.games + 1, questions: stats.questions + questions.length, correct: stats.correct + score }
    setStats(next); saveStats(next); setScreen('result')
  }

  const answer = useCallback((value: string | null) => {
    if (!current || selected !== null) return
    setSelected(value ?? '')
    const nextScore = score + (value === current.correctAnswer ? 1 : 0)
    setScore(nextScore)
    window.setTimeout(() => {
      if (index + 1 >= questions.length) {
        const next = { games: stats.games + 1, questions: stats.questions + questions.length, correct: stats.correct + nextScore }
        setStats(next); saveStats(next); setScreen('result')
      } else { setIndex((value) => value + 1); setSelected(null); setSeconds(settings.seconds) }
    }, 700)
  }, [current, index, questions, score, selected, settings.seconds, stats])

  useEffect(() => {
    if (screen !== 'quiz' || selected !== null || !current) return
    const timer = window.setInterval(() => setSeconds((value) => {
      if (value <= 1) { window.clearInterval(timer); window.setTimeout(() => answer(null), 0); return 0 }
      return value - 1
    }), 1000)
    return () => window.clearInterval(timer)
  }, [screen, selected, current, answer])

  const start = async () => {
    setLoading(true); setError('')
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 12_000)
    try {
      const data = await fetchQuestions(settings, controller.signal)
      setQuestions(data); setIndex(0); setScore(0); setSelected(null); setSeconds(settings.seconds); setScreen('quiz')
    } catch (reason) {
      setError(reason instanceof DOMException && reason.name === 'AbortError' ? 'The quiz service timed out. Please try again.' : reason instanceof Error ? reason.message : 'Could not load the quiz.')
    } finally { window.clearTimeout(timeout); setLoading(false) }
  }

  if (screen === 'quiz' && current) return <main className="shell"><section className="card quiz" aria-live="polite">
    <header><button className="link" onClick={finish}>End quiz</button><span>Question {index + 1} / {questions.length}</span><span className={seconds <= 5 ? 'danger' : ''}>{seconds}s</span></header>
    <progress value={index + 1} max={questions.length} aria-label="Quiz progress" />
    <p className="eyebrow">{current.category} · {current.difficulty}</p><h1>{current.question}</h1>
    <div className="answers">{current.answers.map((value) => <button key={value} disabled={selected !== null} className={selected === null ? '' : value === current.correctAnswer ? 'correct' : value === selected ? 'wrong' : ''} onClick={() => answer(value)}>{value}</button>)}</div>
  </section></main>

  if (screen === 'result') return <main className="shell"><section className="card center"><p className="eyebrow">Quiz complete</p><h1>{score} / {questions.length}</h1><p>{questions.length ? Math.round(score / questions.length * 100) : 0}% correct</p><div className="actions"><button onClick={start}>Play again</button><button className="secondary" onClick={() => setScreen('home')}>New settings</button></div></section></main>

  if (screen === 'stats') return <main className="shell"><section className="card"><button className="link" onClick={() => setScreen('home')}>← Back</button><p className="eyebrow">Your progress</p><h1>Statistics</h1><div className="stats"><div><strong>{stats.games}</strong><span>games</span></div><div><strong>{stats.questions}</strong><span>questions</span></div><div><strong>{stats.questions ? Math.round(stats.correct / stats.questions * 100) : 0}%</strong><span>accuracy</span></div></div><button className="secondary" onClick={() => { clearStats(); setStats(EMPTY_STATS) }}>Clear statistics</button></section></main>

  return <main className="shell"><section className="card"><p className="eyebrow">Test your knowledge</p><h1>Mindbender Quiz</h1><p className="intro">Pick your challenge. Questions are fetched securely from Open Trivia Database.</p>
    <form onSubmit={(event) => { event.preventDefault(); void start() }}>
      <label>Questions<input type="number" min="5" max="30" value={settings.amount} onChange={(event) => setSettings({ ...settings, amount: Number(event.target.value) })} /></label>
      <label>Category<select value={settings.category} onChange={(event) => setSettings({ ...settings, category: event.target.value })}><option value="">Any category</option>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>Difficulty<select value={settings.difficulty} onChange={(event) => setSettings({ ...settings, difficulty: event.target.value as QuizSettings['difficulty'] })}><option value="">Any</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
      <label>Question type<select value={settings.type} onChange={(event) => setSettings({ ...settings, type: event.target.value as QuizSettings['type'] })}><option value="">Any</option><option value="multiple">Multiple choice</option><option value="boolean">True / False</option></select></label>
      <label>Seconds per question<select value={settings.seconds} onChange={(event) => setSettings({ ...settings, seconds: Number(event.target.value) })}><option value="10">10</option><option value="20">20</option><option value="30">30</option><option value="60">60</option></select></label>
      {error && <p className="error" role="alert">{error}</p>}<button type="submit" disabled={loading}>{loading ? 'Loading…' : 'Start quiz'}</button>
    </form><button className="link stats-link" onClick={() => setScreen('stats')}>View statistics</button>
  </section></main>
}
