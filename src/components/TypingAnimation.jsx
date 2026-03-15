import { useEffect, useState } from 'react'

export default function TypingAnimation({ texts, typingSpeed = 100, deletingSpeed = 50, pauseTime = 2000 }) {
  const [currentTextIndex, setCurrentTextIndex] = useState(0)
  const [currentText, setCurrentText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [showCursor, setShowCursor] = useState(true)

  useEffect(() => {
    const currentFullText = texts[currentTextIndex]

    const handleTyping = () => {
      if (!isDeleting) {
        if (currentText.length < currentFullText.length) {
          setCurrentText(currentFullText.substring(0, currentText.length + 1))
        } else {
          setTimeout(() => setIsDeleting(true), pauseTime)
        }
      } else {
        if (currentText.length > 0) {
          setCurrentText(currentText.substring(0, currentText.length - 1))
        } else {
          setIsDeleting(false)
          setCurrentTextIndex((prev) => (prev + 1) % texts.length)
        }
      }
    }

    const timeout = setTimeout(handleTyping, isDeleting ? deletingSpeed : typingSpeed)
    return () => clearTimeout(timeout)
  }, [currentText, isDeleting, currentTextIndex, texts, typingSpeed, deletingSpeed, pauseTime])

  useEffect(() => {
    const cursorInterval = setInterval(() => setShowCursor((prev) => !prev), 530)
    return () => clearInterval(cursorInterval)
  }, [])

  return (
    <div className="typing-container">
      <div className="typing-text">
        {currentText}
        <span className={`typing-cursor ${showCursor ? 'visible' : ''}`}></span>
      </div>
    </div>
  )
}

