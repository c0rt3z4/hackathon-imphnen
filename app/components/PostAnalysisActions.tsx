'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FileText, ExternalLink, Share2, Download } from 'lucide-react'
import Link from 'next/link'

interface PostAnalysisActionsProps {
  analysisId?: string
  url: string
  riskLevel: string
  riskScore: number
}

export default function PostAnalysisActions({ 
  analysisId, 
  url, 
  riskLevel, 
  riskScore 
}: PostAnalysisActionsProps) {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600'
      case 'medium': return 'text-yellow-600'
      case 'high': return 'text-orange-600'
      case 'critical': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getRiskEmoji = (level: string) => {
    switch (level) {
      case 'low': return '✅'
      case 'medium': return '⚠️'
      case 'high': return '🚨'
      case 'critical': return '💀'
      default: return '❓'
    }
  }

  return (
    <Card className="theme-card border border-theme shadow-lg">
      <CardContent className="p-6">
        <div className="text-center mb-6">
          <h3 className="text-xl font-bold text-theme mb-2">
            Analisis Selesai! 🎉
          </h3>
          <p className="text-theme-secondary mb-4">
            Website <span className="font-mono text-sm bg-theme-surface px-2 py-1 rounded border border-theme">{url}</span> telah dianalisis
          </p>
          
          <div className="inline-flex items-center gap-2 bg-theme-surface px-4 py-2 rounded-full shadow-sm border border-theme">
            <span className="text-2xl">{getRiskEmoji(riskLevel)}</span>
            <span className={`font-bold ${getRiskColor(riskLevel)}`}>
              Risk Level: {riskLevel.toUpperCase()}
            </span>
            <span className="text-theme-secondary">({riskScore}/100)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {analysisId && (
            <Link href={`/report/${analysisId}`}>
              <Button className="w-full h-12 bg-accent-primary hover:bg-accent-secondary text-white shadow-lg">
                <FileText className="w-5 h-5 mr-2" />
                Lihat Full Report
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          )}
          
          <Link href={`/report/${analysisId || 'latest'}`}>
            <Button variant="outline" className="w-full h-12 border-theme text-theme hover:bg-theme-surface shadow-lg">
              <FileText className="w-5 h-5 mr-2" />
              View Report
              <ExternalLink className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            className="border-theme text-theme hover:bg-theme-surface"
            onClick={() => navigator.share && navigator.share({
              title: 'Website Security Analysis',
              text: `Website ${url} analyzed with risk level: ${riskLevel.toUpperCase()} (${riskScore}/100)`,
              url: window.location.href
            })}
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
          
          <Button 
            variant="outline" 
            size="sm" 
            className="border-theme text-theme hover:bg-theme-surface"
            onClick={() => {
              const data = `Website: ${url}\nRisk Level: ${riskLevel.toUpperCase()}\nRisk Score: ${riskScore}/100\nAnalyzed at: ${new Date().toLocaleString('id-ID')}`
              const blob = new Blob([data], { type: 'text/plain' })
              const downloadUrl = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = downloadUrl
              a.download = `security-analysis-${Date.now()}.txt`
              a.click()
            }}
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          
          <Link href="/">
            <Button 
              variant="outline" 
              size="sm" 
              className="border-theme text-theme hover:bg-theme-surface w-full"
            >
              <FileText className="w-4 h-4 mr-2" />
              New Analysis
            </Button>
          </Link>
        </div>

        <div className="mt-4 text-center">
          <p className="text-xs text-theme-secondary">
            💡 Tips: Gunakan tombol "View Report" untuk melihat laporan lengkap analisis ini
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
