"use client"

import { useState, useEffect } from "react"
import Header from "./components/Header"
import CheckTab from "./components/CheckTab"
import HistoryTab from "./components/HistoryTab"
import InfoTab from "./components/InfoTab"
import TabNavigation from "./components/TabNavigation"
import FAQ from "./components/FAQ"
import Testimonials from "./components/Testimonials"
import SponsorLogos from "./components/SponsorLogos"
import EnhancedAnalysisResults from "./components/EnhancedAnalysisResults"

interface AnalysisResult {
  _id?: string
  url: string
  riskLevel: string
  riskScore: number
  categories: string[]
  indicators: string[]
  summary: string
  language?: string
  timestamp?: string
  performance?: {
    totalTime?: number
    crawlTime?: number
    aiTime?: number
    mlTime?: number
  }
  behavioralAnalysis?: {
    loadTime: number
    redirectCount: number
    externalLinks: number
    suspiciousPatterns: string[]
    riskLevel: string
  }
  imageAnalysis?: Array<{
    hasGamblingContent: boolean
    hasScamIndicators: boolean
    confidence: number
    detectedElements: string[]
  }>
  enhancedNLP?: {
    confidence: number
    category: string
    features: string[]
    riskScore: number
  }
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"check" | "history" | "info">("check")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showResultsPopup, setShowResultsPopup] = useState(false)
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null)
  const [existingAnalysis, setExistingAnalysis] = useState<AnalysisResult | null>(null)
  const [showExistingAnalysis, setShowExistingAnalysis] = useState(false)

  const handleAnalyze = async (url: string, language: string, isRegenerate?: boolean) => {
    try {
      setIsAnalyzing(true)
      setError(null)

      if (!isRegenerate) {
        const historyResponse = await fetch(`/api/history/search?url=${encodeURIComponent(url)}`)
        if (historyResponse.ok) {
          const historyData = await historyResponse.json()
          if (historyData.found) {
            const daysSinceAnalysis = getDaysSinceAnalysis(historyData.data.timestamp)
            if (daysSinceAnalysis <= 7) {
              setExistingAnalysis(historyData.data)
              setShowExistingAnalysis(true)
              setIsAnalyzing(false)
              return
            }
          }
        }
      }

      const response = await fetch("/api/analyze-website", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url,
          language,
          regenerate: isRegenerate
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to analyze website")
      }

      const result = await response.json()
      setCurrentResult(result)
      setShowResultsPopup(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const getDaysSinceAnalysis = (timestamp: string) => {
    const analysisDate = new Date(timestamp)
    const currentDate = new Date()
    const diffTime = Math.abs(currentDate.getTime() - analysisDate.getTime())
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowResultsPopup(false)
        setShowExistingAnalysis(false)
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

  return (
    <div className="min-h-screen bg-theme text-theme">
      <Header />
      
      <div className="max-w-6xl mx-auto px-6 py-16 space-y-16">
        <section className="space-y-8">
          <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
          
          {activeTab === "check" && (
            <div className="space-y-16">
              <CheckTab onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} error={error || ""} />
            </div>
          )}
          {activeTab === "history" && (
            <HistoryTab />
          )}
          {activeTab === "info" && (
            <div className="space-y-16">
              <InfoTab />
              <Testimonials />
              <SponsorLogos />
              <FAQ />
            </div>
          )}
        </section>
      </div>

      {showResultsPopup && currentResult && (
        <EnhancedAnalysisResults
          isOpen={showResultsPopup}
          onClose={() => setShowResultsPopup(false)}
          analysisData={{
            _id: currentResult._id || "",
            url: currentResult.url,
            riskLevel: currentResult.riskLevel,
            riskScore: currentResult.riskScore,
            timestamp: currentResult.timestamp,
            performance: currentResult.performance
          }}
        />
      )}

      {showExistingAnalysis && existingAnalysis && (
        <EnhancedAnalysisResults
          isOpen={showExistingAnalysis}
          onClose={() => setShowExistingAnalysis(false)}
          analysisData={{
            _id: existingAnalysis._id || "",
            url: existingAnalysis.url,
            riskLevel: existingAnalysis.riskLevel,
            riskScore: existingAnalysis.riskScore,
            timestamp: existingAnalysis.timestamp,
            performance: existingAnalysis.performance
          }}
        />
      )}
    </div>
  )
}
