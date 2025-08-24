import { useState, useCallback } from 'react'

interface HistoryItem {
  _id: string
  url: string
  riskLevel: string
  riskScore: number
  categories: string[]
  indicators: string[]
  summary: string
  timestamp: string
  createdAt: string
}

interface HistoryStats {
  total: number
  recent: number
  averageRiskScore: number
  riskLevelDistribution: Record<string, number>
  lastUpdated: string
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [stats, setStats] = useState<HistoryStats | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadHistory = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/history')
      if (!response.ok) {
        throw new Error('Failed to load history')
      }
      const data = await response.json()
      setHistory(data)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to load history'
      setError(errorMsg)
      console.error('[HISTORY] Load error:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const loadStats = useCallback(async () => {
    try {
      const response = await fetch('/api/history/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (err) {
      console.error('[HISTORY-STATS] Load error:', err)
    }
  }, [])

  const deleteHistory = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/history?id=${id}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        setHistory(prev => prev.filter(item => item._id !== id))
        return true
      }
      return false
    } catch (err) {
      console.error('[HISTORY] Delete error:', err)
      return false
    }
  }, [])

  const clearAllHistory = useCallback(async () => {
    try {
      const response = await fetch('/api/history/bulk?action=clear-all', {
        method: 'DELETE'
      })
      if (response.ok) {
        setHistory([])
        setStats(null)
        return true
      }
      return false
    } catch (err) {
      console.error('[HISTORY] Clear all error:', err)
      return false
    }
  }, [])

  const exportHistory = useCallback(async () => {
    try {
      const response = await fetch('/api/history/export')
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `cyber-detector-history-${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        return true
      }
      return false
    } catch (err) {
      console.error('[HISTORY] Export error:', err)
      return false
    }
  }, [])

  const searchHistory = useCallback(async (url: string) => {
    try {
      const response = await fetch(`/api/history/search?url=${encodeURIComponent(url)}`)
      if (response.ok) {
        const data = await response.json()
        return data
      }
      return null
    } catch (err) {
      console.error('[HISTORY] Search error:', err)
      return null
    }
  }, [])

  return {
    history,
    stats,
    isLoading,
    error,
    loadHistory,
    loadStats,
    deleteHistory,
    clearAllHistory,
    exportHistory,
    searchHistory
  }
} 