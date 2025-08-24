'use client'

import { Brain, Shield, Zap, CheckCircle, XCircle, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface AIProviderStatus {
  id: string
  name: string
  status: 'success' | 'failed' | 'pending'
  responseTime?: number
  model?: string
  confidence?: number
  error?: string
}

interface AIStatusIndicatorProps {
  providers: AIProviderStatus[]
  primaryProvider?: string
}

export default function AIStatusIndicator({ providers, primaryProvider }: AIStatusIndicatorProps) {
  const getProviderIcon = (providerId: string) => {
    switch (providerId) {
      case 'lunos': return <Brain className="w-4 h-4" />
      case 'unli': return <Shield className="w-4 h-4" />
      case 'ml': return <Zap className="w-4 h-4" />
      default: return <Brain className="w-4 h-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-100 text-green-800 border-green-200'
      case 'failed': return 'bg-red-100 text-red-800 border-red-200'
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-3 h-3" />
      case 'failed': return <XCircle className="w-3 h-3" />
      case 'pending': return <Clock className="w-3 h-3" />
      default: return <Clock className="w-3 h-3" />
    }
  }

  const getProviderColor = (providerId: string) => {
    switch (providerId) {
      case 'lunos': return 'bg-blue-100 text-blue-600'
      case 'unli': return 'bg-green-100 text-green-600'
      case 'ml': return 'bg-purple-100 text-purple-600'
      default: return 'bg-gray-100 text-gray-600'
    }
  }

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
      <CardHeader className="pb-3">
        <CardTitle className="text-base text-blue-900 flex items-center gap-2">
          <Brain className="w-4 h-4" />
          AI Providers Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {providers.map((provider) => (
            <div 
              key={provider.id}
              className={`p-3 rounded-lg border-2 transition-all duration-300 ${
                provider.id === primaryProvider 
                  ? 'border-blue-400 bg-blue-50' 
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${getProviderColor(provider.id)}`}>
                    {getProviderIcon(provider.id)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 text-sm">{provider.name}</h4>
                    {provider.id === primaryProvider && (
                      <Badge className="bg-blue-100 text-blue-800 text-xs">Primary</Badge>
                    )}
                  </div>
                </div>
                <Badge className={getStatusColor(provider.status)}>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(provider.status)}
                    {provider.status}
                  </div>
                </Badge>
              </div>

              <div className="space-y-1 text-xs">
                {provider.model && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-600">Model:</span>
                    <Badge variant="outline" className="text-xs">
                      {provider.model}
                    </Badge>
                  </div>
                )}
                
                {provider.responseTime && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-600">Response:</span>
                    <span className="text-gray-800">{provider.responseTime}ms</span>
                  </div>
                )}
                
                {provider.confidence && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-600">Confidence:</span>
                    <span className="text-gray-800">{(provider.confidence * 100).toFixed(1)}%</span>
                  </div>
                )}
                
                {provider.error && (
                  <div className="text-red-600 text-xs bg-red-50 p-2 rounded border border-red-200">
                    Error: {provider.error}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

                <div className="mt-3 p-3 bg-white rounded-lg border border-blue-200">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-600">
              Total Providers: <strong>{providers.length}</strong>
            </span>
            <span className="text-gray-600">
              Active: <strong className="text-green-600">
                {providers.filter(p => p.status === 'success').length}
              </strong>
            </span>
            <span className="text-gray-600">
              Failed: <strong className="text-red-600">
                {providers.filter(p => p.status === 'failed').length}
              </strong>
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
