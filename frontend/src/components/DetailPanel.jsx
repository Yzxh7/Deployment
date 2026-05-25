/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react'

function DetailPanel({ entry, onUpdateStatus, onSaveNotes }) {
  const [notesText, setNotesText] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [showSavedFeedback, setShowSavedFeedback] = useState(false)

  // Sync notes text with selection
  useEffect(() => {
    if (entry) {
      setNotesText(entry.notes || '')
      setShowSavedFeedback(false)
    }
  }, [entry])

  if (!entry) {
    return (
      <div className="detail-panel detail-empty">
        <svg className="detail-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect>
          <rect x="9" y="9" width="6" height="6"></rect>
          <line x1="9" y1="1" x2="9" y2="4"></line>
          <line x1="15" y1="1" x2="15" y2="4"></line>
          <line x1="9" y1="20" x2="9" y2="23"></line>
          <line x1="15" y1="20" x2="15" y2="23"></line>
        </svg>
        <p>Select an entry from the queue to start reviewing</p>
      </div>
    )
  }

  const handleNotesSave = async () => {
    setIsSaving(true)
    const success = await onSaveNotes(entry.id, notesText)
    setIsSaving(false)
    if (success) {
      setShowSavedFeedback(true)
      setTimeout(() => {
        setShowSavedFeedback(false)
      }, 2000)
    }
  }

  // Get lists of items
  const orderItems = entry.order_data?.items || []
  const deliveryItems = entry.delivery_data?.items || []

  // Unique item names across both sets
  const allItemNames = Array.from(new Set([
    ...orderItems.map(item => item.name),
    ...deliveryItems.map(item => item.name)
  ]))

  // Helper to format dates
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    try {
      const options = { year: 'numeric', month: 'short', day: 'numeric' }
      return new Date(dateStr).toLocaleDateString(undefined, options)
    } catch {
      return dateStr
    }
  }

  return (
    <div className="detail-panel">
      {/* Title & Metadata Header */}
      <div className="detail-header">
        <div className="detail-title-section">
          <div className="detail-id-row">
            <span className="queue-card-id">#{entry.id}</span>
            <span className={`badge ${
              entry.status === 'resolved' ? 'badge-success' :
              entry.status === 'escalated' ? 'badge-danger' : 'badge-warning'
            }`}>
              {entry.status}
            </span>
          </div>
          <h2 className="detail-customer-title">{entry.customer_name || 'Delivery Only'}</h2>
          
          {entry.reviewed_at && (
            <div className="reviewed-badge-row">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
              <span>Reviewed: {formatDate(entry.reviewed_at)}</span>
            </div>
          )}
        </div>

        <div className="detail-header-badges">
          <span className="badge badge-info">
            Confidence: {Math.round(entry.confidence * 100)}%
          </span>
        </div>
      </div>

      {/* Problem Alert Banner */}
      <div className={`problem-banner ${entry.status}`}>
        <svg className="problem-icon-svg" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
        </svg>
        <div className="problem-banner-content">
          <span className="problem-banner-title">Operational Discrepancy</span>
          <span className="problem-banner-desc">{entry.problem_summary || `Fulfillment mismatch detected.`}</span>
        </div>
      </div>

      {/* Column Metadata side-by-side */}
      <div className="comparison-container">
        {/* Order Column */}
        {entry.order_data ? (
          <div className="comparison-column">
            <div className="col-header">
              <h3>Order Record</h3>
              <span className="col-id-badge">{entry.order_data.order_id}</span>
            </div>
            <div className="metadata-item">
              <span className="meta-label">Date Ordered:</span>
              <span className="meta-val">{formatDate(entry.order_data.date)}</span>
            </div>
            <div className="metadata-item">
              <span className="meta-label">Customer Name:</span>
              <span className="meta-val">{entry.order_data.customer}</span>
            </div>
            <div className="metadata-item">
              <span className="meta-label">Order Total:</span>
              <span className="meta-val" style={{ color: 'var(--primary)', fontWeight: 700 }}>
                ${entry.order_data.total?.toFixed(2)}
              </span>
            </div>
          </div>
        ) : (
          <div className="comparison-column empty-col">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            </svg>
            <p style={{ fontSize: '13px', marginTop: '8px' }}>No Order Associated<br/>(Fulfillment Only)</p>
          </div>
        )}

        {/* Delivery Column */}
        {entry.delivery_data ? (
          <div className="comparison-column">
            <div className="col-header">
              <h3>Delivery Record</h3>
              <span className="col-id-badge">{entry.delivery_data.delivery_id}</span>
            </div>
            <div className="metadata-item">
              <span className="meta-label">Date Shipped:</span>
              <span className="meta-val">{formatDate(entry.delivery_data.date)}</span>
            </div>
            <div className="metadata-item">
              <span className="meta-label">Carrier Partner:</span>
              <span className="meta-val">{entry.delivery_data.carrier}</span>
            </div>
            <div className="metadata-item">
              <span className="meta-label">Carrier Status:</span>
              <span className={`meta-val badge ${
                entry.delivery_data.status === 'delivered' ? 'badge-success' :
                entry.delivery_data.status === 'returned' ? 'badge-danger' : 'badge-warning'
              }`}>
                {entry.delivery_data.status}
              </span>
            </div>
          </div>
        ) : (
          <div className="comparison-column empty-col">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="8" y1="12" x2="16" y2="12"></line>
            </svg>
            <p style={{ fontSize: '13px', marginTop: '8px' }}>No Delivery Associated<br/>(Order Unfulfilled)</p>
          </div>
        )}
      </div>

      {/* Discrepancy Matrix Table */}
      <div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 700, marginBottom: '12px', color: 'var(--text-main)' }}>
          Fulfillment Reconciliation Matrix
        </h3>
        <table className="items-table">
          <thead>
            <tr>
              <th>Item Name</th>
              <th style={{ textAlign: 'center' }}>Ordered</th>
              <th style={{ textAlign: 'center' }}>Delivered</th>
              <th>Status Difference</th>
            </tr>
          </thead>
          <tbody>
            {allItemNames.map(itemName => {
              const orderedItem = orderItems.find(i => i.name === itemName)
              const deliveredItem = deliveryItems.find(i => i.name === itemName)
              
              const orderedQty = orderedItem?.qty || 0
              const deliveredQty = deliveredItem?.qty || 0

              let statusCell = null
              let rowClass = ""

              if (orderedQty === deliveredQty) {
                statusCell = <span className="qty-pill match">Match</span>
                rowClass = "item-row-match"
              } else if (orderedQty > 0 && deliveredQty === 0) {
                statusCell = <span className="qty-pill mismatch">Missing Delivery</span>
                rowClass = "item-row-diff"
              } else if (orderedQty === 0 && deliveredQty > 0) {
                statusCell = <span className="qty-pill mismatch">Unordered Item</span>
                rowClass = "item-row-diff"
              } else if (orderedQty > deliveredQty) {
                statusCell = <span className="qty-pill mismatch">Short (–{orderedQty - deliveredQty})</span>
                rowClass = "item-row-diff"
              } else if (orderedQty < deliveredQty) {
                statusCell = <span className="qty-pill mismatch">Over (+{deliveredQty - orderedQty})</span>
                rowClass = "item-row-diff"
              }

              return (
                <tr key={itemName} className={rowClass}>
                  <td>{itemName}</td>
                  <td style={{ textAlign: 'center', fontWeight: 600 }}>{orderedQty}</td>
                  <td style={{ textAlign: 'center', fontWeight: 600 }}>{deliveredQty}</td>
                  <td>{statusCell}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Notes Area */}
      <div className="notes-section">
        <div className="notes-header">
          <label htmlFor="review-notes">Internal Review Notes</label>
          <span className={`notes-saved-status ${showSavedFeedback ? 'visible' : ''}`}>
            ✓ Notes Saved
          </span>
        </div>
        <textarea
          id="review-notes"
          className="notes-textarea"
          placeholder="Add comments on why this mismatch occurred or steps taken to resolve it..."
          value={notesText}
          onChange={(e) => setNotesText(e.target.value)}
        />
        <div className="notes-actions">
          <button
            className="btn btn-secondary"
            onClick={handleNotesSave}
            disabled={isSaving}
            style={{ minWidth: '100px' }}
          >
            {isSaving ? 'Saving...' : 'Save Notes'}
          </button>
        </div>
      </div>

      {/* Action Footer */}
      <div className="actions-footer">
        <div>
          {entry.status !== 'pending' && (
            <button
              className="btn btn-secondary"
              onClick={() => onUpdateStatus('pending')}
            >
              Reopen
            </button>
          )}
        </div>
        <div className="workflow-actions">
          {entry.status !== 'resolved' && (
            <button
              className="btn btn-success"
              onClick={() => onUpdateStatus('resolved')}
            >
              Resolve
            </button>
          )}
          {entry.status !== 'escalated' && (
            <button
              className="btn btn-danger"
              onClick={() => onUpdateStatus('escalated')}
            >
              Escalate
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default DetailPanel