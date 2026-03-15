import { useState, useEffect } from 'react'

const PLAYER_COUNT = 5

const GENRES = [
  { id: 'fairy-tale', label: 'Fairy tale', emoji: '🧚', description: 'Classic tales and fantasy' },
  { id: 'love-story', label: 'Love story', emoji: '💕', description: 'Romance and heartfelt stories' },
  { id: 'adventure', label: 'Adventure', emoji: '🗺️', description: 'Action and exploration' },
  { id: 'mystery', label: 'Mystery', emoji: '🔍', description: 'Suspense and detective stories' },
  { id: 'sci-fi', label: 'Sci-fi', emoji: '🚀', description: 'Future and science fiction' },
  { id: 'comedy', label: 'Comedy', emoji: '😄', description: 'Fun and lighthearted' },
]

function simulateVotes(userGenreId, otherCount = 4) {
  const counts = GENRES.reduce((acc, g) => ({ ...acc, [g.id]: 0 }), {})
  counts[userGenreId] += 1
  for (let i = 0; i < otherCount; i++) {
    const g = GENRES[Math.floor(Math.random() * GENRES.length)]
    counts[g.id] += 1
  }
  let maxVotes = 0
  let winnerId = userGenreId
  GENRES.forEach((g) => {
    if (counts[g.id] > maxVotes) {
      maxVotes = counts[g.id]
      winnerId = g.id
    }
  })
  return { counts, winnerId, winner: GENRES.find((x) => x.id === winnerId) }
}

export default function PlayOnline({ onNavigate, onOpenLogin, onStartRace }) {
  const [view, setView] = useState('home') // 'home' | 'searching' | 'lobby' | 'genre' | 'countdown'
  const [selectedGenre, setSelectedGenre] = useState(null)
  const [voteResult, setVoteResult] = useState(null) // { counts, winnerId, winner }
  const [countdownNum, setCountdownNum] = useState(5)
  const [genreVoteCountdown, setGenreVoteCountdown] = useState(10) // seconds to choose a genre

  const handleFindRace = () => {
    setView('searching')
  }

  // Searching → Lobby
  useEffect(() => {
    if (view !== 'searching') return
    const t = setTimeout(() => setView('lobby'), 2800)
    return () => clearTimeout(t)
  }, [view])

  // Lobby → Genre (after 2s)
  useEffect(() => {
    if (view !== 'lobby') return
    const t = setTimeout(() => {
      setView('genre')
      setSelectedGenre(null)
      setVoteResult(null)
      setGenreVoteCountdown(10)
    }, 2200)
    return () => clearTimeout(t)
  }, [view])

  // Genre vote countdown: when 0 and no vote yet, auto-pick random genre
  useEffect(() => {
    if (view !== 'genre' || voteResult) return
    if (genreVoteCountdown <= 0) {
      const randomGenre = GENRES[Math.floor(Math.random() * GENRES.length)]
      setSelectedGenre(randomGenre)
      setVoteResult(simulateVotes(randomGenre.id))
      return
    }
    const t = setInterval(() => setGenreVoteCountdown((n) => n - 1), 1000)
    return () => clearInterval(t)
  }, [view, genreVoteCountdown, voteResult])

  // When user selects genre: compute votes and show winner, then go to countdown
  const handleGenreSelect = (genre) => {
    if (voteResult) return
    setSelectedGenre(genre)
    const result = simulateVotes(genre.id)
    setVoteResult(result)
  }

  // After revealing winner, go to countdown
  useEffect(() => {
    if (view !== 'genre' || !voteResult) return
    const t = setTimeout(() => setView('countdown'), 2200)
    return () => clearTimeout(t)
  }, [view, voteResult])

  // Countdown 5,4,3,2,1 then start
  useEffect(() => {
    if (view !== 'countdown') return
    if (countdownNum === 0) {
      const winner = voteResult?.winner
      if (winner) onStartRace(winner.id)
      return
    }
    const t = setInterval(() => setCountdownNum((n) => n - 1), 1000)
    return () => clearInterval(t)
  }, [view, countdownNum, voteResult, onStartRace])

  const handleBack = () => {
    setView('home')
    setSelectedGenre(null)
    setVoteResult(null)
    setCountdownNum(5)
    setGenreVoteCountdown(10)
  }

  // --- Searching
  if (view === 'searching') {
    return (
      <section className="play-online-page play-online--searching">
        <div className="searching-overlay">
          <div className="searching-content">
            <h2 className="searching-title">Searching for players...</h2>
            <p className="searching-subtitle">Finding 5 or more players at your level</p>
            <div className="searching-bar">
              <div className="searching-bar-fill" />
            </div>
          </div>
        </div>
      </section>
    )
  }

  // --- Lobby (5 players)
  if (view === 'lobby') {
    return (
      <section className="play-online-page play-online--lobby">
        <div className="lobby-overlay">
          <div className="lobby-content">
            <h2 className="lobby-title">5 players found</h2>
            <p className="lobby-subtitle">Get ready to vote for a genre</p>
            <div className="lobby-players">
              {Array.from({ length: PLAYER_COUNT }, (_, i) => (
                <div key={i} className={`lobby-avatar ${i === 0 ? 'lobby-avatar--you' : ''}`}>
                  {i === 0 ? 'You' : `P${i + 1}`}
                </div>
              ))}
            </div>
            <div className="lobby-pulse" />
          </div>
        </div>
      </section>
    )
  }

  // --- Countdown 5,4,3,2,1
  if (view === 'countdown') {
    return (
      <section className="play-online-page play-online--countdown">
        <div className="countdown-overlay">
          <div className="countdown-num">{countdownNum === 0 ? 'Go!' : countdownNum}</div>
          {voteResult?.winner && (
            <p className="countdown-genre">Genre: {voteResult.winner.label}</p>
          )}
        </div>
      </section>
    )
  }

  // --- Genre (with voting)
  if (view === 'genre') {
    const counts = voteResult?.counts ?? {}

    return (
      <section className="play-online-page play-online--genre">
        <div className="play-online-container">
          <button type="button" className="genre-back-btn" onClick={handleBack}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back
          </button>
          <h2 className="genre-title">Vote for a genre</h2>
          {!voteResult && (
            <div className="genre-vote-timer">
              <span className="genre-vote-timer-label">Choose in</span>
              <span className="genre-vote-timer-num">{genreVoteCountdown}</span>
              <span className="genre-vote-timer-unit">sec</span>
            </div>
          )}
          <p className="genre-subtitle">
            Everyone types the same passage. The most voted genre wins. Race starts after countdown.
          </p>
          {voteResult ? (
            <>
              <div className="genre-winner-banner">
                <span className="genre-winner-emoji">{voteResult.winner.emoji}</span>
                <span className="genre-winner-label">{voteResult.winner.label} wins!</span>
              </div>
              <div className="genre-grid">
                {GENRES.map((g) => (
                  <div
                    key={g.id}
                    className={`genre-card genre-card--votes ${voteResult.winnerId === g.id ? 'genre-card--winner' : ''}`}
                  >
                    <span className="genre-emoji">{g.emoji}</span>
                    <span className="genre-label">{g.label}</span>
                    <span className="genre-votes">{counts[g.id] ?? 0} votes</span>
                  </div>
                ))}
              </div>
              <p className="genre-countdown-hint">Starting in 5...</p>
            </>
          ) : (
            <>
              <div className="genre-grid">
                {GENRES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`genre-card ${selectedGenre?.id === g.id ? 'genre-card--selected' : ''}`}
                    onClick={() => handleGenreSelect(g)}
                  >
                    <span className="genre-emoji">{g.emoji}</span>
                    <span className="genre-label">{g.label}</span>
                    <span className="genre-desc">{g.description}</span>
                  </button>
                ))}
              </div>
              <p className="genre-vote-hint">Tap a genre to vote. Most votes win.</p>
            </>
          )}
        </div>
      </section>
    )
  }

  // --- Home
  return (
    <section className="play-online-page">
      <div className="play-online-container">
        <div className="play-online-hero">
          <div className="play-online-badge">Live competition</div>
          <h1 className="play-online-title">
            <span className="gradient-text">Play Online</span>
            <br />
            Race other players
          </h1>
          <p className="play-online-description">
            Type the same words as other players. Whoever finishes fastest with the best accuracy gets on the leaderboard. Compete in real time and climb the ranks.
          </p>
          <div className="play-online-actions">
            <button className="btn-primary btn-play" onClick={handleFindRace}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 5v14l11-7L8 5z" fill="currentColor" />
              </svg>
              Find a race
            </button>
            <button className="btn-secondary" onClick={() => onNavigate('leaderboard')}>
              View Leaderboard
            </button>
          </div>
        </div>

        <div className="play-online-how">
          <h2 className="play-online-section-title">How it works</h2>
          <div className="play-online-steps">
            <div className="play-online-step">
              <span className="play-online-step-num">1</span>
              <h3>Join a race</h3>
              <p>Find a race with 5 or more players, then vote for a genre.</p>
            </div>
            <div className="play-online-step">
              <span className="play-online-step-num">2</span>
              <h3>Most voted genre wins</h3>
              <p>Everyone types the same passage. A countdown starts, then race!</p>
            </div>
            <div className="play-online-step">
              <span className="play-online-step-num">3</span>
              <h3>Climb the leaderboard</h3>
              <p>Finish faster and more accurately to rank higher.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
