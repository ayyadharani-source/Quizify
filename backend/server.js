const dns = require('dns')
dns.setServers(['1.1.1.1', '1.0.0.1'])
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('./models/user')

const app = express()
app.use(cors())
app.use(express.json())

// MongoDB Connect
require('dotenv').config()
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err))

// Quiz Model
const quizSchema = new mongoose.Schema({
  title: String,
  subject: String,
  category: String,
  difficulty: String,
  questions: [{ question: String, options: [String], answer: String }]
})
const Quiz = mongoose.model('Quiz', quizSchema)

// Seed - First time matrame Quiz lu add avuthayi
async function seed() {
  const count = await Quiz.countDocuments()
  if (count === 0) {
    await Quiz.insertMany([
      {
        title: 'HTML Basics', subject: 'Web Dev', category: 'HTML', difficulty: 'Easy',
        questions: [
          { question: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'Home Tool Markup Language', 'Hyperlinks Text Mode Language', 'Hyper Text Making Language'], answer: 'Hyper Text Markup Language' },
          { question: 'Which tag is used for largest heading?', options: ['<h6>', '<h1>', '<head>', '<heading>'], answer: '<h1>' }
        ]
      },
      {
        title: 'CSS Basics', subject: 'Web Dev', category: 'CSS', difficulty: 'Easy',
        questions: [
          { question: 'What does CSS stand for?', options: ['Cascading Style Sheets', 'Computer Style Sheets', 'Creative Style System', 'Colorful Style Sheets'], answer: 'Cascading Style Sheets' },
          { question: 'Which property changes text color?', options: ['font-color', 'text-color', 'color', 'bgcolor'], answer: 'color' }
        ]
      }
    ])
    console.log('Quizzes Seeded')
  }
}
seed()

// ========== AUTH - REGISTER / LOGIN ==========
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body
    const exists = await User.findOne({ email })
    if (exists) return res.status(400).json({ message: 'User already exists' })
    const hashed = await bcrypt.hash(password, 10)
    const user = new User({ name, email, password: hashed, role: role || 'user' })
    await user.save()
    res.json({ message: 'Registered Successfully', user: { name: user.name, email: user.email, role: user.role } })
  } catch (e) { res.status(500).json({ message: e.message }) }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user) return res.status(400).json({ message: 'User not found' })
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(400).json({ message: 'Wrong Password' })
    const token = jwt.sign({ id: user._id, role: user.role }, 'quizify-secret', { expiresIn: '1d' })
    res.json({ message: 'Login Success', token, user: { name: user.name, email: user.email, role: user.role } })
  } catch (e) { res.status(500).json({ message: e.message }) }
})

// ========== QUIZ APIS ==========
app.get('/api/quizzes', async (req, res) => {
  const quizzes = await Quiz.find()
  res.json(quizzes)
})

app.post('/api/quizzes', async (req, res) => {
  const quiz = new Quiz(req.body)
  await quiz.save()
  res.json(quiz)
})

app.get('/api/quizzes/:id', async (req, res) => {
  const quiz = await Quiz.findById(req.params.id)
  res.json(quiz)
})

app.post('/api/quizzes/:id/submit', async (req, res) => {
  const quiz = await Quiz.findById(req.params.id)
  let score = 0
  req.body.answers.forEach((ans, i) => {
    if (ans === quiz.questions[i].answer) score++
  })
  res.json({ score, total: quiz.questions.length })
})


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));