import pkg from 'pg'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '.env') })

const { Pool } = pkg

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error('Missing DATABASE_URL in .env. Create typerium-website/backend/.env with DATABASE_URL=postgresql://...')
  process.exit(1)
}

const pool = new Pool({
  connectionString,
  ssl: connectionString.includes('supabase') ? { rejectUnauthorized: false } : undefined,
})

export async function ensureSchema() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id           BIGSERIAL PRIMARY KEY,
        username     TEXT NOT NULL UNIQUE,
        email        TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at   TIMESTAMPTZ DEFAULT NOW()
      )
    `)
    await pool.query('CREATE INDEX IF NOT EXISTS idx_users_email ON users (email)')
    await pool.query('CREATE INDEX IF NOT EXISTS idx_users_username ON users (username)')
    console.log('Schema: users table ready')
  } catch (err) {
    console.error('Schema init error:', err.message)
    throw err
  }
}

export default pool

