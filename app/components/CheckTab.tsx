"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import AnalysisForm from "./AnalysisForm"

interface CheckTabProps {
  onAnalyze: (url: string, language: string, isRegenerate?: boolean) => Promise<void>
  isAnalyzing: boolean
  error: string
}

export default function CheckTab({ onAnalyze, isAnalyzing, error }: CheckTabProps) {
  return (
    <div className="space-y-6">
            <AnalysisForm 
        onAnalyze={onAnalyze}
        isAnalyzing={isAnalyzing}
        error={error}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="theme-card">
          <CardHeader>
            <CardTitle className="text-base text-theme">Cara Kerja</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2 text-theme-secondary">
            <p>• <strong className="accent-primary">Ekstraksi Web:</strong> Crawler mengambil konten dari situs target</p>
            <p>• <strong className="accent-secondary">Analisis AI:</strong> AI mendeteksi indikator aktivitas kriminal</p>
            <p>• <strong className="accent-success">Penilaian Risiko:</strong> Skor ancaman berdasarkan berbagai faktor</p>
            <p>• <strong className="accent-success">Hasil Real-time:</strong> Deteksi & pelaporan secara instan</p>
          </CardContent>
        </Card>

        <Card className="theme-card">
          <CardHeader>
            <CardTitle className="text-base text-theme">Fokus Deteksi</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2 text-theme-secondary">
            <p>• <strong className="accent-danger">Judi Online:</strong> Platform taruhan ilegal</p>
            <p>• <strong className="accent-warning">Skema Penipuan:</strong> Situs phishing & penipuan</p>
            <p>• <strong className="accent-warning">Pencucian Uang:</strong> Layanan keuangan mencurigakan</p>
            <p>• <strong className="accent-secondary">Pasar Gelap:</strong> Marketplace ilegal</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 