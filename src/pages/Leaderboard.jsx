import { useState } from 'react'

export default function LeaderboardPage() {
  const [activeFilter, setActiveFilter] = useState('daily')
  const [leaderboardData] = useState([])
  const [currentUserRank] = useState(null)

  const topThree = leaderboardData.slice(0, 3)

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-header">
        <div className="leaderboard-trophy-icon">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 9V2H18V9C18 11.2091 16.2091 13 14 13H10C7.79086 13 6 11.2091 6 9Z" fill="currentColor" />
            <path d="M4 13V22H20V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M12 13V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        </div>
        <h1 className="leaderboard-title">Global Leaderboard</h1>
        <p className="leaderboard-subtitle">Compete with typists from around the world</p>
      </div>

      <div className="leaderboard-filters">
        {['daily', 'weekly', 'alltime'].map((filter) => (
          <button
            key={filter}
            className={`leaderboard-filter-tab ${activeFilter === filter ? 'active' : ''}`}
            onClick={() => setActiveFilter(filter)}
          >
            {filter === 'alltime' ? 'All-Time' : filter.charAt(0).toUpperCase() + filter.slice(1)}
          </button>
        ))}
      </div>

      {topThree.length > 0 && (
        <div className="top-three-cards">
          {topThree.map((user, index) => {
            const rank = index + 1
            return (
              <div
                key={user.id || index}
                className={`top-three-card ${rank === 1 ? 'rank-first' : rank === 2 ? 'rank-second' : 'rank-third'}`}
              >
                <div className="rank-icon">
                  {rank === 1 ? (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5Z" fill="currentColor" />
                      <path d="M5 16H19V19H5V16Z" fill="currentColor" />
                    </svg>
                  ) : (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
                      <path d="M8 12L10.5 14.5L16 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                  )}
                </div>
                <div className="user-avatar">{user.avatar || <div className="avatar-placeholder">{user.username?.[0] || '?'}</div>}</div>
                <div className="user-username">{user.username || 'Username'}</div>
                <div className="user-wpm">{user.wpm || 0} WPM</div>
                <div className="user-accuracy">{user.accuracy || 0}% acc</div>
              </div>
            )
          })}
        </div>
      )}

      <div className="leaderboard-table-container">
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>RANK</th>
              <th>USER</th>
              <th>WPM</th>
              <th>ACCURACY</th>
              <th>TESTS</th>
              <th>LEVEL</th>
            </tr>
          </thead>
          <tbody>
            {leaderboardData.length > 0 ? (
              leaderboardData.map((user, index) => {
                const rank = index + 1
                const isCurrentUser = user.isCurrentUser || false
                return (
                  <tr key={user.id || index} className={isCurrentUser ? 'current-user-row' : ''}>
                    <td className="rank-cell">
                      {rank === 1 ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5Z" fill="currentColor" />
                          <path d="M5 16H19V19H5V16Z" fill="currentColor" />
                        </svg>
                      ) : rank === 2 || rank === 3 ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
                          <path d="M8 12L10.5 14.5L16 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        </svg>
                      ) : (
                        <span>{rank}</span>
                      )}
                    </td>
                    <td className="user-cell">
                      <div className="user-info">
                        <div className="table-avatar">{user.avatar || <div className="avatar-placeholder">{user.username?.[0] || '?'}</div>}</div>
                        <span className="table-username">{user.username || 'Username'}</span>
                        {isCurrentUser && <span className="you-badge">You</span>}
                      </div>
                    </td>
                    <td className="wpm-cell">{user.wpm || 0}</td>
                    <td className="accuracy-cell">{user.accuracy || 0}%</td>
                    <td className="tests-cell">{user.tests || 0}</td>
                    <td className="level-cell">
                      <span className="level-badge">{user.level || 1}</span>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan="6" className="empty-state">
                  <div className="empty-leaderboard">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor" opacity="0.3" />
                    </svg>
                    <p>No leaderboard data available</p>
                    <p className="empty-subtitle">Complete typing tests to appear on the leaderboard</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {currentUserRank && (
        <div className="current-rank-footer">
          <div className="current-rank-content">
            <div className="current-rank-left">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M13 7L18 12L13 17M6 17L11 12L6 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              <div>
                <div className="current-rank-label">Your Current Rank</div>
                <div className="current-rank-number">#{currentUserRank}</div>
              </div>
            </div>
            <button className="climb-ranks-btn">Climb the Ranks</button>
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

