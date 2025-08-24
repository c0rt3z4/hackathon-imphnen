"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Search, Database, RefreshCw, Shield, AlertTriangle, CheckCircle, XCircle, Eye, Download, Calendar, Clock, Filter, SortAsc, Mail, X } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface HistoryItem {
  _id: string
  url: string
  riskLevel: "low" | "medium" | "high" | "critical"
  riskScore: number
  categories: string[]
  indicators: string[]
  summary: string
  timestamp: string
  cached?: boolean
  createdAt: string
  metadata?: {
    title?: string
    description?: string
}
  language?: string
}

export default function HistoryTab() {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRisk, setFilterRisk] = useState("all")
  const [sortBy, setSortBy] = useState("createdAt")
  const [showSendReportModal, setShowSendReportModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null)
  const [isSendingReport, setIsSendingReport] = useState(false)
  const [sendReportEmail, setSendReportEmail] = useState("")
  const [sendReportStatus, setSendReportStatus] = useState<"idle" | "success" | "error">("idle")
  const [sendReportMessage, setSendReportMessage] = useState("")
  const [sendReportAttempts, setSendReportAttempts] = useState(0)
  const [lastSendReportTime, setLastSendReportTime] = useState(0)
  const [csrfToken, setCsrfToken] = useState("")
  const [lastExportTime, setLastExportTime] = useState(0)

  const loadHistory = async () => {
    setIsLoadingHistory(true)
    try {
      const response = await fetch("/api/history")
      if (response.ok) {
        const data = await response.json()
        setHistory(data)
      }
    } catch {
      console.error("Error loading history")
    } finally {
      setIsLoadingHistory(false)
    }
  }

  const exportHistory = async () => {
    
    const now = Date.now()
    if (now - lastExportTime < 12000) { 
      return
    }
    setLastExportTime(now)

    try {
      const response = await fetch("/api/history/export", {
        headers: {
          "X-CSRF-Token": csrfToken,
        },
      })
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `cyber-detector-history-${new Date().toISOString().split("T")[0]}.csv`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error("Error exporting history:", error)
    }
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case "low":
        return "bg-accent-success text-white border-accent-success"
      case "medium":
        return "bg-accent-warning text-white border-accent-warning"
      case "high":
        return "bg-accent-warning text-white border-accent-warning"
      case "critical":
        return "bg-accent-danger text-white border-accent-danger"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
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
        return <Shield className="w-4 h-4" />
    }
  }

  const getShortId = (id: string) => {
    return id.substring(0, 8).toUpperCase()
  }

  const getReportUrl = (id: string) => {
    return `/report/${id}`
  }

  const getLanguageName = (code?: string) => {
    if (!code) return ''
    switch (code) {
      case 'id': return '🇮🇩'
      case 'en': return '🇺🇸'
      case 'ms': return '🇲🇾'
      default: return ''
    }
  }

  const filteredHistory = history
    .filter(item => 
      item.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.metadata?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(item => filterRisk === 'all' || item.riskLevel.toLowerCase() === filterRisk)
    .sort((a, b) => {
      if (sortBy === 'createdAt') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      if (sortBy === 'riskScore') return b.riskScore - a.riskScore
      if (sortBy === 'url') return a.url.localeCompare(b.url)
      return 0
    })

  useEffect(() => {
    loadHistory()
    
    const token = Math.random().toString(36).substring(2) + Date.now().toString(36)
    setCsrfToken(token)
  }, [])

  
  const checkRateLimit = () => {
    const now = Date.now()
    const timeSinceLastAttempt = now - lastSendReportTime
    
    
    if (sendReportAttempts >= 3 && timeSinceLastAttempt < 60000) {
      const remainingTime = Math.ceil((60000 - timeSinceLastAttempt) / 1000)
      setSendReportMessage(`Terlalu banyak percobaan. Coba lagi dalam ${remainingTime} detik.`)
      return false
    }
    
    
    if (timeSinceLastAttempt > 60000) {
      setSendReportAttempts(0)
    }
    
    return true
  }

  const handleSendReport = (item: HistoryItem) => {
    setSelectedItem(item)
    setShowSendReportModal(true)
    setSendReportEmail("")
    setSendReportStatus("idle")
    setSendReportMessage("")
  }

  const sendReport = async () => {
    if (!selectedItem || !sendReportEmail.trim()) return

    
    if (!checkRateLimit()) {
      setSendReportStatus("error")
      return
    }

    setIsSendingReport(true)
    setSendReportStatus("idle")
    setSendReportMessage("")

    try {
      const response = await fetch("/api/send-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify({
          analysisId: selectedItem._id,
          email: sendReportEmail.trim(),
          csrfToken: csrfToken,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setSendReportStatus("success")
        setSendReportMessage("Laporan berhasil dikirim ke email Anda!")
        
        setSendReportAttempts(0)
        setLastSendReportTime(0)
        setTimeout(() => {
          setShowSendReportModal(false)
          setSendReportStatus("idle")
        }, 2000)
      } else {
        setSendReportStatus("error")
        setSendReportMessage(data.error || "Gagal mengirim laporan. Silakan coba lagi.")
        
        setSendReportAttempts(prev => prev + 1)
        setLastSendReportTime(Date.now())
      }
    } catch {
      setSendReportStatus("error")
      setSendReportMessage("Terjadi kesalahan. Silakan coba lagi.")
      
      setSendReportAttempts(prev => prev + 1)
      setLastSendReportTime(Date.now())
    } finally {
      setIsSendingReport(false)
    }
  }

  const closeSendReportModal = () => {
    setShowSendReportModal(false)
    setSelectedItem(null)
    setSendReportEmail("")
    setSendReportStatus("idle")
    setSendReportMessage("")
  }

  return (
    <div className="space-y-6">
            <div className="bg-theme-card border border-theme rounded-xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-theme flex items-center gap-3">
              <Shield className="w-5 h-5 text-accent-primary" />
              Analysis History
            </h2>
            <p className="text-theme-secondary mt-2 text-sm">View and manage your previous website analysis results</p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Button
              onClick={exportHistory}
              variant="outline"
              size="sm"
              className="inline-flex items-center justify-center px-3 py-2 bg-transparent text-theme border border-theme rounded-lg hover:bg-theme-surface hover:border-accent-primary hover:shadow-sm transition-all duration-200 text-sm"
            >
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button
              onClick={loadHistory}
              disabled={isLoadingHistory}
              variant="outline"
              size="sm"
              className="inline-flex items-center justify-center px-3 py-2 bg-transparent text-theme border border-theme rounded-lg hover:bg-theme-surface hover:border-accent-secondary hover:shadow-sm transition-all duration-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoadingHistory ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </div>

            <Card className="theme-card border border-theme rounded-xl shadow-sm">
        <CardContent className="p-4 sm:p-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-theme">
              <Search className="w-4 h-4 text-accent-primary" />
              <h3 className="text-sm font-semibold">Search & Filter</h3>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-theme-secondary w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search by URL, title, or summary..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-theme rounded-lg bg-theme-card text-theme focus:ring-2 focus:ring-accent-primary focus:border-accent-primary focus:outline-none transition-all duration-200 text-sm shadow-sm hover:border-accent-primary"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-theme-secondary w-4 h-4" />
                  <select
                    value={filterRisk}
                    onChange={(e) => setFilterRisk(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-theme rounded-lg bg-theme-card text-theme focus:ring-2 focus:ring-accent-primary focus:border-accent-primary focus:outline-none transition-all duration-200 appearance-none cursor-pointer shadow-sm text-sm hover:border-accent-primary"
                  >
                    <option value="all">All Risk Levels</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div className="relative">
                  <SortAsc className="absolute left-3 top-1/2 transform -translate-y-1/2 text-theme-secondary w-4 h-4" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-theme rounded-lg bg-theme-card text-theme focus:ring-2 focus:ring-accent-primary focus:border-accent-primary focus:outline-none transition-all duration-200 appearance-none cursor-pointer shadow-sm text-sm hover:border-accent-primary"
                  >
                    <option value="createdAt">Latest First</option>
                    <option value="riskScore">Highest Risk</option>
                    <option value="url">Alphabetical</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

            <Card className="theme-card border border-theme rounded-xl shadow-sm">
        <CardContent className="p-4 sm:p-5">
          {isLoadingHistory ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="w-5 h-5 animate-spin text-accent-primary" />
              <span className="ml-3 text-theme text-sm">Loading history...</span>
            </div>
          ) : filteredHistory.length > 0 ? (
            <div className="space-y-6">
              {filteredHistory.map((item) => (
                <div key={item._id} className="border border-theme rounded-xl p-4 sm:p-5 bg-theme-surface hover:border-accent-primary hover:bg-theme-card transition-all duration-200 hover:shadow-sm">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-4">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-base break-all text-theme mb-2">
                        {item.metadata?.title || item.url}
                      </h4>
                      <p className="text-theme-secondary text-xs font-mono mb-3 bg-theme-card px-2 py-1.5 rounded-md border border-theme break-all">{item.url}</p>
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="text-xs bg-accent-primary/10 text-accent-primary px-2 py-1 rounded-full font-mono border border-accent-primary">
                          ID: {getShortId(item._id)}
                        </span>
                        {item.language && (
                          <span className="text-xs bg-accent-secondary/10 text-accent-secondary px-2 py-1 rounded-full border border-accent-secondary">
                            {getLanguageName(item.language)}
                          </span>
                        )}
                        <span className="text-xs text-accent-secondary font-mono bg-accent-secondary/10 px-2 py-1 rounded-full border border-accent-secondary">
                          {getReportUrl(item._id)}
                        </span>
                      </div>
                    </div>
                    <Badge className={`${getRiskColor(item.riskLevel)} px-3 py-1.5 text-xs font-bold border self-start lg:self-auto shadow-sm`}>
                      {getRiskIcon(item.riskLevel)}
                      <span className="ml-2">{item.riskLevel.toUpperCase()}</span>
                    </Badge>
                  </div>
                  
                                    <div className="mb-4 p-3 bg-theme-card rounded-md border border-theme">
                    <p className="text-theme-secondary text-sm leading-relaxed">{item.summary}</p>
                  </div>

                                    <div className="flex flex-wrap gap-2 mb-4">
                    {item.categories.map((category, index) => (
                      <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-accent-primary/10 text-accent-primary border border-accent-primary hover:bg-accent-primary/20 transition-colors duration-200">
                        {category}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-sm mb-4 gap-2">
                    <span className="text-theme font-semibold">Risk Score: {item.riskScore}/100</span>
                    <span className="accent-primary font-semibold">{item.categories.length} threat categories</span>
                  </div>

                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between text-sm mb-4 p-3 bg-theme-card rounded-md border border-theme gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-accent-primary" />
                        <span className="text-theme-secondary">{new Date(item.createdAt).toLocaleDateString('id-ID')}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-accent-secondary" />
                        <span className="text-theme-secondary">{new Date(item.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <Link
                      href={getReportUrl(item._id)}
                      className="flex-1 inline-flex items-center justify-center px-4 py-2.5 bg-accent-primary text-white rounded-lg hover:bg-accent-primary/90 hover:shadow-md transition-all duration-200 font-medium text-sm"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Full Report
                    </Link>
                    <button
                      onClick={() => handleSendReport(item)}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-transparent text-theme border border-theme rounded-lg hover:bg-theme-surface hover:border-accent-primary hover:shadow-sm transition-all duration-200 font-medium text-sm"
                    >
                      <Mail className="w-4 h-4" />
                      <span className="hidden sm:inline">Send Report</span>
                      <span className="sm:hidden">Report</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-theme-secondary">
              <Database className="w-12 h-12 mx-auto mb-3 opacity-50 text-theme" />
              <h3 className="text-lg font-bold text-theme mb-2">No analysis history found</h3>
              <p className="text-sm">
                {searchTerm || filterRisk !== 'all' 
                  ? 'Try adjusting your search or filters'
                  : 'Start analyzing websites to build history'
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>

            {filteredHistory.length > 0 && (
        <div className="text-center text-base text-theme-secondary bg-theme-card border border-theme rounded-xl p-3 shadow-sm">
          <span className="font-semibold text-accent-primary">{filteredHistory.length}</span> of <span className="font-semibold text-theme">{history.length}</span> analysis reports
        </div>
      )}

            {showSendReportModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-theme-card border border-theme rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5">
                            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-accent-primary/20 rounded-lg flex items-center justify-center">
                    <Mail className="w-4 h-4 text-accent-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-theme">Kirim Laporan</h3>
                    <p className="text-xs text-theme-secondary">Kirim laporan analisis ke email Anda</p>
                  </div>
                </div>
                <button
                  onClick={closeSendReportModal}
                  className="p-1.5 hover:bg-theme-surface rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-theme" />
                </button>
              </div>

                            <div className="space-y-5">
                                <div className="p-3 bg-theme-surface rounded-lg border border-theme">
                  <h4 className="font-semibold text-theme mb-2 text-sm">Ringkasan Analisis</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-theme-secondary">URL:</span>
                      <span className="text-theme font-mono break-all">{selectedItem?.url}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-theme-secondary">Risk Level:</span>
                      <Badge className={`${getRiskColor(selectedItem?.riskLevel || '')} text-xs`}>
                        {selectedItem?.riskLevel?.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-theme-secondary">Risk Score:</span>
                      <span className="text-theme font-semibold">{selectedItem?.riskScore}/100</span>
                    </div>
                  </div>
                </div>

                                <div>
                  <label htmlFor="sendReportEmail" className="block text-sm font-medium text-theme mb-2">
                    Alamat Email
                  </label>
                  <input
                    type="email"
                    id="sendReportEmail"
                    value={sendReportEmail}
                    onChange={(e) => setSendReportEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-theme rounded-lg bg-theme-surface text-theme focus:ring-2 focus:ring-accent-primary focus:border-accent-primary focus:outline-none transition-all duration-200 text-sm hover:border-accent-primary"
                    placeholder="Masukkan alamat email Anda"
                    disabled={isSendingReport}
                  />
                  
                                    {sendReportAttempts > 0 && (
                    <div className="mt-2 text-xs text-theme-secondary">
                      <span className="text-accent-warning">⚠️</span> Attempts: {sendReportAttempts}/3 per minute
                      {sendReportAttempts >= 3 && (
                        <span className="ml-2 text-accent-danger">
                          (Wait {Math.ceil((60000 - (Date.now() - lastSendReportTime)) / 1000)}s)
                        </span>
                      )}
                    </div>
                  )}
                </div>

                                {sendReportStatus === "success" && (
                  <div className="p-3 bg-accent-success/10 border border-accent-success/20 rounded-lg">
                    <div className="flex items-center gap-2 text-accent-success">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">{sendReportMessage}</span>
                    </div>
                  </div>
                )}

                {sendReportStatus === "error" && (
                  <div className="p-3 bg-accent-danger/10 border border-accent-danger/20 rounded-lg">
                    <div className="flex items-center gap-2 text-accent-danger">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-sm font-medium">{sendReportMessage}</span>
                    </div>
                  </div>
                )}

                                <div className="flex gap-3 pt-3">
                  <button
                    onClick={closeSendReportModal}
                    className="flex-1 px-3 py-2 bg-transparent text-theme border border-theme rounded-lg hover:bg-theme-surface hover:border-accent-secondary transition-all duration-200 font-medium text-sm"
                    disabled={isSendingReport}
                  >
                    Batal
                  </button>
                  <button
                    onClick={sendReport}
                    disabled={isSendingReport || !sendReportEmail.trim()}
                    className="flex-1 px-3 py-2 bg-accent-primary text-white rounded-lg hover:bg-accent-primary/90 focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium text-sm flex items-center justify-center gap-2"
                  >
                    {isSendingReport ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Mengirim...</span>
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4" />
                        <span>Kirim Laporan</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 