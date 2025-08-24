"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Loader2, 
  History, 
  Search, 
  Database, 
  RefreshCw, 
  Trash2, 
  Download, 
  Filter,
  X,
  Eye,
  Calendar,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { useHistory } from '@/hooks/useHistory'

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

interface HistoryManagerProps {
  onSelectHistory: (item: HistoryItem) => void
  onClose: () => void
}

export function HistoryManager({ onSelectHistory, onClose }: HistoryManagerProps) {
  const {
    history,
    stats,
    isLoading,
    error,
    loadHistory,
    loadStats,
    deleteHistory,
    clearAllHistory,
    exportHistory
  } = useHistory()

  const [searchTerm, setSearchTerm] = useState('')
  const [filterRisk, setFilterRisk] = useState<string>('all')
  const [showConfirmClear, setShowConfirmClear] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    loadHistory()
    loadStats()
  }, [loadHistory, loadStats])

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.summary.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRisk = filterRisk === 'all' || item.riskLevel === filterRisk
    return matchesSearch && matchesRisk
  })

  const getRiskColor = (level: string) => {
    switch (level) {
      case "low":
        return "bg-emerald-900/50 text-emerald-200 border-emerald-600/60"
      case "medium":
        return "bg-amber-900/50 text-amber-200 border-amber-600/60"
      case "high":
        return "bg-orange-900/50 text-orange-200 border-orange-600/60"
      case "critical":
        return "bg-red-900/50 text-red-200 border-red-600/60"
      default:
        return "bg-zinc-800/50 text-zinc-200 border-zinc-600/60"
    }
  }

  const getRiskIcon = (level: string) => {
    switch (level) {
      case "low":
        return <CheckCircle className="w-4 h-4" />
      case "medium":
        return <AlertTriangle className="w-4 h-4" />
      case "high":
        return <AlertTriangle className="w-4 h-4" />
      case "critical":
        return <XCircle className="w-4 h-4" />
      default:
        return <AlertTriangle className="w-4 h-4" />
    }
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    const success = await deleteHistory(id)
    if (success) {
      loadStats()
    }
    setDeletingId(null)
  }

  const handleClearAll = async () => {
    const success = await clearAllHistory()
    if (success) {
      setShowConfirmClear(false)
    }
  }

  const handleExport = async () => {
    await exportHistory()
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-green-500/30 rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden">
        <div className="bg-zinc-800 border-b border-green-500/30 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <History className="w-6 h-6 text-green-400" />
            <h2 className="text-xl font-bold text-green-400">Analysis History Manager</h2>
            {stats && (
              <Badge variant="outline" className="border-green-500/50 text-green-400">
                {stats.total} records
              </Badge>
            )}
          </div>
          <Button
            onClick={onClose}
            variant="outline"
            size="sm"
            className="border-green-500/50 text-green-400 hover:bg-green-500/20"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-6 space-y-6 max-h-[calc(90vh-120px)] overflow-y-auto">
                    {stats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-black border-green-500/30">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-400">{stats.total}</div>
                  <div className="text-sm text-white">Total Analyses</div>
                </CardContent>
              </Card>
              <Card className="bg-black border-green-500/30">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-400">{stats.recent}</div>
                  <div className="text-sm text-white">Last 7 Days</div>
                </CardContent>
              </Card>
              <Card className="bg-black border-green-500/30">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-400">{stats.averageRiskScore}</div>
                  <div className="text-sm text-white">Avg Risk Score</div>
                </CardContent>
              </Card>
              <Card className="bg-black border-green-500/30">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-purple-400">
                    {Object.keys(stats.riskLevelDistribution).length}
                  </div>
                  <div className="text-sm text-white">Risk Levels</div>
                </CardContent>
              </Card>
            </div>
          )}

                    <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by URL or summary..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-black border-green-500/50 text-green-400 placeholder-green-600"
              />
            </div>
            <select
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
              className="bg-black border border-green-500/50 text-green-400 px-3 py-2 rounded-md"
            >
              <option value="all">All Risk Levels</option>
              <option value="low">Low Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="high">High Risk</option>
              <option value="critical">Critical Risk</option>
            </select>
            <Button
              onClick={loadHistory}
              disabled={isLoading}
              variant="outline"
              className="border-green-500/50 text-green-400 hover:bg-green-500/20"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              onClick={handleExport}
              variant="outline"
              className="border-green-500/50 text-green-400 hover:bg-green-500/20"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button
              onClick={() => setShowConfirmClear(true)}
              variant="outline"
              className="border-red-500/50 text-red-400 hover:bg-red-500/20"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All
            </Button>
          </div>

                    {error && (
            <Alert variant="destructive" className="bg-red-900/30 border-red-500/50">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-red-200">{error}</AlertDescription>
            </Alert>
          )}

                    <div className="space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-green-400" />
                <span className="ml-2 text-white">Loading history...</span>
              </div>
            ) : filteredHistory.length > 0 ? (
              filteredHistory.map((item) => (
                <Card key={item._id} className="bg-black border border-green-500/30">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-green-400 font-medium text-sm break-all">{item.url}</h4>
                        <p className="text-white text-xs opacity-80 mt-1 flex items-center gap-2">
                          <Calendar className="w-3 h-3" />
                          {new Date(item.timestamp).toLocaleString("id-ID")}
                        </p>
                      </div>
                      <Badge className={`${getRiskColor(item.riskLevel)} px-3 py-1 text-xs font-bold border`}>
                        {getRiskIcon(item.riskLevel)}
                        <span className="ml-1">{item.riskLevel.toUpperCase()}</span>
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="text-white">Score: {item.riskScore}/100</span>
                      <span className="text-green-400">{item.categories.length} categories</span>
                    </div>
                    
                    <p className="text-white text-xs mb-3 line-clamp-2">{item.summary}</p>
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={() => onSelectHistory(item)}
                        variant="outline"
                        size="sm"
                        className="flex-1 border-green-500/50 text-green-400 hover:bg-green-500/20"
                      >
                        <Eye className="w-3 h-3 mr-2" />
                        View Details
                      </Button>
                      <Button
                        onClick={() => handleDelete(item._id)}
                        disabled={deletingId === item._id}
                        variant="outline"
                        size="sm"
                        className="border-red-500/50 text-red-400 hover:bg-red-500/20"
                      >
                        {deletingId === item._id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-8 text-white">
                <Database className="w-12 h-12 mx-auto mb-4 text-green-400 opacity-50" />
                <p>No history found</p>
                <p className="text-sm opacity-70">
                  {searchTerm || filterRisk !== 'all' 
                    ? 'Try adjusting your search or filters' 
                    : 'Start analyzing websites to build history'
                  }
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

            {showConfirmClear && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="bg-zinc-900 border border-red-500/30 max-w-md w-full">
            <CardHeader>
              <CardTitle className="text-red-400 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Confirm Clear All
              </CardTitle>
              <CardDescription className="text-white">
                This will permanently delete all {history.length} history records. This action cannot be undone.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-3">
              <Button
                onClick={handleClearAll}
                variant="destructive"
                className="flex-1"
              >
                Yes, Clear All
              </Button>
              <Button
                onClick={() => setShowConfirmClear(false)}
                variant="outline"
                className="flex-1 border-green-500/50 text-green-400"
              >
                Cancel
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
} 