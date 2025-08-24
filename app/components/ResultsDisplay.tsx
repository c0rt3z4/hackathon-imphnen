"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Shield, AlertTriangle, CheckCircle, XCircle, Brain, Eye } from "lucide-react"
import PostAnalysisActions from "./PostAnalysisActions"
import EnhancedAnalysisResults from "./EnhancedAnalysisResults"

interface AnalysisResult {
  _id?: string
  url: string
  language?: string
  riskLevel: "low" | "medium" | "high" | "critical"
  riskScore: number
  categories: string[]
  indicators: string[]
  summary: string
  timestamp: string
  cached?: boolean
  unliAnalysis?: {
    riskLevel: "low" | "medium" | "high" | "critical"
    riskScore: number
    categories: string[]
    indicators: string[]
    summary: string
    reasoning: string
    confidence: number
    aiModel: string
    processingTime: number
  }
}

interface ResultsDisplayProps {
  result: AnalysisResult
}

export default function ResultsDisplay({ result }: ResultsDisplayProps) {
  const [showEnhancedResults, setShowEnhancedResults] = useState(false)
  
  const getRiskColor = (level: string) => {
    switch (level) {
      case "low":
        return "bg-accent-success text-white"
      case "medium":
        return "bg-accent-warning text-white"
      case "high":
        return "bg-accent-warning text-white"
      case "critical":
        return "bg-accent-danger text-white"
      default:
        return "bg-gray-100 text-gray-800"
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

  const getLanguageName = (code?: string) => {
    if (!code) return ''
    switch (code) {
      case 'id': return '🇮🇩 Bahasa Indonesia'
      case 'en': return '🇺🇸 English'
      case 'ms': return '🇲🇾 Bahasa Melayu'
      default: return ''
    }
  }

  return (
    <>
      <Card className="theme-card">
      <CardHeader>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2 text-theme">
              <Brain className="w-5 h-5 accent-primary" />
              AI Analysis Results
              {result.cached && (
                <Badge variant="secondary" className="ml-2">
                  CACHED
                </Badge>
              )}
            </CardTitle>
            <div className="flex items-center gap-2 mt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowEnhancedResults(true)}
                className="border-theme text-theme hover:bg-theme-surface"
              >
                <Eye className="w-4 h-4 mr-2" />
                Enhanced Results
              </Button>
            </div>
            <CardDescription className="break-all text-theme-secondary">{result.url}</CardDescription>
            {result.language && (
              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm text-theme-secondary">Analysis Language:</span>
                <Badge variant="outline" className="text-xs">
                  {getLanguageName(result.language)}
                </Badge>
              </div>
            )}
          </div>
          <Badge className={`${getRiskColor(result.riskLevel)} px-4 py-2 text-sm font-bold`}>
            {getRiskIcon(result.riskLevel)}
            <span className="ml-2">{result.riskLevel.toUpperCase()}</span>
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
                <div>
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium text-theme">Threat Score</span>
            <span className="text-theme">{result.riskScore}/100</span>
          </div>
          <div className="w-full bg-theme-surface rounded-full h-3 border border-theme">
            <div
              className={`h-3 rounded-full transition-all duration-1000 ${
                result.riskScore >= 80
                  ? "bg-accent-danger"
                  : result.riskScore >= 60
                    ? "bg-accent-warning"
                    : result.riskScore >= 40
                      ? "bg-accent-warning"
                      : "bg-accent-success"
              }`}
              style={{ width: `${result.riskScore}%` }}
            />
          </div>
        </div>

                <div>
          <h4 className="font-medium mb-3 text-theme">Detected Categories</h4>
          {result.categories && result.categories.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {result.categories.map((category, index) => (
                <Badge key={index} variant="outline" className="border-theme text-theme">
                  {category}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-theme-secondary">No specific categories detected</p>
          )}
        </div>

                <div>
          <h4 className="font-medium mb-3 text-theme">Threat Indicators</h4>
          {result.indicators && result.indicators.length > 0 ? (
            <ul className="space-y-2">
              {result.indicators.map((indicator, index) => (
                <li key={index} className="flex items-start gap-3 text-sm">
                  <AlertTriangle className="w-4 h-4 accent-warning mt-0.5 flex-shrink-0" />
                  <span className="text-theme">{indicator}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-theme-secondary">No specific indicators detected</p>
          )}
        </div>

                <div>
          <h4 className="font-medium mb-3 text-theme">AI Analysis Summary</h4>
          <p className="text-sm text-theme-secondary leading-relaxed bg-theme-surface p-4 rounded-lg border border-theme">
            {result.summary}
          </p>
        </div>

                {result.unliAnalysis && (
          <div>
            <h4 className="font-medium mb-3 text-theme flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Unli.dev AI Analysis
            </h4>
            <div className="space-y-4 bg-theme-surface p-4 rounded-lg border border-theme">
                            <div className="flex items-center justify-between">
                <span className="text-sm text-theme-secondary">Risk Level:</span>
                <Badge className={`${getRiskColor(result.unliAnalysis.riskLevel)} px-3 py-1 text-xs`}>
                  {result.unliAnalysis.riskLevel.toUpperCase()}
                </Badge>
              </div>
              
                            <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-theme-secondary">Threat Score:</span>
                  <span className="text-sm text-theme">{result.unliAnalysis.riskScore}/100</span>
                </div>
                <div className="w-full bg-theme-surface rounded-full h-2 border border-theme">
                  <div
                    className={`h-2 rounded-full transition-all duration-1000 ${
                      result.unliAnalysis.riskScore >= 80
                        ? "bg-accent-danger"
                        : result.unliAnalysis.riskScore >= 60
                          ? "bg-accent-warning"
                          : result.unliAnalysis.riskScore >= 40
                            ? "bg-accent-warning"
                            : "bg-accent-success"
                    }`}
                    style={{ width: `${result.unliAnalysis.riskScore}%` }}
                  />
                </div>
              </div>
              
                            <div className="flex items-center justify-between">
                <span className="text-sm text-theme-secondary">AI Confidence:</span>
                <Badge variant="outline" className="text-xs">
                  {(result.unliAnalysis.confidence * 100).toFixed(0)}%
                </Badge>
              </div>
              
                            {result.unliAnalysis.categories && result.unliAnalysis.categories.length > 0 && (
                <div>
                  <span className="text-sm text-theme-secondary block mb-2">Detected Categories:</span>
                  <div className="flex flex-wrap gap-1">
                    {result.unliAnalysis.categories.map((category, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {category}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
                            <div>
                <span className="text-sm text-theme-secondary block mb-2">Analysis Summary:</span>
                <p className="text-xs text-theme-secondary leading-relaxed">
                  {result.unliAnalysis.summary}
                </p>
              </div>
              
                            <div className="flex items-center justify-between text-xs text-theme-secondary">
                <span>Model: {result.unliAnalysis.aiModel}</span>
                <span>Processing: {result.unliAnalysis.processingTime}ms</span>
              </div>
            </div>
          </div>
        )}

                <PostAnalysisActions
          analysisId={result._id}
          url={result.url}
          riskLevel={result.riskLevel}
          riskScore={result.riskScore}
        />

                <div className="text-sm text-theme-secondary pt-4 border-t border-theme">
          Analysis completed at {new Date(result.timestamp).toLocaleString("id-ID")}
        </div>
      </CardContent>
    </Card>

            <EnhancedAnalysisResults
        isOpen={showEnhancedResults}
        onClose={() => setShowEnhancedResults(false)}
        analysisData={{
          _id: result._id || '',
          url: result.url,
          riskLevel: result.riskLevel,
          riskScore: result.riskScore,
          lunosAnalysis: {
            riskLevel: result.riskLevel,
            confidence: 85,
            summary: result.summary
          },
          mlAnalysis: {
            behavioralScore: result.riskScore,
            imageScore: result.riskScore
          },
          unliAnalysis: result.unliAnalysis,
          whoisData: undefined,
          performance: undefined,
          timestamp: result.timestamp
        }}
      />
    </>
  )
} 