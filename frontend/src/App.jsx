import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [quizzes, setQuizzes] = useState([])
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  const [current, setCurrent] = useState(0)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState([])
  const [selected, setSelected] = useState(null)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    fetch('https://quizify-backend-z1k7.onrender.com/api/quizzes')
      .then(res => res.json())
      .then(data => setQuizzes(data))
  }, [])

  function startQuiz(q) {
    setSelectedQuiz(q); setCurrent(0); setScore(0)
    setAnswers([]); setFinished(false); setSelected(null)
  }

  function handleClick(opt) {
    if (selected) return
    setSelected(opt)
    const newAnswers = [...answers, opt]
    setAnswers(newAnswers)
    if (opt === selectedQuiz.questions[current].answer) setScore(score + 1)
  }

  function nextQuestion() {
    if (current + 1 < selectedQuiz.questions.length) {
      setCurrent(current + 1); setSelected(null)
    } else {
      setFinished(true)
    }
  }

  if (!selectedQuiz) return (
    <div className="container">
      <h1>🎯 Quizify</h1>
      <p>Select a Quiz to Start</p>
      {quizzes.length === 0 && <p>Loading from Backend...</p>}
      {quizzes.map(q => (
        <div key={q._id} className="quiz-box" style={{textAlign:'left'}}>
          <h3>{q.title}</h3>
          <p>{q.subject} | {q.category} | {q.difficulty} | {q.questions.length} Questions</p>
          <button className="next-btn" onClick={() => startQuiz(q)}>Start Quiz ➡️</button>
        </div>
      ))}
    </div>
  )

  if (finished) return (
    <div className="container"><h1>🎯 Quizify</h1>
      <div className="quiz-box"><h2>Finished! 🎉</h2><h3>Score: {score} / {selectedQuiz.questions.length}</h3>
      <p>{Math.round(score / selectedQuiz.questions.length * 100)}%</p>
      <button className="next-btn" onClick={() => setSelectedQuiz(null)}>Back to Quizzes</button></div>
    </div>
  )

  const q = selectedQuiz.questions[current]
  return (
    <div className="container">
      <h1>🎯 Quizify</h1>
      <div className="quiz-box">
        <p>Q {current+1} / {selectedQuiz.questions.length} | Score: {score}</p>
        <h2>{q.question}</h2>
        <div className="options">
          {q.options.map(opt => (
            <button key={opt} onClick={() => handleClick(opt)} style={{background: selected ? (opt===q.answer ? "#4CAF50" : opt===selected ? "#f44336" : "") : "", color: selected && (opt===q.answer || opt===selected) ? "white" : ""}}>{opt}</button>
          ))}
        </div>
        <button className="next-btn" onClick={nextQuestion}>Next ➡️</button>
      </div>
    </div>
  )
}
export default App
