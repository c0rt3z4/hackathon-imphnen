'use client'

import { useState } from 'react'
import { Mail } from 'lucide-react'
import EmailReportModal from './EmailReportModal'

interface SendReportButtonProps {
  analysisData: {
    id: string
    url: string
    riskLevel: string
    riskScore: number
    summary: string
  }
  className?: string
}

export default function SendReportButton({ analysisData, className = '' }: SendReportButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className={`inline-flex items-center space-x-2 px-4 py-2 bg-accent-primary text-white rounded-lg hover:bg-accent-primary/90 focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 transition-colors h-10 ${className}`}
      >
        <Mail className="w-4 h-4" />
        <span>Send Report</span>
      </button>

      <EmailReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        analysisData={analysisData}
      />
    </>
  )
} 