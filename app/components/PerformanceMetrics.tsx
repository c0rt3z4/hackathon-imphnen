'use client'

import { Clock, Zap, Brain, Shield } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface PerformanceMetricsProps {
  performance: {
    totalTime?: number
    crawlTime?: number
    aiTime?: number
    mlTime?: number
  }
  aiServices?: {
    primary: string
    lunos: string
    unli: string
  }
}

export default function PerformanceMetrics({ performance, aiServices }: PerformanceMetricsProps) {
  const getPerformanceColor = (time: number) => {
    if (time < 5000) return 'text-green-600 bg-green-100'
    if (time < 15000) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  const getPerformanceLabel = (time: number) => {
    if (time < 5000) return 'Excellent'
    if (time < 15000) return 'Good'
    return 'Slow'
  }

  const getProviderIcon = (providerId: string) => {
    switch (providerId) {
      case 'lunos': return <Brain className="w-3 h-3" />
      case 'unli': return <Shield className="w-3 h-3" />
      case 'ml': return <Zap className="w-3 h-3" />
      default: return <Brain className="w-3 h-3" />
    }
  }

  const getProviderColor = (providerId: string) => {
    switch (providerId) {
      case 'lunos': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'unli': return 'bg-green-100 text-green-800 border-green-200'
      case 'ml': return 'bg-purple-100 text-purple-800 border-purple-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <Card className="bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200">
      <CardHeader className="pb-3">
        <CardTitle className="text-base text-gray-900 flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Performance Metrics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1 text-sm">Total Time</h3>
            <div className="text-xl font-bold text-blue-600 mb-1">
              {performance.totalTime ? `${(performance.totalTime / 1000).toFixed(1)}s` : 'N/A'}
            </div>
            {performance.totalTime && (
              <Badge className={getPerformanceColor(performance.totalTime)}>
                {getPerformanceLabel(performance.totalTime)}
              </Badge>
            )}
          </div>

                    <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <Shield className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1 text-sm">Crawl Time</h3>
            <div className="text-xl font-bold text-green-600 mb-1">
              {performance.crawlTime ? `${(performance.crawlTime / 1000).toFixed(1)}s` : 'N/A'}
            </div>
            {performance.crawlTime && (
              <Badge className={getPerformanceColor(performance.crawlTime)}>
                {getPerformanceLabel(performance.crawlTime)}
              </Badge>
            )}
          </div>

                    <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <Brain className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1 text-sm">AI Analysis</h3>
            <div className="text-xl font-bold text-purple-600 mb-1">
              {performance.aiTime ? `${(performance.aiTime / 1000).toFixed(1)}s` : 'N/A'}
            </div>
            {performance.aiTime && (
              <Badge className={getPerformanceColor(performance.aiTime)}>
                {getPerformanceLabel(performance.aiTime)}
              </Badge>
            )}
          </div>

                    <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <Zap className="w-5 h-5 text-orange-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1 text-sm">ML Processing</h3>
            <div className="text-xl font-bold text-orange-600 mb-1">
              {performance.mlTime ? `${(performance.mlTime / 1000).toFixed(1)}s` : 'N/A'}
            </div>
            {performance.mlTime && (
              <Badge className={getPerformanceColor(performance.mlTime)}>
                {getPerformanceLabel(performance.mlTime)}
              </Badge>
            )}
          </div>
        </div>

                {performance.totalTime && (
          <div className="mt-4 p-3 bg-white rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-3 h-3 text-gray-600" />
                <span className="text-xs font-medium text-gray-700">Performance Summary</span>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-600">
                  Efficiency: <span className="font-semibold text-green-600">
                    {performance.totalTime < 10000 ? 'High' : performance.totalTime < 20000 ? 'Medium' : 'Low'}
                  </span>
                </div>
                <div className="text-xs text-gray-500">
                  {performance.totalTime < 10000 ? 'Fast analysis' : 
                   performance.totalTime < 20000 ? 'Normal speed' : 'Slow processing'}
                </div>
              </div>
            </div>
          </div>
        )}

                {aiServices && (
          <div className="mt-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-2 text-sm">AI Services Performance</h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(aiServices).map(([key, value]) => (
                <Badge 
                  key={key}
                  className={`${getProviderColor(key)} border flex items-center gap-1 text-xs`}
                >
                  {getProviderIcon(key)}
                  {key === 'primary' ? 'Primary' : key.toUpperCase()}: {value}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
