function QueueList({
  entries,
  onSelect,
  selectedId,
  activeFilter,
  setActiveFilter,
  matchTypeFilter,
  setMatchTypeFilter,
  sortBy,
  setSortBy,
  searchTerm,
  setSearchTerm
}) {
  
  const getBadgeClass = (matchType) => {
    switch (matchType) {
      case 'full':
        return 'badge-success'
      case 'partial':
        return 'badge-warning'
      case 'order_only':
      case 'delivery_only':
        return 'badge-danger'
      default:
        return 'badge-info'
    }
  }

  const formatMatchType = (matchType) => {
    if (!matchType) return ''
    return matchType
      .replace('_', ' ')
      .replace(/\b\w/g, char => char.toUpperCase())
  }

  const getConfidenceColor = (score) => {
    if (score >= 0.75) return 'var(--success)'
    if (score >= 0.4) return 'var(--warning)'
    return 'var(--danger)'
  }

  return (
    <div className="queue-wrapper">
      {/* Status Filter Tabs */}
      <div className="filter-tabs">
        {['all', 'pending', 'resolved', 'escalated'].map((tab) => (
          <button
            key={tab}
            className={`filter-btn ${activeFilter === tab ? 'active' : ''}`}
            onClick={() => setActiveFilter(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Search, Sort, and Match Type Filters */}
      <div className="search-filter-box">
        <div className="search-input-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search customer, ID, issue..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-grid">
          <select
            className="select-control"
            value={matchTypeFilter}
            onChange={(e) => setMatchTypeFilter(e.target.value)}
          >
            <option value="all">All Match Types</option>
            <option value="full">Full Match</option>
            <option value="partial">Partial Match</option>
            <option value="order_only">Order Only</option>
            <option value="delivery_only">Delivery Only</option>
          </select>

          <select
            className="select-control"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="confidence-desc">Confidence: High-Low</option>
            <option value="confidence-asc">Confidence: Low-High</option>
            <option value="entry-id">Entry ID: Ascending</option>
            <option value="customer-name">Customer Name</option>
          </select>
        </div>
      </div>

      {/* Queue Card Panel */}
      <div className="queue-panel">
        {entries.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-state-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="8" y1="12" x2="16" y2="12"></line>
            </svg>
            <p>No matching entries found</p>
          </div>
        ) : (
          entries.map((entry) => {
            const confPercent = Math.round(entry.confidence * 100)
            return (
              <div
                key={entry.id}
                className={`queue-card ${selectedId === entry.id ? 'selected' : ''}`}
                onClick={() => onSelect(entry.id)}
              >
                <div className="queue-card-header">
                  <span className="queue-card-id">#{entry.id}</span>
                  <span className={`queue-card-status-dot ${entry.status}`}></span>
                </div>

                <h3>{entry.customer_name || 'Unknown Customer'}</h3>

                <div className="queue-card-meta">
                  <span className={`badge ${getBadgeClass(entry.match_type)}`}>
                    {formatMatchType(entry.match_type)}
                  </span>
                </div>

                {/* Confidence Progress Bar */}
                <div className="confidence-container">
                  <div className="confidence-header">
                    <span>Confidence Score</span>
                    <span style={{ fontWeight: 700, color: getConfidenceColor(entry.confidence) }}>
                      {confPercent}%
                    </span>
                  </div>
                  <div className="confidence-bar-bg">
                    <div
                      className="confidence-bar-fill"
                      style={{
                        width: `${confPercent}%`,
                        backgroundColor: getConfidenceColor(entry.confidence)
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default QueueList