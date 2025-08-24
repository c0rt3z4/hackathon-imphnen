'use client'

import { useState } from 'react'
import { X, Mail, Send, CheckCircle, AlertCircle } from 'lucide-react'

interface EmailReportModalProps {
  isOpen: boolean
  onClose: () => void
  analysisData: {
    id: string
    url: string
    riskLevel: string
    riskScore: number
    summary: string
  } | null
}

export default function EmailReportModal({ isOpen, onClose, analysisData }: EmailReportModalProps) {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen || !analysisData) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email.trim()) {
      setError('Please enter a valid email address')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/send-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          analysisId: analysisData.id,
          url: analysisData.url,
          riskLevel: analysisData.riskLevel,
          riskScore: analysisData.riskScore,
          summary: analysisData.summary
        })
      })

      const result = await response.json()

      if (response.ok) {
        setIsSuccess(true)
        setEmail('')
        setTimeout(() => {
          onClose()
          setIsSuccess(false)
        }, 3000)
      } else {
        setError(result.error || 'Failed to send email report')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel.toLowerCase()) {
      case 'critical': return 'text-accent-danger bg-theme-surface border border-theme'
      case 'high': return 'text-accent-danger bg-theme-surface border border-theme'
      case 'medium': return 'text-accent-warning bg-theme-surface border border-theme'
      case 'low': return 'text-accent-success bg-theme-surface border border-theme'
      default: return 'text-theme-secondary bg-theme-surface border border-theme'
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-theme-card border border-theme rounded-xl shadow-2xl max-w-md w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-4 sm:p-6 border-b border-theme">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-accent-primary/20 rounded-lg">
              <Mail className="w-5 h-5 sm:w-6 sm:h-6 text-accent-primary" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-theme">Send Report via Email</h2>
              <p className="text-xs sm:text-sm text-theme-secondary">Get detailed analysis report in your inbox</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-theme-surface rounded-lg transition-colors"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5 text-theme-secondary" />
          </button>
        </div>

                <div className="p-4 sm:p-6">
          {isSuccess ? (
            <div className="text-center py-6 sm:py-8">
              <CheckCircle className="w-12 h-12 sm:w-16 sm:h-16 text-accent-success mx-auto mb-4" />
              <h3 className="text-base sm:text-lg font-semibold text-theme mb-2">Report Sent Successfully!</h3>
              <p className="text-sm sm:text-base text-theme-secondary">Check your email for the detailed security analysis report.</p>
            </div>
          ) : (
            <>
                            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-theme-surface rounded-lg border border-theme">
                <h3 className="font-semibold text-theme mb-3 text-sm sm:text-base">Analysis Summary</h3>
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <span className="text-theme-secondary">URL:</span>
                    <span className="font-mono text-theme truncate max-w-full sm:max-w-[200px]">{analysisData.url}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <span className="text-theme-secondary">Risk Level:</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRiskColor(analysisData.riskLevel)} self-start sm:self-auto`}>
                      {analysisData.riskLevel.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <span className="text-theme-secondary">Risk Score:</span>
                    <span className="font-semibold text-theme">{analysisData.riskScore}/100</span>
                  </div>
                </div>
              </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-theme mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full px-3 py-2 border border-theme rounded-lg focus:ring-2 focus:ring-accent-primary focus:border-transparent theme-input text-sm sm:text-base"
                    required
                  />
                </div>

                {error && (
                  <div className="flex items-center space-x-2 p-3 bg-theme-surface border border-theme rounded-lg">
                    <AlertCircle className="w-4 h-4 text-accent-danger" />
                    <span className="text-sm text-accent-danger">{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center space-x-2 bg-accent-primary text-white py-3 px-4 rounded-lg hover:bg-accent-primary/90 focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>Send Report</span>
                    </>
                  )}
                </button>
              </form>

                            <div className="mt-4 p-3 bg-theme-surface border border-theme rounded-lg">
                <p className="text-xs sm:text-sm text-theme-secondary">
                  Laporan akan dikirim ke email Anda dalam format HTML dan plain text yang profesional.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
} 