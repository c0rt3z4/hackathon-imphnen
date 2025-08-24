"use client"

import { useState } from "react"
import { Search, Globe, Loader2 } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface AnalysisFormProps {
  onAnalyze: (url: string, language: string, isRegenerate?: boolean) => Promise<void>
  isAnalyzing: boolean
  error: string | null
}

export default function AnalysisForm({ onAnalyze, isAnalyzing, error }: AnalysisFormProps) {
  const [url, setUrl] = useState("")
  const [language, setLanguage] = useState("id")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (url.trim() && !isAnalyzing) {
      await onAnalyze(url.trim(), language)
    }
  }

  const getLanguageName = (code: string) => {
    switch (code) {
      case 'id': return 'Indonesia'
      case 'en': return 'English'
      case 'ms': return 'Bahasa Melayu'
      default: return 'Indonesia'
    }
  }

  const getLanguageFlag = (code: string) => {
    switch (code) {
      case 'id': return '🇮🇩'
      case 'en': return '🇺🇸'
      case 'ms': return '🇲🇾'
      default: return '🇮🇩'
    }
  }

  return (
    <div className="bg-theme-card border border-theme rounded-xl p-6 shadow-lg">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Search className="w-8 h-8 text-accent-primary" />
          <h2 className="text-3xl font-bold text-theme">Analisis Website</h2>
        </div>
        <p className="text-theme-secondary text-lg">
          Masukkan URL website yang ingin dianalisis keamanannya
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-accent-primary" />
            <span className="text-theme font-medium">Bahasa Analisis:</span>
          </div>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-48 border-theme bg-theme-card text-theme focus:ring-2 focus:ring-accent-primary focus:border-accent-primary shadow-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-theme-card border border-theme shadow-lg">
              <SelectItem value="id" className="cursor-pointer shadow-sm">
                <div className="flex items-center gap-2">
                  <span>{getLanguageFlag('id')}</span>
                  <span>{getLanguageName('id')}</span>
                </div>
              </SelectItem>
              <SelectItem value="en" className="cursor-pointer shadow-sm">
                <div className="flex items-center gap-2">
                  <span>{getLanguageFlag('en')}</span>
                  <span>{getLanguageName('en')}</span>
                </div>
              </SelectItem>
              <SelectItem value="ms" className="cursor-pointer shadow-sm">
                <div className="flex items-center gap-2">
                  <span>{getLanguageFlag('ms')}</span>
                  <span>{getLanguageName('ms')}</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

                <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-theme-secondary w-5 h-5" />
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="w-full pl-12 pr-4 py-4 border border-theme rounded-xl bg-theme-card text-theme focus:ring-2 focus:ring-accent-primary focus:border-accent-primary transition-all duration-200 text-lg shadow-sm"
            required
            disabled={isAnalyzing}
          />
        </div>

                {error && (
          <div className="p-4 bg-theme-surface border border-theme rounded-lg hover:border-accent-danger/50 transition-all duration-300">
            <p className="text-accent-danger text-center">{error}</p>
          </div>
        )}

                <button
          type="submit"
          disabled={isAnalyzing || !url.trim()}
          className="w-full flex items-center justify-center gap-3 bg-accent-primary text-white py-4 px-6 rounded-xl hover:bg-accent-primary/90 focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-lg font-semibold shadow-lg"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Menganalisis...</span>
            </>
          ) : (
            <>
              <Search className="w-6 h-6" />
              <span>Mulai Analisis</span>
            </>
          )}
        </button>
      </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <div className="p-4 bg-theme-surface border border-theme rounded-lg text-center hover:border-accent-primary/50 transition-all duration-300 hover:shadow-lg">
          <div className="w-12 h-12 bg-accent-primary/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6 text-accent-primary" />
          </div>
          <h3 className="font-semibold text-theme mb-2">Analisis Cepat</h3>
          <p className="text-sm text-theme-secondary">
            Hasil analisis dalam waktu 30 detik hingga 2 menit
          </p>
        </div>

        <div className="p-4 bg-theme-surface border border-theme rounded-lg text-center hover:border-accent-success/50 transition-all duration-300 hover:shadow-lg">
          <div className="w-12 h-12 bg-accent-success/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <Globe className="w-6 h-6 text-accent-success" />
          </div>
          <h3 className="font-semibold text-theme mb-2">Multi Bahasa</h3>
          <p className="text-sm text-theme-secondary">
            Mendukung bahasa Indonesia, Inggris, dan Melayu
          </p>
        </div>

        <div className="p-4 bg-theme-surface border border-theme rounded-lg text-center hover:border-accent-warning/50 transition-all duration-300 hover:shadow-lg">
          <div className="w-12 h-12 bg-accent-warning/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6 text-accent-warning" />
          </div>
          <h3 className="font-semibold text-theme mb-2">AI Canggih</h3>
          <p className="text-sm text-theme-secondary">
            Menggunakan teknologi AI untuk analisis yang akurat
          </p>
        </div>
      </div>
    </div>
  )
} 