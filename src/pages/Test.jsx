import { useEffect, useRef, useState } from 'react'

const GENRE_TEXTS = {
  'fairy-tale': 'Once upon a time in a kingdom far away, a young princess discovered a magical key that could open any door. She set off on an adventure through enchanted forests and met talking animals who became her friends.',
  'love-story': 'He wrote her a letter every day for a year. She kept them in a box under her bed. When they finally met again at the old bridge, the rain was falling and neither of them cared.',
  'adventure': 'The map led to a cave behind the waterfall. Inside, ancient torches still burned. They climbed down into the darkness, not knowing what treasure or danger lay ahead.',
  'mystery': 'The detective examined the room. The window was locked from the inside. The only clue was a single red thread on the carpet. Someone had been here, but who?',
  'sci-fi': 'The ship jumped through hyperspace. On the viewscreen, a new star system appeared. The crew had been asleep for two hundred years. Earth was now only a memory.',
  'comedy': 'The cat sat on the keyboard again. The email now said something about fish and world domination. She decided to send it anyway. Her boss would never notice.',
}

export default function TestPage({ raceGenre }) {
  const [inputValue, setInputValue] = useState('')
  const [time, setTime] = useState(0)
  const [wpm, setWpm] = useState(0)
  const [accuracy, setAccuracy] = useState(100)
  const [errors, setErrors] = useState(0)
  const [isTyping, setIsTyping] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const [showCursor, setShowCursor] = useState(true)
  const [pressedKey, setPressedKey] = useState(null)
  const [selectedSampleId, setSelectedSampleId] = useState('low')
  const inputRef = useRef(null)
  const timerRef = useRef(null)
  const keyPressTimeoutRef = useRef(null)

  const timeLimits = {
    low: 120,
    mid: 90,
    high: 60
  }

  const sampleOptions = [
    {
      id: 'low',
      label: 'Low',
      tone: 'low',
      text: "Stay relaxed and focus on accuracy first. A steady rhythm builds confidence and helps your fingers learn the keys without pressure. Keep your shoulders loose, breathe slowly, and let your hands move calmly."
    },
    {
      id: 'mid',
      label: 'Mid',
      tone: 'mid',
      text: "Practice makes progress. Keep your posture straight, glide your wrists, and keep your eyes on the screen. Consistency trains muscle memory, so aim for smooth keystrokes and keep a comfortable, even pace."
    },
    {
      id: 'high',
      label: 'High',
      tone: 'high',
      text: "Push your speed while keeping precision. Breathe evenly, trust your muscle memory, and refine each stroke. Small daily gains compound fast—challenge yourself to flow faster while staying crisp and controlled."
    }
  ]

  const isRaceMode = Boolean(raceGenre && GENRE_TEXTS[raceGenre])
  const raceText = isRaceMode ? GENRE_TEXTS[raceGenre] : null
  const sampleText = isRaceMode ? raceText : (sampleOptions.find((opt) => opt.id === selectedSampleId)?.text || sampleOptions[0].text)
  const timeLimit = isRaceMode ? 90 : (timeLimits[selectedSampleId] || timeLimits.low)

  useEffect(() => {
    document.body.classList.add('no-scroll-test')
    return () => {
      document.body.classList.remove('no-scroll-test')
    }
  }, [])

  useEffect(() => {
    if (isTyping) {
      timerRef.current = setInterval(() => setTime((prev) => prev + 1), 1000)
    } else if (timerRef.current) {
      clearInterval(timerRef.current)
    }
    return () => timerRef.current && clearInterval(timerRef.current)
  }, [isTyping])

  useEffect(() => {
    const cursorInterval = setInterval(() => setShowCursor((prev) => !prev), 530)
    return () => clearInterval(cursorInterval)
  }, [])

  useEffect(() => {
    if (inputValue.length > 0 && !isTyping) {
      setIsTyping(true)
    }

    let errorCount = 0
    for (let i = 0; i < inputValue.length; i++) {
      if (inputValue[i] !== sampleText[i]) errorCount++
    }
    setErrors(errorCount)

    if (inputValue.length > 0) {
      const acc = Math.max(0, Math.round(((inputValue.length - errorCount) / inputValue.length) * 100))
      setAccuracy(acc)
    } else {
      setAccuracy(100)
    }

    if (time > 0 && isTyping) {
      const words = inputValue.length / 5
      const minutes = time / 60
      setWpm(Math.round(words / minutes))
    }

    if (inputValue === sampleText) {
      setIsTyping(false)
      setShowFeedback(true)
    }
  }, [inputValue, time, isTyping, sampleText, timeLimit])

  useEffect(() => {
    if (timeLimit && time >= timeLimit) {
      setIsTyping(false)
      setShowFeedback(true)
    }
  }, [time, timeLimit])

  useEffect(() => {
    const handleKeyDown = (e) => {
      let keyToHighlight = null
      if (e.key === ' ') keyToHighlight = 'SPACE'
      else if (e.key === 'Enter') keyToHighlight = 'ENTER'
      else if (e.key === 'Backspace') keyToHighlight = 'BACKSPACE'
      else if (e.key === 'Shift') keyToHighlight = 'SHIFT'
      else if (e.key === 'Tab') keyToHighlight = 'TAB'
      else if (e.key === 'CapsLock') keyToHighlight = 'CAPS'
      else if (e.key.length === 1) keyToHighlight = e.key

      if (keyToHighlight) {
        setPressedKey(keyToHighlight.toUpperCase())
        if (keyPressTimeoutRef.current) clearTimeout(keyPressTimeoutRef.current)
        keyPressTimeoutRef.current = setTimeout(() => setPressedKey(null), 200)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (keyPressTimeoutRef.current) clearTimeout(keyPressTimeoutRef.current)
    }
  }, [])

  const handleReset = () => {
    setInputValue('')
    setTime(0)
    setWpm(0)
    setAccuracy(100)
    setErrors(0)
    setIsTyping(false)
    setShowFeedback(false)
    inputRef.current?.focus()
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const renderHighlightedText = () =>
    sampleText.split('').map((char, index) => {
      if (index < inputValue.length) {
        const isCorrect = inputValue[index] === char
        return (
          <span key={index} className={isCorrect ? 'char-correct' : 'char-incorrect'}>
            {char}
          </span>
        )
      }
      if (index === inputValue.length) {
        return (
          <span key={index} className="char-current">
            {char}
            <span className={`text-cursor ${showCursor ? 'visible' : ''}`}></span>
          </span>
        )
      }
      return (
        <span key={index} className="char-pending">
          {char}
        </span>
      )
    })

  const getKeyClass = (keyLabel) => {
    const baseClass = 'keyboard-key'
    const normalized = keyLabel.toUpperCase()
    if (pressedKey === normalized) return `${baseClass} keyboard-key-pressed`
    return baseClass
  }

  const handleSampleChange = (id) => {
    setSelectedSampleId(id)
    setInputValue('')
    setTime(0)
    setWpm(0)
    setAccuracy(100)
    setErrors(0)
    setIsTyping(false)
    setShowFeedback(false)
    inputRef.current?.focus()
  }

  return (
    <div className="test-page">
      <div className="test-stats">
        <div className="test-stat-card">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
          <div>
            <div className="test-stat-label">TIME</div>
            <div className="test-stat-value">
              {formatTime(time)} / {formatTime(timeLimit)}
            </div>
            <div className="test-stat-subtle">
              {isRaceMode ? `Race: ${(raceGenre || '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}` : `Level: ${selectedSampleId.toUpperCase()}`}
            </div>
          </div>
        </div>
        <div className="test-stat-card">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="currentColor" />
          </svg>
          <div>
            <div className="test-stat-label">WPM</div>
            <div className="test-stat-value">{wpm}</div>
          </div>
        </div>
        <div className="test-stat-card">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M12 8V12L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
          <div>
            <div className="test-stat-label">ACCURACY</div>
            <div className="test-stat-value">{accuracy}%</div>
          </div>
        </div>
        <div className="test-controls">
          <button className="test-control-btn" onClick={handleReset} title="Reset">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 4V10H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M23 20V14H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M20.49 9C19.81 5.81 17.3 3.3 14.1 2.62C10.9 1.94 7.5 3.2 5.5 5.5L1 10M23 14L18.5 18.5C16.5 20.8 13.1 22.06 9.9 21.38C6.7 20.7 4.19 18.19 3.51 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </button>
          <button className="test-control-btn" title="Dark Mode">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </button>
        </div>
      </div>

      {!isRaceMode && (
        <div className="test-samples">
          <div className="test-samples-buttons">
            {sampleOptions.map((option) => (
              <button
                key={option.id}
                className={`test-sample-btn test-sample-${option.tone} ${
                  selectedSampleId === option.id ? 'active' : ''
                }`}
                onClick={() => handleSampleChange(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="test-text-display">{renderHighlightedText()}</div>

      <div className="test-input-container">
        <div className="test-input-wrapper">
          <span className="test-input-display">
            {inputValue.split('').map((char, index) => {
              const isCorrect = index < sampleText.length && char === sampleText[index]
              return (
                <span key={index} className={isCorrect ? 'input-char-correct' : 'input-char-incorrect'}>
                  {char}
                </span>
              )
            })}
            <span className={`test-input-cursor ${showCursor ? 'visible' : ''}`}></span>
          </span>
          <input
            ref={inputRef}
            type="text"
            className="test-input"
            value={inputValue}
            onChange={(e) => {
              const newValue = e.target.value
              if (newValue.length <= sampleText.length) setInputValue(newValue)
            }}
            placeholder=""
            autoFocus
          />
        </div>
      </div>

      <div className="test-progress">
        <div className="test-progress-item">
          {inputValue.length}/{sampleText.length} characters
        </div>
        <div className="test-progress-item">{errors} errors</div>
      </div>

      <div className="virtual-keyboard">
        <div className="keyboard-row">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='].map((key) => (
            <button key={key} className={getKeyClass(key)}>
              {key}
            </button>
          ))}
        </div>
        <div className="keyboard-row">
          {['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']'].map((key) => (
            <button key={key} className={getKeyClass(key)}>
              {key}
            </button>
          ))}
        </div>
        <div className="keyboard-row">
          {['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'"].map((key) => (
            <button key={key} className={getKeyClass(key)}>
              {key}
            </button>
          ))}
        </div>
        <div className="keyboard-row">
          {['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/'].map((key) => (
            <button key={key} className={getKeyClass(key)}>
              {key}
            </button>
          ))}
        </div>
        <div className="keyboard-row">
          <button className={`${getKeyClass('SPACE')} keyboard-key-space`}>SPACE</button>
        </div>
      </div>

      {showFeedback && (
        <div className="feedback-popup">
          <div className="feedback-content">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
            <span>Done! How does this look?</span>
          </div>
          <div className="feedback-actions">
            <button className="feedback-btn">👍</button>
            <button className="feedback-btn">👎</button>
            <button className="feedback-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </button>
            <button className="feedback-btn" onClick={() => setShowFeedback(false)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <button className="help-btn" title="Help">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M9.09 9C9.3251 8.33167 9.78915 7.76811 10.4 7.40913C11.0108 7.05016 11.7289 6.91894 12.4272 7.03871C13.1255 7.15849 13.7588 7.52152 14.2151 8.06353C14.6713 8.60553 14.9211 9.29152 14.92 10C14.92 12 11.92 13 11.92 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M12 17H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      </button>
    </div>
  )
}

