import './App.css'
import { useEffect, useState, useRef } from 'react'
import Home from './pages/Home'
import TestPage from './pages/Test'
import PlayOnline from './pages/PlayOnline'
import Game from './pages/Game'
import LeaderboardPage from './pages/Leaderboard'

function getInitials(user) {
  if (!user) return '?'
  const name = (user.username || '').trim()
  const email = (user.email || '').trim()
  if (name.includes(' ') || name.includes('.')) {
    const parts = name.split(/[\s.]+/).filter(Boolean)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase().slice(0, 2)
    }
  }
  if (name.length >= 2) return name.slice(0, 2).toUpperCase()
  if (email.length >= 2) return email.slice(0, 2).toUpperCase()
  return (name[0] || email[0] || '?').toUpperCase()
}

function LoginModal({ isOpen, onClose, initialMode = 'login', onAuthSuccess, onSuccessNotification, onErrorNotification }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [mode, setMode] = useState(initialMode)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // In dev, use Vite proxy (/api → backend) so same-origin requests work
  const API_BASE = import.meta.env.VITE_API_BASE ?? (import.meta.env.DEV ? '/api' : 'http://localhost:4000')
  const JWT_KEY = 'typerium_token'

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode)
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      setRememberMe(false)
      setLoading(false)
      setError('')
      setSuccess('')
      setShowPassword(false)
      setShowConfirmPassword(false)
    }
  }, [isOpen, initialMode])

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register'
      const username = email?.split('@')[0] || 'user'
      const body =
        mode === 'login'
          ? { email, password }
          : { email, password, username }

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      let data
      try {
        data = await res.json()
      } catch {
        throw new Error(res.ok ? 'Invalid response' : 'Server error. Is the backend running?')
      }
      if (!res.ok || !data?.ok) {
        throw new Error(data?.message || 'Unable to sign in/up')
      }

      if (data.token) {
        localStorage.setItem(JWT_KEY, data.token)
      }
      if (data.user) {
        localStorage.setItem('typerium_user', JSON.stringify(data.user))
        onAuthSuccess?.(data.user)
      }
      setSuccess(mode === 'login' ? 'Signed in successfully' : 'Account created successfully')
      onSuccessNotification?.(mode === 'login' ? 'login' : 'signup')

      // Close modal after short delay
      setTimeout(() => {
        onClose()
      }, 600)
    } catch (err) {
      const raw = err.message || 'Request failed'
      const isNetworkError = /failed to fetch|network error|load failed|connection refused/i.test(raw)
      const msg = isNetworkError
        ? 'Cannot connect to server. Start the backend: open a terminal, run "cd typerium-website/backend" then "npm run dev"'
        : raw
      setError(msg)
      onErrorNotification?.(msg)
    } finally {
      setLoading(false)
    }
  }

  const switchMode = () => {
    setMode(mode === 'login' ? 'signup' : 'login')
    setPassword('')
    setConfirmPassword('')
    setError('')
    setSuccess('')
  }

  return (
    <div className="login-modal-overlay" onClick={onClose}>
      <div className="login-modal" onClick={(e) => e.stopPropagation()}>
        <button className="login-modal-close" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="login-header">
          <div className="login-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 4L10.59 5.41L16.17 11H4V13H16.17L10.59 18.59L12 20L20 12L12 4Z" fill="currentColor" />
            </svg>
          </div>
          <h2 className="login-title">{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
          <p className="login-subtitle">
            {mode === 'login' ? 'Sign in to continue your typing journey' : 'Sign up to start your typing journey'}
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <div className="input-wrapper">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="input-icon"
              >
                <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper input-wrapper--password">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="input-icon"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="input-password-toggle"
                onClick={() => setShowPassword((v) => !v)}
                title={showPassword ? 'Hide password' : 'Show password'}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M1 1l22 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {mode === 'signup' && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="input-wrapper input-wrapper--password">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="input-icon"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2" fill="none" />
                  <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="input-password-toggle"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  title={showConfirmPassword ? 'Hide password' : 'Show password'}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M1 1l22 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          )}

          <div className="form-options">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="checkbox-input"
              />
              <span>Remember me</span>
            </label>
            <a href="#" className="forgot-password">
              Forgot password?
            </a>
          </div>

          {error && <div className="form-error">{error}</div>}
          {success && <div className="form-success">{success}</div>}

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div className="login-divider">
          <span>or continue with</span>
        </div>

        <div className="social-login">
          <button className="social-btn google-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Google
          </button>
          <button className="social-btn github-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.415 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z" fill="currentColor" />
            </svg>
            GitHub
          </button>
        </div>

        <div className="signup-link">
          {mode === 'login' ? (
            <>
              Don't have an account?{' '}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  switchMode()
                }}
              >
                Sign up
              </a>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  switchMode()
                }}
              >
                Sign in
              </a>
            </>
          )}
        </div>

        <div className="test-accounts">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor" />
          </svg>
          <div>
            <div className="test-accounts-title">Test accounts:</div>
            <div className="test-accounts-info">User: any email/password</div>
            <div className="test-accounts-info">Admin: admin@typemaster.com / admin</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function LogoutConfirmDialog({ isOpen, onClose, onConfirm }) {
  if (!isOpen) return null
  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog confirm-dialog" onClick={(e) => e.stopPropagation()}>
        <h3 className="dialog-title">Log out?</h3>
        <p className="dialog-message">Are you sure you want to logout?</p>
        <div className="dialog-actions">
          <button type="button" className="dialog-btn dialog-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="dialog-btn dialog-btn-confirm" onClick={() => { onConfirm(); onClose(); }}>
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}

function SuccessToast({ message, visible, onDismiss }) {
  useEffect(() => {
    if (!visible || !message) return
    const t = setTimeout(() => onDismiss(), 3000)
    return () => clearTimeout(t)
  }, [visible, message, onDismiss])
  if (!visible || !message) return null
  return (
    <div className="toast toast-success">
      <div className="toast-icon-wrap">
        <svg className="toast-checkmark" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <span className="toast-message">{message}</span>
    </div>
  )
}

function ErrorToast({ message, visible, onDismiss }) {
  useEffect(() => {
    if (!visible || !message) return
    const t = setTimeout(() => onDismiss(), 4000)
    return () => clearTimeout(t)
  }, [visible, message, onDismiss])
  if (!visible || !message) return null
  return (
    <div className="toast toast-error toast-center">
      <div className="toast-icon-wrap toast-icon-wrap--error">
        <svg className="toast-icon-error" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
          <path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <span className="toast-message">{message}</span>
    </div>
  )
}

function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const [isLoginOpen, setIsLoginOpen] = useState(false)
  const [loginMode, setLoginMode] = useState('login')
  const [currentUser, setCurrentUser] = useState(null)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const [toast, setToast] = useState({ message: '', visible: false })
  const [errorToast, setErrorToast] = useState({ message: '', visible: false })
  const [raceGenre, setRaceGenre] = useState(null)
  const userMenuRef = useRef(null)

  useEffect(() => {
    const saved = localStorage.getItem('typerium_user')
    if (saved) {
      try {
        setCurrentUser(JSON.parse(saved))
      } catch {
        // ignore parse error
      }
    }
  }, [])

  useEffect(() => {
    function handleClickOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    if (userMenuOpen) {
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [userMenuOpen])

  const handleLogout = () => {
    localStorage.removeItem('typerium_token')
    localStorage.removeItem('typerium_user')
    setCurrentUser(null)
    setUserMenuOpen(false)
    setToast({ message: 'You successfully logged out', visible: true })
  }

  const showSuccessNotification = (type) => {
    const message = type === 'login' ? 'You successfully logged in' : 'Account created successfully'
    setToast({ message, visible: true })
  }

  const showErrorNotification = (message) => {
    const text = message === 'Invalid credentials' ? 'Wrong password or email' : message
    setErrorToast({ message: text, visible: true })
  }

  const handleNavClick = (page, e) => {
    e.preventDefault()
    setCurrentPage(page)
    if (page !== 'test') setRaceGenre(null)
  }

  const handleStartRace = (genreId) => {
    setRaceGenre(genreId)
    setCurrentPage('game')
  }

  const handleExitGame = () => {
    setCurrentPage('play-online')
    setRaceGenre(null)
  }

  const handleOpenLogin = (mode = 'login') => {
    setLoginMode(mode)
    setIsLoginOpen(true)
  }

  return (
    <div className={`app ${currentPage === 'game' ? 'app--game' : ''}`}>
      {currentPage !== 'game' && (
      <header className="header">
        <div className="header-container">
          <div className="logo">
            <svg className="keyboard-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 5H4C2.9 5 2 5.9 2 7V17C2 18.1 2.9 19 4 19H20C21.1 19 22 18.1 22 17V7C22 5.9 21.1 5 20 5ZM20 17H4V7H20V17Z" fill="currentColor" />
              <path d="M6 9H8V11H6V9ZM10 9H12V11H10V9ZM14 9H16V11H14V9ZM18 9H20V11H18V9ZM6 13H8V15H6V13ZM10 13H12V15H10V13ZM14 13H16V15H14V13ZM18 13H20V15H18V13Z" fill="currentColor" />
            </svg>
            <span>Typerium</span>
          </div>
          <nav className="nav">
            <a href="#" className={`nav-link ${currentPage === 'home' ? 'active' : ''}`} onClick={(e) => handleNavClick('home', e)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z" fill="currentColor" />
              </svg>
              Home
            </a>
            <a href="#" className={`nav-link ${currentPage === 'test' ? 'active' : ''}`} onClick={(e) => handleNavClick('test', e)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 5H4C2.9 5 2 5.9 2 7V17C2 18.1 2.9 19 4 19H20C21.1 19 22 18.1 22 17V7C22 5.9 21.1 5 20 5ZM20 17H4V7H20V17Z" fill="currentColor" />
              </svg>
              Test
            </a>
            <a href="#" className={`nav-link ${currentPage === 'play-online' ? 'active' : ''}`} onClick={(e) => handleNavClick('play-online', e)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 5v14l11-7L8 5z" fill="currentColor" />
              </svg>
              Play Online
            </a>
            <a href="#" className={`nav-link ${currentPage === 'leaderboard' ? 'active' : ''}`} onClick={(e) => handleNavClick('leaderboard', e)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 5H5C3.9 5 3 5.9 3 7V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V7C21 5.9 20.1 5 19 5ZM19 19H5V7H19V19Z" fill="currentColor" />
                <path d="M7 10H9V12H7V10ZM11 10H13V12H11V10ZM15 10H17V12H15V10Z" fill="currentColor" />
              </svg>
              Leaderboard
            </a>
          </nav>
          <div className="header-user-wrap" ref={userMenuRef}>
            {currentUser ? (
              <>
                <button
                  type="button"
                  className="user-avatar-btn"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="true"
                >
                  <span className="user-avatar" title={currentUser.email}>
                    {getInitials(currentUser)}
                  </span>
                </button>
                {userMenuOpen && (
                  <div className="user-menu">
                    <div className="user-menu-email">{currentUser.email}</div>
                    <button type="button" className="user-menu-item" onClick={() => { setUserMenuOpen(false); setIsLoginOpen(false); }}>
                      Account
                    </button>
                    <button type="button" className="user-menu-item user-menu-item-danger" onClick={() => setLogoutConfirmOpen(true)}>
                      Logout
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button className="login-btn" onClick={() => setIsLoginOpen(true)}>
                Login
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 4L10.59 5.41L16.17 11H4V13H16.17L10.59 18.59L12 20L20 12L12 4Z" fill="currentColor" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>
      )}

      {currentPage === 'home' && <Home onNavigate={(page) => setCurrentPage(page)} onOpenLogin={handleOpenLogin} />}
      {currentPage === 'test' && <TestPage raceGenre={raceGenre} />}
      {currentPage === 'game' && <Game raceGenre={raceGenre} onExit={handleExitGame} />}
      {currentPage === 'play-online' && (
        <PlayOnline
          onNavigate={(page) => { setCurrentPage(page); if (page !== 'test') setRaceGenre(null); }}
          onOpenLogin={handleOpenLogin}
          onStartRace={handleStartRace}
        />
      )}
      {currentPage === 'leaderboard' && <LeaderboardPage />}

      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        initialMode={loginMode}
        onAuthSuccess={(user) => setCurrentUser(user)}
        onSuccessNotification={showSuccessNotification}
        onErrorNotification={showErrorNotification}
      />
      <LogoutConfirmDialog
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
      />
      <SuccessToast
        message={toast.message}
        visible={toast.visible}
        onDismiss={() => setToast((t) => ({ ...t, visible: false }))}
      />
      <ErrorToast
        message={errorToast.message}
        visible={errorToast.visible}
        onDismiss={() => setErrorToast((t) => ({ ...t, visible: false }))}
      />
    </div>
  )
}

export default App

