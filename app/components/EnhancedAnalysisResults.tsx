'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  X, 
  ExternalLink, 
  Shield, 
  AlertTriangle, 
  FileText,
  Globe,
  Calendar,
  User,
  Server
} from 'lucide-react'
import Link from 'next/link'

interface AIAnalysis {
  riskLevel: string
  confidence: number
  summary: string
}

interface MLAnalysis {
  behavioralScore?: number
  imageScore?: number
}

interface WHOISData {
  registrar?: string
  creation_date?: string
  expiration_date?: string
  status?: string
}

interface Performance {
  totalTime?: number
  crawlTime?: number
  aiTime?: number
  unliTime?: number
}

interface EnhancedAnalysisResultsProps {
  isOpen: boolean
  onClose: () => void
  analysisData: {
    _id: string
    url: string
    riskLevel: string
    riskScore: number
    lunosAnalysis?: AIAnalysis
    mlAnalysis?: MLAnalysis
    unliAnalysis?: AIAnalysis
    whoisData?: WHOISData
    performance?: Performance
    timestamp?: string
  }
}

export default function EnhancedAnalysisResults({ 
  isOpen, 
  onClose, 
  analysisData 
}: EnhancedAnalysisResultsProps) {
  if (!isOpen) return null

  const getRiskColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'low': return 'text-green-500'
      case 'medium': return 'text-yellow-500'
      case 'high': return 'text-orange-500'
      case 'critical': return 'text-red-500'
      default: return 'text-gray-500'
    }
  }

  const getRiskBgColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'low': return 'bg-green-100 dark:bg-green-900/20'
      case 'medium': return 'bg-yellow-100 dark:bg-yellow-900/20'
      case 'high': return 'bg-orange-100 dark:bg-orange-900/20'
      case 'critical': return 'bg-red-100 dark:bg-red-900/20'
      default: return 'bg-gray-100 dark:bg-gray-900/20'
    }
  }

  const getRiskEmoji = (level: string) => {
    switch (level.toLowerCase()) {
      case 'low': return '🟢'
      case 'medium': return '🟡'
      case 'high': return '🟠'
      case 'critical': return '🔴'
      default: return '⚪'
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto theme-card border border-theme shadow-2xl">
        <CardHeader className="border-b border-theme">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-theme flex items-center gap-2">
              <Shield className="w-6 h-6" />
              Enhanced Analysis Results
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-theme-secondary hover:text-theme hover:bg-theme-surface"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
                    <div className="text-center p-6 bg-theme-surface rounded-lg border border-theme">
            <h3 className="text-xl md:text-2xl font-bold text-theme mb-4 break-all">
              {analysisData.url}
            </h3>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 mb-6">
              <span className="text-3xl sm:text-4xl">{getRiskEmoji(analysisData.riskLevel)}</span>
              <div className="text-center sm:text-left">
                <div className={`text-xl sm:text-2xl font-bold ${getRiskColor(analysisData.riskLevel)} mb-1`}>
                  {analysisData.riskLevel.toUpperCase()}
                </div>
                <div className="text-theme-secondary text-sm sm:text-base">
                  Risk Score: {analysisData.riskScore}/100
                </div>
              </div>
            </div>
            
                        <div className="flex justify-center">
              <Link href={`/report/${analysisData._id}`}>
                <Button className="bg-accent-primary hover:bg-accent-secondary text-white shadow-lg px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base transition-all duration-200 hover:scale-105">
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                  View Full Report
                  <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                        {analysisData.lunosAnalysis && (
              <Card className="theme-card border border-theme">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-theme flex items-center gap-2">
                    <Shield className="w-5 h-5 text-blue-500" />
                    Lunos AI
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge className={`${getRiskBgColor(analysisData.lunosAnalysis.riskLevel)} ${getRiskColor(analysisData.lunosAnalysis.riskLevel)}`}>
                      {analysisData.lunosAnalysis.riskLevel}
                    </Badge>
                    <span className="text-theme-secondary text-sm">
                      {analysisData.lunosAnalysis.confidence}% confidence
                    </span>
                  </div>
                  <p className="text-theme-secondary text-sm">
                    {analysisData.lunosAnalysis.summary}
                  </p>
                </CardContent>
              </Card>
            )}

                        {analysisData.mlAnalysis && (
              <Card className="theme-card border border-theme">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-theme flex items-center gap-2">
                    <Server className="w-5 h-5 text-green-500" />
                    ML Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    {analysisData.mlAnalysis.behavioralScore && (
                      <div className="flex justify-between text-sm">
                        <span className="text-theme-secondary">Behavioral:</span>
                        <span className="text-theme">{analysisData.mlAnalysis.behavioralScore}/100</span>
                      </div>
                    )}
                    {analysisData.mlAnalysis.imageScore && (
                      <div className="flex justify-between text-sm">
                        <span className="text-theme-secondary">Image:</span>
                        <span className="text-theme">{analysisData.mlAnalysis.imageScore}/100</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

                        {analysisData.unliAnalysis && (
              <Card className="theme-card border border-theme">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-theme flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-purple-500" />
                    Unli.dev AI
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge className={`${getRiskBgColor(analysisData.unliAnalysis.riskLevel)} ${getRiskColor(analysisData.unliAnalysis.riskLevel)}`}>
                      {analysisData.unliAnalysis.riskLevel}
                    </Badge>
                    <span className="text-theme-secondary text-sm">
                      {analysisData.unliAnalysis.confidence}% confidence
                    </span>
                  </div>
                  <p className="text-theme-secondary text-sm">
                    {analysisData.unliAnalysis.summary}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

                    {analysisData.whoisData && (
            <Card className="theme-card border border-theme">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-theme flex items-center gap-2">
                  <Globe className="w-5 h-5 text-blue-500" />
                  Domain Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="w-4 h-4 text-theme-secondary" />
                      <span className="text-theme-secondary">Registrar:</span>
                      <span className="text-theme">{analysisData.whoisData.registrar || 'Unknown'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-theme-secondary" />
                      <span className="text-theme-secondary">Created:</span>
                      <span className="text-theme">{analysisData.whoisData.creation_date || 'Unknown'}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-theme-secondary" />
                      <span className="text-theme-secondary">Expires:</span>
                      <span className="text-theme">{analysisData.whoisData.expiration_date || 'Unknown'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Server className="w-4 h-4 text-theme-secondary" />
                      <span className="text-theme-secondary">Status:</span>
                      <span className="text-theme">{analysisData.whoisData.status || 'Unknown'}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

                    {analysisData.performance && (
            <Card className="theme-card border border-theme">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-theme flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-500" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                  {analysisData.performance.totalTime && (
                    <div className="text-center">
                      <div className="text-2xl font-bold text-theme">
                        {analysisData.performance.totalTime}ms
                      </div>
                      <div className="text-theme-secondary text-sm">Total Time</div>
                    </div>
                  )}
                  {analysisData.performance.crawlTime && (
                    <div className="text-center">
                      <div className="text-2xl font-bold text-theme">
                        {analysisData.performance.crawlTime}ms
                      </div>
                      <div className="text-theme-secondary text-sm">Crawl Time</div>
                    </div>
                  )}
                  {analysisData.performance.aiTime && (
                    <div className="text-center">
                      <div className="text-2xl font-bold text-theme">
                        {analysisData.performance.aiTime}ms
                      </div>
                      <div className="text-theme-secondary text-sm">AI Time</div>
                    </div>
                  )}
                  {analysisData.performance.unliTime && (
                    <div className="text-center">
                      <div className="text-2xl font-bold text-theme">
                        {analysisData.performance.unliTime}ms
                      </div>
                      <div className="text-theme-secondary text-sm">Unli Time</div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

                    <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4 border-t border-theme">
            <Link href={`/report/${analysisData._id}`}>
              <Button className="w-full sm:w-auto bg-accent-primary hover:bg-accent-secondary text-white transition-all duration-200 hover:scale-105">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                View Full Report
              </Button>
            </Link>
            <Button 
              variant="outline" 
              onClick={onClose}
              className="w-full sm:w-auto border-theme text-theme hover:bg-theme-surface transition-all duration-200"
            >
              Close
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 