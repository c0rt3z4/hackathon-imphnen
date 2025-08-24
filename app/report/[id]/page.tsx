"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Eye, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Shield, 
  Code, 
  Globe, 
  Calendar, 
  Lock, 
  ExternalLink, 
  Copy, 
  FileText,
  BarChart3,
  Bug,
  AlertCircle,
  Zap,
  Database,
  Network,
  Key,
  Clock,
  Globe2
} from "lucide-react"
import Link from "next/link"
import Header from "../../components/Header"
import SendReportButton from "../../components/SendReportButton"

interface ReportData {
  _id: string
  url: string
  language?: string
  riskLevel: string
  riskScore: number
  categories: string[]
  indicators: string[]
  summary: string
  reasoning?: string
  timestamp: string
  createdAt: string
  metadata?: {
    title?: string
    description?: string
    language?: string
    keywords?: string[]
    author?: string
    robots?: string
    viewport?: string
  }
  performance?: {
    totalTime?: number
    crawlTime?: number
    aiTime?: number
  }
  security?: {
    ssl?: boolean
    httpHeaders?: Record<string, string>
    cookies?: string[]
    redirects?: string[]
    externalLinks?: string[]
    scripts?: string[]
    iframes?: string[]
  }
  threats?: {
    phishing?: boolean
    malware?: boolean
    scam?: boolean
    gambling?: boolean
    adult?: boolean
    violence?: boolean
    drugs?: boolean
    terrorism?: boolean
    fraud?: boolean
    spam?: boolean
  }
  technical?: {
    server?: string
    framework?: string
    cms?: string
    hosting?: string
    ip?: string
    country?: string
    asn?: string
    domainAge?: number
    sslIssuer?: string
    sslExpiry?: string
    registrar?: string
    creationDate?: string
    expirationDate?: string
    updatedDate?: string
    nameServers?: string[]
    domainStatus?: string[]
    whoisServer?: string
    dnssec?: string
  }
}

export default function ReportPage() {
  const params = useParams()
  const [report, setReport] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (params.id) {
      fetchReport(params.id as string)
    }
  }, [params.id])

  const fetchReport = async (id: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/history/search?id=${id}`)
      
      if (response.ok) {
        const data = await response.json()
        if (data.found) {
          setReport(data.data)
        } else {
          setError("Report not found")
        }
      } else {
        setError("Failed to fetch report")
      }
    } catch {
      setError("Error loading report")
    } finally {
      setLoading(false)
    }
  }

  const getShortId = (id: string) => {
    return id.substring(0, 8)
  }

  const getRiskColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'critical': return 'bg-accent-danger text-white border-accent-danger'
      case 'high': return 'bg-accent-danger text-white border-accent-danger'
      case 'medium': return 'bg-accent-warning text-white border-accent-warning'
      case 'low': return 'bg-accent-success text-white border-accent-success'
      default: return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const getRiskIcon = (level: string) => {
    switch (level.toLowerCase()) {
      case 'critical': return <XCircle className="w-4 h-4" />
      case 'high': return <AlertTriangle className="w-4 h-4" />
      case 'medium': return <AlertTriangle className="w-4 h-4" />
      case 'low': return <CheckCircle className="w-4 h-4" />
      default: return <Eye className="w-4 h-4" />
    }
  }

  const getThreatIcon = (threatType: string) => {
    switch (threatType.toLowerCase()) {
      case 'phishing': return <Key className="w-4 h-4" />
      case 'malware': return <Bug className="w-4 h-4" />
      case 'scam': return <AlertCircle className="w-4 h-4" />
      case 'gambling': return <BarChart3 className="w-4 h-4" />
      case 'adult': return <AlertTriangle className="w-4 h-4" />
      case 'violence': return <AlertTriangle className="w-4 h-4" />
      case 'drugs': return <AlertTriangle className="w-4 h-4" />
      case 'terrorism': return <AlertTriangle className="w-4 h-4" />
      case 'fraud': return <AlertCircle className="w-4 h-4" />
      case 'spam': return <AlertTriangle className="w-4 h-4" />
      default: return <AlertTriangle className="w-4 h-4" />
    }
  }



  const getLanguageName = (code?: string) => {
    if (!code) return 'Unknown'
    switch (code) {
      case 'id': return '🇮🇩 Bahasa Indonesia'
      case 'en': return '🇺🇸 English'
      case 'ms': return '🇲🇾 Bahasa Melayu'
      default: return 'Unknown'
    }
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return 'Invalid Date'
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      
    } catch (err) {
      console.error('Failed to copy: ', err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-theme text-theme">
        <Header />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-accent-primary mx-auto mb-4"></div>
            <p className="text-xl text-theme-secondary">Loading report...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-theme text-theme">
        <Header />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <XCircle className="w-16 h-16 text-accent-danger mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-theme mb-2">Report Not Found</h1>
            <p className="text-theme-secondary mb-4">{error}</p>
            <Link href="/">
              <Button className="bg-accent-primary hover:bg-accent-primary/90">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-theme text-theme">
      <Header />
      
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
                <div className="bg-theme-card border border-theme rounded-xl p-4 sm:p-6 shadow-lg">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
                <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-accent-primary" />
                <h1 className="text-xl sm:text-2xl font-bold text-theme">Security Analysis Report</h1>
                <Badge className={`${getRiskColor(report.riskLevel)} px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold self-start sm:self-auto`}>
                  {getRiskIcon(report.riskLevel)}
                  <span className="ml-2">{report.riskLevel.toUpperCase()}</span>
                </Badge>
              </div>
              <p className="text-theme-secondary break-all text-base sm:text-lg">{report.url}</p>
              {report.language && (
                <div className="flex items-center gap-2 mt-2">
                  <Globe className="w-4 h-4 text-theme-secondary" />
                  <span className="text-sm text-theme-secondary">Analysis Language: {getLanguageName(report.language)}</span>
                </div>
              )}
            </div>
            <div className="flex flex-row gap-3 w-full sm:w-auto">
                             <Button
                 variant="outline"
                 onClick={() => copyToClipboard(report.url)}
                 className="border-theme text-theme hover:bg-theme-surface flex-1 sm:flex-none h-10 px-4"
               >
                 <Copy className="w-4 h-4 mr-2" />
                 Copy URL
               </Button>
              <div className="flex-1 sm:flex-none">
                <SendReportButton analysisData={{
                id: report._id,
                url: report.url,
                riskLevel: report.riskLevel,
                riskScore: report.riskScore,
                summary: report.summary
                              }} />
              </div>
            </div>
          </div>
        </div>

                <div className="bg-theme-card border border-theme rounded-xl p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm">
              <span className="text-theme-secondary">Report ID:</span>
              <span className="font-mono text-sm font-semibold text-accent-primary bg-accent-primary/20 px-2 sm:px-3 py-1 rounded border border-accent-primary">
                {getShortId(report._id)}
              </span>
              <span className="hidden sm:inline text-theme-secondary">•</span>
              <span className="text-theme-secondary">URL:</span>
              <span className="font-mono text-xs sm:text-sm text-theme break-all">{report.url}</span>
              {report.language && (
                <>
                  <span className="hidden sm:inline text-theme-secondary">•</span>
                  <span className="text-theme-secondary">Language:</span>
                  <span className="text-sm text-theme">{getLanguageName(report.language)}</span>
                </>
              )}
            </div>
                         <Link
               href="/"
               className="inline-flex items-center justify-center px-4 py-2 border border-theme rounded-lg text-sm font-medium text-theme bg-theme-surface hover:bg-theme-card transition-colors duration-200 h-10"
             >
              <Calendar className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2 space-y-4 sm:space-y-6">
                        <div className="bg-theme-card border border-theme rounded-xl shadow-lg">
              <div className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-5 h-5 text-accent-primary" />
                  <h2 className="text-xl font-semibold text-theme">Risk Assessment</h2>
                </div>
                
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-theme-secondary">Threat Score</span>
                    <span className="text-2xl font-bold text-theme">{report.riskScore}/100</span>
                  </div>
                  <div className="w-full bg-theme-surface rounded-full h-3 border border-theme">
                    <div 
                      className={`h-3 rounded-full transition-all duration-500 ${
                        report.riskScore >= 80 ? 'bg-accent-danger' :
                        report.riskScore >= 60 ? 'bg-accent-warning' :
                        report.riskScore >= 40 ? 'bg-accent-warning' : 'bg-accent-success'
                      }`}
                      style={{ width: `${report.riskScore}%` }}
                    ></div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-theme-surface rounded-lg border border-theme">
                    <h3 className="font-medium text-theme mb-2">Analysis Summary</h3>
                    <p className="text-theme-secondary text-sm leading-relaxed">{report.summary}</p>
                  </div>
                  
                  {report.reasoning && (
                    <div className="p-4 bg-accent-primary/10 border border-accent-primary/20 rounded-lg">
                      <h3 className="font-medium text-accent-primary mb-2">Assessment Reasoning</h3>
                      <p className="text-accent-primary/80 text-sm">{report.reasoning}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

                        <div className="bg-theme-card border border-theme rounded-xl shadow-lg">
              <div className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Bug className="w-5 h-5 text-accent-danger" />
                  <h2 className="text-xl font-semibold text-theme">Threat Analysis</h2>
                </div>
                
                {report.threats ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.entries(report.threats).map(([threatType, isDetected]) => (
                      <div key={threatType} className={`p-4 rounded-lg border ${
                        isDetected 
                          ? 'bg-accent-danger/10 border-accent-danger/20 text-accent-danger' 
                          : 'bg-accent-success/10 border-accent-success/20 text-accent-success'
                      }`}>
                        <div className="flex items-center gap-3">
                          {getThreatIcon(threatType)}
                          <div>
                            <h3 className="font-medium capitalize">{threatType}</h3>
                            <p className="text-sm opacity-80">
                              {isDetected ? 'Detected' : 'Not Detected'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-theme-secondary">Threat analysis data not available</p>
                )}
              </div>
            </div>

                        <div className="bg-theme-card border border-theme rounded-xl shadow-lg">
              <div className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Lock className="w-5 h-5 text-accent-warning" />
                  <h2 className="text-xl font-semibold text-theme">Security Analysis</h2>
                </div>
                
                {report.security ? (
                  <div className="space-y-6">
                                        <div className="p-4 bg-theme-surface rounded-lg border border-theme">
                      <h3 className="font-medium text-theme mb-3">SSL/TLS Security</h3>
                      <div className="flex items-center gap-2">
                        <Lock className={`w-5 h-5 ${report.security.ssl ? 'text-green-600' : 'text-red-600'}`} />
                        <span className={report.security.ssl ? 'text-green-600' : 'text-red-600'}>
                          {report.security.ssl ? 'SSL Enabled' : 'SSL Not Enabled'}
                        </span>
                      </div>
                    </div>

                                        {report.security?.externalLinks && Array.isArray(report.security.externalLinks) && report.security.externalLinks.length > 0 && (
                      <div className="p-4 bg-theme-surface rounded-lg border border-theme">
                        <h3 className="font-medium text-theme mb-3">External Links ({report.security.externalLinks.length})</h3>
                        <div className="space-y-1">
                          {report.security.externalLinks.slice(0, 5).map((link, index) => (
                            <div key={index} className="text-sm text-theme-secondary font-mono break-all">
                              <ExternalLink className="w-3 h-3 inline mr-2" />
                              {link}
                            </div>
                          ))}
                          {report.security.externalLinks.length > 5 && (
                            <p className="text-xs text-theme-secondary mt-2">
                              +{report.security.externalLinks.length - 5} more external links
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                                        {report.security?.scripts && Array.isArray(report.security.scripts) && report.security.scripts.length > 0 && (
                      <div className="p-4 bg-theme-surface rounded-lg border border-theme">
                        <h3 className="font-medium text-theme mb-3">Scripts Loaded ({report.security.scripts.length})</h3>
                        <div className="space-y-1">
                          {report.security.scripts.slice(0, 5).map((script, index) => (
                            <div key={index} className="text-sm text-theme-secondary font-mono break-all">
                              <Code className="w-3 h-3 inline mr-2" />
                              {script}
                            </div>
                          ))}
                          {report.security.scripts.length > 5 && (
                            <p className="text-xs text-theme-secondary mt-2">
                              +{report.security.scripts.length - 5} more scripts
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                                        {report.security?.iframes && Array.isArray(report.security.iframes) && report.security.iframes.length > 0 && (
                      <div className="p-4 bg-theme-surface rounded-lg border border-theme">
                        <h3 className="font-medium text-theme mb-3">Iframes Detected ({report.security.iframes.length})</h3>
                        <div className="space-y-1">
                          {report.security.iframes.slice(0, 3).map((iframe, index) => (
                            <div key={index} className="text-sm text-theme-secondary font-mono break-all">
                              <ExternalLink className="w-3 h-3 inline mr-2" />
                              {iframe}
                            </div>
                          ))}
                          {report.security.iframes.length > 3 && (
                            <p className="text-xs text-theme-secondary mt-2">
                              +{report.security.iframes.length - 3} more iframes
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-theme-secondary">Security analysis data not available</p>
                )}
              </div>
            </div>

                        {(report.technical?.registrar || report.technical?.creationDate || report.technical?.expirationDate || report.technical?.nameServers) && (
              <div className="bg-theme-card border border-theme rounded-xl shadow-lg">
                <div className="p-4 sm:p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Globe2 className="w-5 h-5 text-accent-primary" />
                    <h2 className="text-xl font-semibold text-theme">WHOIS Information</h2>
                  </div>
                  
                  <div className="space-y-6">
                    {(report.technical.registrar || report.technical.creationDate || report.technical.expirationDate || report.technical.updatedDate || report.technical.whoisServer || report.technical.dnssec) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {report.technical.registrar && (
                          <div>
                            <span className="text-sm text-theme-secondary">Registrar:</span>
                            <p className="text-sm text-theme font-medium">{report.technical.registrar}</p>
                          </div>
                        )}
                        {report.technical.creationDate && (
                          <div>
                            <span className="text-sm text-theme-secondary">Creation Date:</span>
                            <p className="text-sm text-theme font-medium">{report.technical.creationDate}</p>
                          </div>
                        )}
                        {report.technical.expirationDate && (
                          <div>
                            <span className="text-sm text-theme-secondary">Expiration Date:</span>
                            <p className="text-sm text-theme font-medium">{report.technical.expirationDate}</p>
                          </div>
                        )}
                        {report.technical.updatedDate && (
                          <div>
                            <span className="text-sm text-theme-secondary">Last Updated:</span>
                            <p className="text-sm text-theme font-medium">{report.technical.updatedDate}</p>
                          </div>
                        )}
                        {report.technical.whoisServer && (
                          <div>
                            <span className="text-sm text-theme-secondary">WHOIS Server:</span>
                            <p className="text-sm text-theme font-medium">{report.technical.whoisServer}</p>
                          </div>
                        )}
                        {report.technical.dnssec && (
                          <div>
                            <span className="text-sm text-theme-secondary">DNSSEC:</span>
                            <p className="text-sm text-theme font-medium">{report.technical.dnssec}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {report.technical?.nameServers && Array.isArray(report.technical.nameServers) && report.technical.nameServers.length > 0 && (
                      <div>
                        <span className="text-sm text-theme-secondary">Name Servers:</span>
                        <div className="mt-2 space-y-1">
                          {report.technical.nameServers.map((ns, index) => (
                            <div key={index} className="text-sm text-theme font-mono bg-theme-card px-3 py-1 rounded border border-theme">
                              <Database className="w-3 h-3 inline mr-2" />
                              {ns}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {report.technical?.domainStatus && Array.isArray(report.technical.domainStatus) && report.technical.domainStatus.length > 0 && (
                      <div>
                        <span className="text-sm text-theme-secondary">Domain Status:</span>
                        <div className="mt-2 space-y-1">
                          {report.technical.domainStatus.map((status, index) => (
                            <div key={index} className="text-sm text-theme-secondary bg-theme-card px-3 py-1 rounded border border-theme">
                              <Network className="w-3 h-3 inline mr-2" />
                              {status}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

                        {report.performance && (
              <div className="bg-theme-card border border-theme rounded-xl shadow-lg">
                <div className="p-4 sm:p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Zap className="w-5 h-5 text-accent-warning" />
                    <h2 className="text-xl font-semibold text-theme">Performance Metrics</h2>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-theme-surface rounded-lg border border-theme text-center">
                      <h3 className="font-medium text-theme mb-2">Total Time</h3>
                      <p className="text-2xl font-bold text-accent-primary">{report.performance.totalTime}ms</p>
                    </div>
                    <div className="p-4 bg-theme-surface rounded-lg border border-theme text-center">
                      <h3 className="font-medium text-theme mb-2">Crawl Time</h3>
                      <p className="text-2xl font-bold text-accent-secondary">{report.performance.crawlTime}ms</p>
                    </div>
                    <div className="p-4 bg-theme-surface rounded-lg border border-theme text-center">
                      <h3 className="font-medium text-theme mb-2">AI Analysis</h3>
                      <p className="text-2xl font-bold text-accent-warning">{report.performance.aiTime}ms</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

                    <div className="space-y-4 sm:space-y-6">
                        <div className="bg-theme-card border border-theme rounded-xl shadow-lg">
              <div className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Globe className="w-5 h-5 text-accent-primary" />
                  <h3 className="text-lg font-semibold text-theme">Website Information</h3>
                </div>
                
                <div className="space-y-4">
                  {report.metadata?.title && (
                    <div>
                      <div className="text-sm text-theme-secondary mb-1">Title</div>
                      <p className="text-sm text-theme font-medium">{report.metadata.title}</p>
                    </div>
                  )}
                  
                  {report.metadata?.description && (
                    <div>
                      <div className="text-sm text-theme-secondary mb-1">Description</div>
                      <p className="text-sm text-theme">{report.metadata.description}</p>
                    </div>
                  )}
                  
                  {report.metadata?.language && (
                    <div>
                      <div className="text-sm text-theme-secondary mb-1">Language</div>
                      <p className="text-sm text-theme">{getLanguageName(report.metadata.language)}</p>
                    </div>
                  )}
                  
                  {report.metadata?.keywords && Array.isArray(report.metadata.keywords) && report.metadata.keywords.length > 0 && (
                    <div>
                      <div className="text-sm text-theme-secondary mb-1">Keywords</div>
                      <div className="flex flex-wrap gap-1">
                        {report.metadata.keywords.slice(0, 5).map((keyword, index) => (
                          <span key={index} className="text-xs bg-accent-primary/10 text-accent-primary px-2 py-1 rounded border border-accent-primary/30">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {report.metadata?.author && (
                    <div>
                      <div className="text-sm text-theme-secondary mb-1">Author</div>
                      <p className="text-sm text-theme">{report.metadata.author}</p>
                    </div>
                  )}
                  
                  {report.metadata?.robots && (
                    <div>
                      <div className="text-sm text-theme-secondary mb-1">Robots</div>
                      <p className="text-sm text-theme">{report.metadata.robots}</p>
                    </div>
                  )}
                  
                  {report.metadata?.viewport && (
                    <div>
                      <div className="text-sm text-theme-secondary mb-1">Viewport</div>
                      <p className="text-sm text-theme">{report.metadata.viewport}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

                        <div className="bg-theme-card border border-theme rounded-xl shadow-lg">
              <div className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="w-5 h-5 text-accent-secondary" />
                  <h3 className="text-lg font-semibold text-theme">Analysis Details</h3>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-theme-secondary mb-1">Analysis Date</div>
                    <p className="text-sm text-theme">{formatDate(report.timestamp)}</p>
                  </div>
                  
                  <div>
                    <div className="text-sm text-theme-secondary mb-1">Created</div>
                    <p className="text-sm text-theme">{formatDate(report.createdAt)}</p>
                  </div>
                  
                  <div>
                    <div className="text-sm text-theme-secondary mb-1">Risk Level</div>
                    <Badge className={`${getRiskColor(report.riskLevel)} text-xs`}>
                      {getRiskIcon(report.riskLevel)}
                      <span className="ml-1">{report.riskLevel.toUpperCase()}</span>
                    </Badge>
                  </div>
                  
                  <div>
                    <div className="text-sm text-theme-secondary mb-1">Risk Score</div>
                    <p className="text-2xl font-bold text-theme">{report.riskScore}/100</p>
                  </div>
                </div>
              </div>
            </div>

                        {report.categories && Array.isArray(report.categories) && report.categories.length > 0 && (
              <div className="bg-theme-card border border-theme rounded-xl shadow-lg">
                <div className="p-4 sm:p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-5 h-5 text-accent-danger" />
                    <h3 className="text-lg font-semibold text-theme">Threat Categories</h3>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {report.categories.map((category, index) => (
                      <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-accent-danger/20 text-accent-danger border border-accent-danger">
                        {category}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

                        {report.indicators && Array.isArray(report.indicators) && report.indicators.length > 0 && (
              <div className="bg-theme-card border border-theme rounded-xl shadow-lg">
                <div className="p-4 sm:p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Shield className="w-5 h-5 text-accent-warning" />
                    <h3 className="text-lg font-semibold text-theme">Security Indicators</h3>
                  </div>
                  
                  <div className="space-y-3">
                    {report.indicators.map((indicator, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-accent-danger rounded-full mt-2 flex-shrink-0"></div>
                        <p className="text-sm text-theme-secondary">{indicator}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
} 