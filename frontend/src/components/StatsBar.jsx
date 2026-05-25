function StatsBar({ stats }) {
  if (!stats) {
    return (
      <div className="stats-bar">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="stat-card" style={{ opacity: 0.6 }}>
            <div className="stat-details">
              <div className="stat-number">...</div>
              <div className="stat-label">Loading Stats</div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="stats-bar">
      <div className="stat-card total">
        <div className="stat-icon">
          <svg className="stat-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
        </div>
        <div className="stat-details">
          <span className="stat-number">{stats.total_entries}</span>
          <span className="stat-label">Total Entries</span>
        </div>
      </div>

      <div className="stat-card pending">
        <div className="stat-icon">
          <svg className="stat-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
        </div>
        <div className="stat-details">
          <span className="stat-number">{stats.pending_reviews}</span>
          <span className="stat-label">Pending</span>
        </div>
      </div>

      <div className="stat-card resolved">
        <div className="stat-icon">
          <svg className="stat-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        </div>
        <div className="stat-details">
          <span className="stat-number">{stats.resolved_entries}</span>
          <span className="stat-label">Resolved</span>
        </div>
      </div>

      <div className="stat-card escalated">
        <div className="stat-icon">
          <svg className="stat-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
        </div>
        <div className="stat-details">
          <span className="stat-number">{stats.escalated_entries}</span>
          <span className="stat-label">Escalated</span>
        </div>
      </div>
    </div>
  )
}

export default StatsBar