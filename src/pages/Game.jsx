import { useState, useEffect, useRef, useMemo } from 'react'
import { getPassageForGenre, getGenreLabel } from '../data/genrePassages'

const GAME_TIME_SEC = 120

export default function Game({ raceGenre, onExit }) {
  const [passage, setPassage] = useState('')
  const [inputValue, setInputValue] = useState('')
  const [timeLeft, setTimeLeft] = useState(GAME_TIME_SEC)
  const [isStarted, setIsStarted] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const [wpm, setWpm] = useState(0)
  const [accuracy, setAccuracy] = useState(100)
  const [errors, setErrors] = useState(0)
  const [showCursor, setShowCursor] = useState(true)
  const inputRef = useRef(null)
  const timerRef = useRef(null)

  const genreLabel = getGenreLabel(raceGenre)

  // Split passage into paragraphs and compute start offset of each in full passage
  const { paragraphs, startOffsets } = useMemo(() => {
    const paras = passage.split(/\n\n+/).map((p) => p.trim()).filter(Boolean)
    const offsets = []
    let pos = 0
    paras.forEach((p, i) => {
      offsets[i] = pos
      pos += p.length + 2 // +2 for \n\n after this paragraph
    })
    return { paragraphs: paras, startOffsets: offsets }
  }, [passage])

  // Which paragraph the user is currently in (0-based). Stay on paragraph until it + \n\n is typed.
  const currentParagraphIndex = useMemo(() => {
    if (paragraphs.length === 0) return 0
    for (let i = 0; i < paragraphs.length; i++) {
      const endOfSegment = startOffsets[i] + paragraphs[i].length + (i < paragraphs.length - 1 ? 2 : 0)
      if (inputValue.length < endOfSegment) return i
    }
    return paragraphs.length - 1
  }, [paragraphs, startOffsets, inputValue.length])

  const currentParagraph = paragraphs[currentParagraphIndex] || ''
  const segmentStart = startOffsets[currentParagraphIndex] ?? 0
  const inputInSegment = inputValue.slice(segmentStart, segmentStart + currentParagraph.length)

  // Load passage when genre is set
  useEffect(() => {
    if (raceGenre) {
      const text = getPassageForGenre(raceGenre)
      setPassage(text || 'No passage available for this genre.')
    }
  }, [raceGenre])

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Timer: count down when started, stop at 0 or when finished
  useEffect(() => {
    if (!isStarted || isFinished || timeLeft <= 0) return
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setIsFinished(true)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isStarted, isFinished])

  // Cursor blink
  useEffect(() => {
    const id = setInterval(() => setShowCursor((c) => !c), 530)
    return () => clearInterval(id)
  }, [])

  // Typing logic: start on first key, track errors, WPM, accuracy, finish when passage done
  useEffect(() => {
    if (inputValue.length > 0 && !isStarted) setIsStarted(true)

    let errCount = 0
    for (let i = 0; i < inputValue.length; i++) {
      if (inputValue[i] !== passage[i]) errCount++
    }
    setErrors(errCount)

    if (inputValue.length > 0) {
      const acc = Math.max(0, Math.round(((inputValue.length - errCount) / inputValue.length) * 100))
      setAccuracy(acc)
    }

    if (isStarted && inputValue.length > 0 && passage.length > 0) {
      const words = inputValue.length / 5
      const elapsed = GAME_TIME_SEC - timeLeft
      const minutes = elapsed / 60
      if (minutes > 0) setWpm(Math.round(words / minutes))
    }

    if (inputValue === passage && passage.length > 0) {
      setIsFinished(true)
    }
  }, [inputValue, passage, isStarted, timeLeft])

  const handleChange = (e) => {
    if (isFinished) return
    setInputValue(e.target.value)
  }

  const handleExit = () => {
    onExit?.()
  }

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  // Render only the current paragraph (so the box stays short and input is visible)
  const renderCurrentParagraph = () => {
    return currentParagraph.split('').map((char, j) => {
      if (j < inputInSegment.length) {
        const correct = inputInSegment[j] === char
        return (
          <span key={j} className={correct ? 'game-char-correct' : 'game-char-wrong'}>
            {char}
          </span>
        )
      }
      if (j === inputInSegment.length) {
        return (
          <span key={j} className="game-char-current">
            {char}
            <span className={`game-cursor ${showCursor ? 'visible' : ''}`} />
          </span>
        )
      }
      return (
        <span key={j} className="game-char-pending">
          {char}
        </span>
      )
    })
  }

  if (!passage) {
    return (
      <div className="game-page game-page--loading">
        <p>Loading...</p>
      </div>
    )
  }

  // Result screen
  if (isFinished) {
    const completed = inputValue === passage
    return (
      <div className="game-page game-page--result">
        <div className="game-result-card">
          <h2 className="game-result-title">{completed ? 'You finished!' : 'Time\'s up!'}</h2>
          <p className="game-result-genre">Genre: {genreLabel}</p>
          <div className="game-result-stats">
            <div className="game-result-stat">
              <span className="game-result-value">{wpm}</span>
              <span className="game-result-label">WPM</span>
            </div>
            <div className="game-result-stat">
              <span className="game-result-value">{accuracy}%</span>
              <span className="game-result-label">Accuracy</span>
            </div>
            <div className="game-result-stat">
              <span className="game-result-value">{errors}</span>
              <span className="game-result-label">Errors</span>
            </div>
          </div>
          <p className="game-result-hint">Fastest typist wins. Your result is saved locally.</p>
          <div className="game-result-actions">
            <button type="button" className="btn-primary" onClick={handleExit}>
              Back to Play Online
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Active game UI
  return (
    <div className="game-page">
      <div className="game-header">
        <div className="game-genre-badge">{genreLabel}</div>
        <div className="game-timer" data-low={timeLeft <= 15}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
          <span>{formatTime(timeLeft)}</span>
        </div>
        <div className="game-stats-inline">
          <span>{wpm} WPM</span>
          <span>{accuracy}% acc</span>
        </div>
      </div>

      <div className="game-passage-wrap">
        <div className="game-paragraph-indicator">
          Paragraph {currentParagraphIndex + 1} of {paragraphs.length}
        </div>
        <div className="game-passage">{renderCurrentParagraph()}</div>
      </div>

      <div className="game-input-wrap">
        <textarea
          ref={inputRef}
          className="game-input"
          value={inputValue}
          onChange={handleChange}
          placeholder="Start typing..."
          rows={3}
          spellCheck={false}
          autoComplete="off"
        />
      </div>

      <div className="game-footer">
        <button type="button" className="game-exit-btn" onClick={handleExit}>
          Exit race
        </button>
      </div>
    </div>
  )
}
