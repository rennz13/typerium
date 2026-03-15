import express from 'express'
import cors from 'cors'
import pool, { ensureSchema } from './db.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const app = express()
app.use(cors())
app.use(express.json())

const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-env'
const JWT_EXPIRES_IN = '7d'

// Register
app.post('/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body
    if (!username || !email || !password) {
      return res.status(400).json({ ok: false, message: 'username, email, password required' })
    }

    // Check existing
    const existing = await pool.query(
      'SELECT id FROM users WHERE username = $1 OR email = $2 LIMIT 1',
      [username, email]
    )
    if (existing.rows.length > 0) {
      return res.status(409).json({ ok: false, message: 'Username or email already taken' })
    }

    const hash = await bcrypt.hash(password, 10)
    const inserted = await pool.query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email',
      [username, email, hash]
    )
    const user = inserted.rows[0]
    const token = jwt.sign({ sub: user.id, username: user.username }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })

    res.status(201).json({ ok: true, user, token })
  } catch (err) {
    console.error('register error', err)
    if (err.code === '42P01') {
      return res.status(503).json({ ok: false, message: 'Database not set up. Restart the server to create tables.' })
    }
    if (err.code === '23505') {
      return res.status(409).json({ ok: false, message: 'Username or email already taken' })
    }
    res.status(500).json({ ok: false, message: err.message || 'Server error' })
  }
})

// Login
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ ok: false, message: 'email and password required' })
    }
    const found = await pool.query(
      'SELECT id, username, email, password_hash FROM users WHERE email = $1 LIMIT 1',
      [email]
    )
    if (found.rows.length === 0) {
      return res.status(401).json({ ok: false, message: 'Invalid credentials' })
    }
    const user = found.rows[0]
    const match = await bcrypt.compare(password, user.password_hash)
    if (!match) {
      return res.status(401).json({ ok: false, message: 'Invalid credentials' })
    }
    const token = jwt.sign({ sub: user.id, username: user.username }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
    delete user.password_hash
    res.json({ ok: true, user, token })
  } catch (err) {
    console.error('login error', err)
    res.status(500).json({ ok: false, message: 'Server error' })
  }
})

app.get('/health', async (_req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS now')
    res.json({ ok: true, database: 'connected', now: result.rows[0].now })
  } catch (err) {
    console.error('Health check DB error:', err.message)
    res.status(503).json({ ok: false, database: 'disconnected', error: err.message })
  }
})

const PORT = process.env.PORT || 4000
app.listen(PORT, async () => {
  console.log(`API running on port ${PORT}`)
  try {
    await pool.query('SELECT 1')
    console.log('Database: connected')
    await ensureSchema()
  } catch (err) {
    console.error('Database: NOT connected -', err.message)
  }
})

