'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Shield, Loader2, CheckCircle, XCircle } from 'lucide-react'

interface UnliTestResult {
  success: boolean
  data?: {
    riskLevel: string
    riskScore: number
    categories: string[]
    indicators: string[]
    summary: string
    reasoning: string
    confidence: number
    aiModel: string
    processingTime: number
  }
  message?: string
  error?: string
}

export default function UnliTestComponent() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<UnliTestResult | null>(null)
  const [testContent, setTestContent] = useState('Website dengan konten judi online dan casino games')

  const testUnliService = async () => {
    setIsLoading(true)
    setResult(null)
    
    try {
      const response = await fetch('/api/unli-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          content: testContent,
          language: 'id'
        })
      })
      
      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Test failed'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'critical': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Unli.dev Integration Test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Test Content:</label>
          <textarea
            value={testContent}
            onChange={(e) => setTestContent(e.target.value)}
            className="w-full p-3 border rounded-md"
            rows={3}
            placeholder="Enter test content for analysis..."
          />
        </div>
        
        <Button 
          onClick={testUnliService} 
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Testing Unli.dev...
            </>
          ) : (
            <>
              <Shield className="w-4 h-4 mr-2" />
              Test Unli.dev Service
            </>
          )}
        </Button>

        {result && (
          <div className="mt-6 p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-4">
              {result.success ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
              <span className="font-medium">
                {result.success ? 'Test Successful' : 'Test Failed'}
              </span>
            </div>

            {result.success && result.data ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Risk Level:</span>
                  <Badge className={getRiskColor(result.data.riskLevel)}>
                    {result.data.riskLevel.toUpperCase()}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Risk Score:</span>
                  <span className="text-sm">{result.data.riskScore}/100</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Confidence:</span>
                  <Badge variant="outline">
                    {(result.data.confidence * 100).toFixed(0)}%
                  </Badge>
                </div>
                
                {result.data.categories && result.data.categories.length > 0 && (
                  <div>
                    <span className="text-sm font-medium block mb-2">Categories:</span>
                    <div className="flex flex-wrap gap-1">
                      {result.data.categories.map((cat, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {cat}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                <div>
                  <span className="text-sm font-medium block mb-2">Summary:</span>
                  <p className="text-sm text-gray-600">{result.data.summary}</p>
                </div>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Model: {result.data.aiModel}</span>
                  <span>Processing: {result.data.processingTime}ms</span>
                </div>
              </div>
            ) : (
              <div className="text-sm text-red-600">
                {result.error || result.message || 'Unknown error occurred'}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
