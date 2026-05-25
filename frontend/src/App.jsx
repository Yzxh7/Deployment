/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { useEffect, useState, useCallback } from 'react'

import Header from './components/Header'
import StatsBar from './components/StatsBar'
import QueueList from './components/QueueList'
import DetailPanel from './components/DetailPanel'

import {
  getEntries,
  getStats,
  getEntryById,
  updateEntry
} from './services/api'

function App() {
  const [darkMode, setDarkMode] = useState(false)
  const [entries, setEntries] = useState([])
  const [stats, setStats] = useState(null)
  
  // Filtering & Sorting State
  const [activeFilter, setActiveFilter] = useState('all') // status: all, pending, resolved, escalated
  const [matchTypeFilter, setMatchTypeFilter] = useState('all') // match_type: all, full, partial, order_only, delivery_only
  const [sortBy, setSortBy] = useState('confidence-desc')
  const [searchTerm, setSearchTerm] = useState('')
  
  const [selectedEntry, setSelectedEntry] = useState(null)

  // Load Dashboard Data
  const loadDashboard = async () => {
    try {
      const entriesData = await getEntries()
      const statsData = await getStats()
      setEntries(entriesData)
      setStats(statsData)

      // Initial selection
      if (entriesData.length > 0 && !selectedEntry) {
        const detail = await getEntryById(entriesData[0].id)
        setSelectedEntry(detail)
      }
    } catch (error) {
      console.error("Failed to load dashboard data:", error)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  // Handle entry selection
  const handleSelectEntry = async (id) => {
    try {
      const detail = await getEntryById(id)
      setSelectedEntry(detail)
    } catch (error) {
      console.error("Failed to fetch entry details:", error)
    }
  }

  // Filter & Sort entries helper
  const getFilteredEntries = useCallback((entriesList = entries) => {
    return entriesList
      .filter(entry => {
        // Status filter
        if (activeFilter !== 'all' && entry.status !== activeFilter) {
          return false
        }
        // Match Type filter
        if (matchTypeFilter !== 'all' && entry.match_type !== matchTypeFilter) {
          return false
        }
        // Search term filter
        if (searchTerm.trim() !== '') {
          const term = searchTerm.toLowerCase()
          const matchesCustomer = entry.customer_name?.toLowerCase().includes(term)
          const matchesId = String(entry.id).toLowerCase().includes(term)
          const matchesMatchType = entry.match_type?.toLowerCase().includes(term)
          const matchesProblem = entry.problem_summary?.toLowerCase().includes(term)
          return matchesCustomer || matchesId || matchesMatchType || matchesProblem
        }
        return true
      })
      .sort((a, b) => {
        if (sortBy === 'confidence-desc') {
          return b.confidence - a.confidence
        } else if (sortBy === 'confidence-asc') {
          return a.confidence - b.confidence
        } else if (sortBy === 'customer-name') {
          return (a.customer_name || '').localeCompare(b.customer_name || '')
        } else if (sortBy === 'entry-id') {
          return a.id - b.id
        }
        return 0
      })
  }, [entries, activeFilter, matchTypeFilter, searchTerm, sortBy])

  // Sync selection when filters or lists change
  useEffect(() => {
    if (entries.length === 0) return
    const filtered = getFilteredEntries(entries)
    if (filtered.length === 0) {
      setSelectedEntry(null)
      return
    }
    const isStillVisible = selectedEntry && filtered.some(e => e.id === selectedEntry.id)
    if (!isStillVisible) {
      handleSelectEntry(filtered[0].id)
    }
  }, [activeFilter, matchTypeFilter, searchTerm, sortBy, entries])

  // Handle status update (workflow actions)
  const handleStatusUpdate = async (status) => {
    if (!selectedEntry) return

    try {
      await updateEntry(selectedEntry.id, { status })
      
      // Update list and stats
      const entriesData = await getEntries()
      const statsData = await getStats()
      setEntries(entriesData)
      setStats(statsData)

      // Find the updated detail to keep selection in sync
      const detail = await getEntryById(selectedEntry.id)
      setSelectedEntry(detail)
    } catch (error) {
      console.error("Failed to update status:", error)
    }
  }

  // Handle saving notes
  const handleSaveNotes = async (id, notes) => {
    try {
      await updateEntry(id, { notes })
      
      // Update the local selection state
      setSelectedEntry(prev => {
        if (prev && prev.id === id) {
          return { ...prev, notes }
        }
        return prev
      })
      
      // Update the main entries list to avoid reloading from backend
      setEntries(prev => prev.map(e => e.id === id ? { ...e, notes } : e))
      return true
    } catch (error) {
      console.error("Failed to save notes:", error)
      return false
    }
  }

  const filteredEntriesList = getFilteredEntries()

  return (
    <div className={darkMode ? 'app dark' : 'app'}>
      <Header darkMode={darkMode} setDarkMode={setDarkMode} />

      <div className="app-container">
        <StatsBar stats={stats} />

        <div className="main-layout">
          <QueueList
            entries={filteredEntriesList}
            onSelect={handleSelectEntry}
            selectedId={selectedEntry?.id}
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
            matchTypeFilter={matchTypeFilter}
            setMatchTypeFilter={setMatchTypeFilter}
            sortBy={sortBy}
            setSortBy={setSortBy}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
          />

          <DetailPanel
            entry={selectedEntry}
            onUpdateStatus={handleStatusUpdate}
            onSaveNotes={handleSaveNotes}
          />
        </div>
      </div>
    </div>
  )
}

export default App