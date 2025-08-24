'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Zap, Shield, Brain, CheckCircle, XCircle } from 'lucide-react'

interface AIProvider {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  status: 'active' | 'inactive' | 'error'
  features: string[]
  model: string
  speed: 'fast' | 'medium' | 'slow'
  accuracy: 'high' | 'medium' | 'low'
  cost: 'low' | 'medium' | 'high'
}

interface AIProviderSelectorProps {
  selectedProviders: string[]
  onProviderChange: (providers: string[]) => void
}

export default function AIProviderSelector({ 
  selectedProviders, 
  onProviderChange
}: AIProviderSelectorProps) {
  const providers: AIProvider[] = [
    {
      id: 'lunos',
      name: 'Lunos AI',
      description: 'Advanced cybersecurity analysis with GPT-4 technology',
      icon: <Brain className="w-4 h-4" />,
      status: 'active',
      features: ['GPT-4 Powered', 'Multi-language', 'High Accuracy', 'Fast Response'],
      model: 'openai/gpt-4.1',
      speed: 'fast',
      accuracy: 'high',
      cost: 'medium'
    },
    {
      id: 'unli',
      name: 'Unli.dev AI',
      description: 'Specialized criminal website detection with behavioral analysis',
      icon: <Shield className="w-4 h-4" />,
      status: 'active',
      features: ['Behavioral Analysis', 'Threat Detection', 'Pattern Recognition', 'Real-time'],
      model: 'unli-auto',
      speed: 'medium',
      accuracy: 'high',
      cost: 'low'
    },
    {
      id: 'ml',
      name: 'ML Service',
      description: 'Machine learning based pattern detection and risk assessment',
      icon: <Zap className="w-4 h-4" />,
      status: 'active',
      features: ['Pattern Learning', 'Risk Scoring', 'Continuous Improvement', 'Custom Models'],
      model: 'ml-enhanced',
      speed: 'fast',
      accuracy: 'medium',
      cost: 'low'
    }
  ]

  const handleProviderToggle = (providerId: string) => {
    if (selectedProviders.includes(providerId)) {
      onProviderChange(selectedProviders.filter(id => id !== providerId))
    } else {
      onProviderChange([...selectedProviders, providerId])
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'inactive': return 'bg-slate-50 text-slate-600 border-slate-200'
      case 'error': return 'bg-red-50 text-red-700 border-red-200'
      default: return 'bg-slate-50 text-slate-600 border-slate-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-3 h-3" />
      case 'inactive': return <XCircle className="w-3 h-3" />
      case 'error': return <XCircle className="w-3 h-3" />
      default: return <XCircle className="w-3 h-3" />
    }
  }

  const getSpeedColor = (speed: string) => {
    switch (speed) {
      case 'fast': return 'bg-emerald-50 text-emerald-700'
      case 'medium': return 'bg-amber-50 text-amber-700'
      case 'slow': return 'bg-red-50 text-red-700'
      default: return 'bg-slate-50 text-slate-600'
    }
  }

  const getAccuracyColor = (accuracy: string) => {
    switch (accuracy) {
      case 'high': return 'bg-blue-50 text-blue-700'
      case 'medium': return 'bg-amber-50 text-amber-700'
      case 'low': return 'bg-red-50 text-red-700'
      default: return 'bg-slate-50 text-slate-600'
    }
  }

  const getCostColor = (cost: string) => {
    switch (cost) {
      case 'low': return 'bg-emerald-50 text-emerald-700'
      case 'medium': return 'bg-amber-50 text-amber-700'
      case 'high': return 'bg-red-50 text-red-700'
      default: return 'bg-slate-50 text-slate-600'
    }
  }

  return (
    <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto">
        {providers.map((provider) => (
          <Card 
            key={provider.id}
            className={`transition-all duration-200 hover:shadow-sm cursor-pointer border border-slate-200 ${
              selectedProviders.includes(provider.id) 
                ? 'ring-1 ring-blue-500 bg-blue-50/50' 
                : 'hover:bg-slate-50/50'
            }`}
            onClick={() => handleProviderToggle(provider.id)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-slate-100 rounded-md text-slate-600">
                    {provider.icon}
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold text-slate-900">{provider.name}</CardTitle>
                    <Badge className={`text-xs ${getStatusColor(provider.status)}`}>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(provider.status)}
                        {provider.status}
                      </div>
                    </Badge>
                  </div>
                </div>
                <Switch 
                  checked={selectedProviders.includes(provider.id)}
                  onCheckedChange={() => handleProviderToggle(provider.id)}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </CardHeader>
            
            <CardContent className="space-y-3">
              <p className="text-xs text-slate-600 leading-relaxed">{provider.description}</p>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-slate-700">Model:</span>
                  <Badge variant="outline" className="text-xs font-mono bg-slate-50 border-slate-200">
                    {provider.model}
                  </Badge>
                </div>
                
                <div className="flex flex-wrap gap-1.5">
                  <Badge className={`text-xs ${getSpeedColor(provider.speed)}`}>
                    Speed: {provider.speed}
                  </Badge>
                  <Badge className={`text-xs ${getAccuracyColor(provider.accuracy)}`}>
                    Accuracy: {provider.accuracy}
                  </Badge>
                  <Badge className={`text-xs ${getCostColor(provider.cost)}`}>
                    Cost: {provider.cost}
                  </Badge>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-700">Features:</p>
                <div className="flex flex-wrap gap-1">
                  {provider.features.slice(0, 2).map((feature, index) => (
                    <Badge key={index} variant="secondary" className="text-xs bg-slate-100 text-slate-700 border-slate-200">
                      {feature}
                    </Badge>
                  ))}
                  {provider.features.length > 2 && (
                    <Badge variant="secondary" className="text-xs bg-slate-100 text-slate-700 border-slate-200">
                      +{provider.features.length - 2} more
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

            <Card className="bg-amber-50/50 border border-amber-200 max-w-3xl mx-auto">
        <CardContent className="pt-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-100 rounded-md">
              <Zap className="w-4 h-4 text-amber-600" />
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-amber-900 text-sm">💡 Pro Tips</h4>
              <ul className="text-xs text-amber-800 space-y-1">
                <li>• <strong>Lunos + Unli:</strong> Best for comprehensive security analysis</li>
                <li>• <strong>All Three:</strong> Maximum accuracy with redundancy</li>
                <li>• <strong>ML Only:</strong> Fast analysis for basic threats</li>
                <li>• <strong>Unli Only:</strong> Cost-effective for specific use cases</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
