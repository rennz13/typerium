  import TypingAnimation from '../components/TypingAnimation'

export default function Home({ onNavigate, onOpenLogin }) {
  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-container">
          <div className="hero-content">
            <h1 className="hero-title">
              Master Your <span className="gradient-text">Typing</span> <span className="gradient-text">Skills</span>
            </h1>
            <p className="hero-description">
              Improve your typing speed and accuracy with our advanced typing test platform. Track your progress, compete with others, and become a typing master.
            </p>
            <div className="hero-buttons">
              <button className="btn-primary" onClick={() => onNavigate('test')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="currentColor" />
                </svg>
                Start Typing Test
              </button>
              <button className="btn-secondary" onClick={() => onNavigate('leaderboard')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 5H5C3.9 5 3 5.9 3 7V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V7C21 5.9 20.1 5 19 5ZM19 19H5V7H19V19Z" fill="currentColor" />
                </svg>
                View Leaderboard
              </button>
            </div>
          </div>
          <div className="hero-image">
            <TypingAnimation
              texts={[
                'Type faster, type better.',
                'Master your keyboard skills.',
                'Improve your WPM today.',
                'Join thousands of typists.',
              ]}
              typingSpeed={100}
              deletingSpeed={50}
              pauseTime={2000}
            />
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="stats">
        <div className="stats-container">
          <div className="stat-card">
            <div className="stat-number">50K+</div>
            <div className="stat-label">ACTIVE USERS</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">2M+</div>
            <div className="stat-label">TESTS COMPLETED</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">85</div>
            <div className="stat-label">AVG WPM</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">95%</div>
            <div className="stat-label">SATISFACTION</div>
          </div>
        </div>
      </section>

      {/* Why Choose Section */}
      <section className="why-choose">
        <div className="why-choose-container">
          <h2 className="section-title">Why Choose Typerium?</h2>
          <p className="section-subtitle">Everything you need to become a faster, more accurate typist</p>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="currentColor" />
                </svg>
              </div>
              <h3 className="feature-title">Real-time Feedback</h3>
              <p className="feature-description">Get instant feedback on your typing speed and accuracy</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
                  <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="2" fill="none" />
                  <circle cx="12" cy="12" r="2" fill="currentColor" />
                </svg>
              </div>
              <h3 className="feature-title">Accuracy Tracking</h3>
              <p className="feature-description">Monitor your typing accuracy and identify weak spots</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 18L9 12L13 16L21 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M21 8H15V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
              </div>
              <h3 className="feature-title">Progress Analytics</h3>
              <p className="feature-description">View detailed charts of your improvement over time</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor" />
                </svg>
              </div>
              <h3 className="feature-title">Achievements</h3>
              <p className="feature-description">Unlock badges and achievements as you improve</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
                  <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
                </svg>
              </div>
              <h3 className="feature-title">Timed Tests</h3>
              <p className="feature-description">Practice with various time limits and difficulty levels</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9.5 2C8.67 2 8 2.67 8 3.5V20.5C8 21.33 8.67 22 9.5 22H14.5C15.33 22 16 21.33 16 20.5V3.5C16 2.67 15.33 2 14.5 2H9.5Z" fill="currentColor" />
                  <path d="M12 6H13V8H12V6ZM12 10H13V12H12V10ZM12 14H13V16H12V14Z" fill="white" />
                </svg>
              </div>
              <h3 className="feature-title">Smart Practice</h3>
              <p className="feature-description">Adaptive lessons that focus on your weaknesses</p>
            </div>
          </div>
        </div>
      </section>

      {/* Join Section */}
      <section className="join-section">
        <div className="join-container">
          <div className="join-content">
            <h2 className="join-title">Join Thousands of Learners</h2>
            <p className="join-subtitle">Start your journey to becoming a typing expert today</p>
            <ul className="join-features">
              <li className="join-feature">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M8.5 11C10.7091 11 12.5 9.20914 12.5 7C12.5 4.79086 10.7091 3 8.5 3C6.29086 3 4.5 4.79086 4.5 7C4.5 9.20914 6.29086 11 8.5 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
                Join a community of passionate learners
              </li>
              <li className="join-feature">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor" />
                </svg>
                Compete in daily and weekly challenges
              </li>
              <li className="join-feature">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 18L9 12L13 16L21 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M21 8H15V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
                Track detailed progress metrics
              </li>
              <li className="join-feature">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 5H5C3.9 5 3 5.9 3 7V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V7C21 5.9 20.1 5 19 5ZM19 19H5V7H19V19Z" fill="currentColor" />
                </svg>
                Earn achievements and climb the leaderboard
              </li>
            </ul>
            <button className="btn-primary" onClick={() => onOpenLogin('signup')}>
              Get Started Free
            </button>
          </div>
          <div className="progress-card">
            <div className="progress-header">
              <h3 className="progress-title">Your Progress</h3>
              <span className="pro-badge">Pro</span>
            </div>
            <div className="progress-main">
              <div className="progress-wpm">92</div>
              <div className="progress-label">WPM</div>
            </div>
            <div className="progress-divider"></div>
            <div className="progress-metrics">
              <div className="progress-metric">
                <div className="metric-label">Accuracy</div>
                <div className="metric-value">98.5%</div>
              </div>
              <div className="progress-metric">
                <div className="metric-label">Tests</div>
                <div className="metric-value">247</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-container">
          <h2 className="cta-title">Ready to Improve Your Typing?</h2>
          <p className="cta-subtitle">Start your first typing test now and see where you stand.</p>
          <button className="btn-primary btn-large" onClick={() => onNavigate('test')}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="currentColor" />
            </svg>
            Start Now
          </button>
        </div>
      </section>
    </>
  )
}

