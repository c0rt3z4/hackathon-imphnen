import { saveBehavioralPattern, getThreatPatterns, saveUserModel, ThreatPattern } from './supabase-setup'

interface MLPrediction {
  confidence: number
  category: string
  features: string[]
  riskScore: number
}

interface BehavioralAnalysis {
  loadTime: number
  redirectCount: number
  externalLinks: number
  suspiciousPatterns: string[]
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
}

interface ImageAnalysis {
  hasGamblingContent: boolean
  hasScamIndicators: boolean
  confidence: number
  detectedElements: string[]
}

interface WebsiteMetadata {
  loadTime?: number
  redirectCount?: number
  externalLinks?: number
  hasPopups?: boolean
  hasAutoPlay?: boolean
  [key: string]: unknown
}

export class MLService {
  constructor() {
    
  }

  async analyzeBehavior(url: string, metadata: WebsiteMetadata): Promise<BehavioralAnalysis> {
    const patterns = this.extractBehavioralPatterns(metadata)
    const riskScore = this.calculateBehavioralRisk(patterns)
    
    
    await saveBehavioralPattern({
      pattern_type: 'behavioral',
      pattern_data: { url, metadata, patterns },
      risk_score: riskScore,
      confidence: 0.85,
      language: 'id'
    })
    
    return {
      loadTime: metadata.loadTime || 0,
      redirectCount: metadata.redirectCount || 0,
      externalLinks: metadata.externalLinks || 0,
      suspiciousPatterns: patterns,
      riskLevel: this.getRiskLevel(riskScore)
    }
  }

  async analyzeImages(imageUrls: string[]): Promise<ImageAnalysis[]> {
    const results: ImageAnalysis[] = []
    
    for (const imageUrl of imageUrls) {
      try {
        const analysis = await this.processImage(imageUrl)
        results.push(analysis)
      } catch {
        results.push({
          hasGamblingContent: false,
          hasScamIndicators: false,
          confidence: 0,
          detectedElements: ['Error processing image']
        })
      }
    }
    
    return results
  }

  async enhancedNLP(text: string, language: string = 'id'): Promise<MLPrediction> {
    
    const threatPatterns = await getThreatPatterns(language)
    const features = this.extractNLPFeatures(text, threatPatterns)
    const prediction = await this.predictCategory(features, threatPatterns)
    
    return prediction
  }

  private extractBehavioralPatterns(metadata: WebsiteMetadata): string[] {
    const patterns: string[] = []
    
    if (metadata.loadTime && metadata.loadTime > 10000) patterns.push('Slow loading time')
    if (metadata.redirectCount && metadata.redirectCount > 3) patterns.push('Multiple redirects')
    if (metadata.externalLinks && metadata.externalLinks > 20) patterns.push('Excessive external links')
    if (metadata.hasPopups) patterns.push('Aggressive popups')
    if (metadata.hasAutoPlay) patterns.push('Auto-playing media')
    
    return patterns
  }

  private calculateBehavioralRisk(patterns: string[]): number {
    let riskScore = 0
    
    patterns.forEach(pattern => {
      switch (pattern) {
        case 'Slow loading time': riskScore += 15; break
        case 'Multiple redirects': riskScore += 25; break
        case 'Excessive external links': riskScore += 20; break
        case 'Aggressive popups': riskScore += 30; break
        case 'Auto-playing media': riskScore += 10; break
      }
    })
    
    return Math.min(riskScore, 100)
  }

  private getRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
    if (score < 25) return 'low'
    if (score < 50) return 'medium'
    if (score < 75) return 'high'
    return 'critical'
  }

  private async processImage(imageUrl: string): Promise<ImageAnalysis> {
    
    const hasGambling = imageUrl.includes('gambling') || imageUrl.includes('casino') || 
                       imageUrl.includes('judi') || imageUrl.includes('togel')
    const hasScam = imageUrl.includes('scam') || imageUrl.includes('fake') || 
                   imageUrl.includes('penipuan') || imageUrl.includes('tipu')
    
    return {
      hasGamblingContent: hasGambling,
      hasScamIndicators: hasScam,
      confidence: hasGambling || hasScam ? 0.85 : 0.92,
      detectedElements: hasGambling ? ['Gambling symbols', 'Casino elements'] : 
                       hasScam ? ['Suspicious graphics', 'Fake elements'] : ['Safe content']
    }
  }

  private extractNLPFeatures(text: string, threatPatterns: ThreatPattern[]): string[] {
    const features: string[] = []
    const lowerText = text.toLowerCase()
    
    
    threatPatterns.forEach(pattern => {
      const hasKeywords = pattern.keywords.some((keyword: string) => 
        lowerText.includes(keyword.toLowerCase())
      )
      
      if (hasKeywords) {
        features.push(`${pattern.category}_${pattern.risk_level}`)
      }
    })
    
    return features
  }

  private async predictCategory(features: string[], threatPatterns: ThreatPattern[]): Promise<MLPrediction> {
    
    let category = 'safe'
    let confidence = 0.9
    let riskScore = 0
    
    if (features.length > 0) {
      const categoryCounts: { [key: string]: number } = {}
      
      features.forEach(feature => {
        const [cat] = feature.split('_')
        categoryCounts[cat] = (categoryCounts[cat] || 0) + 1
      })
      
      
      let maxRisk = 0
      Object.entries(categoryCounts).forEach(([cat, count]) => {
        const pattern = threatPatterns.find(p => p.category === cat)
        if (pattern) {
          const risk = this.getRiskScore(pattern.risk_level) * count
          if (risk > maxRisk) {
            maxRisk = risk
            category = cat
          }
        }
      })
      
      riskScore = Math.min(maxRisk, 100)
      confidence = 0.85
    }
    
    return {
      confidence,
      category,
      features,
      riskScore
    }
  }

  private getRiskScore(level: string): number {
    switch (level) {
      case 'critical': return 100
      case 'high': return 75
      case 'medium': return 50
      case 'low': return 25
      default: return 0
    }
  }

  
  async saveUserModel(userId: string, modelType: string, modelData: Record<string, unknown>, accuracy: number) {
    return await saveUserModel({
      user_id: userId,
      model_type: modelType,
      model_data: modelData,
      accuracy
    })
  }

  
  async getLearnedPatterns(patternType: string, language: string = 'id') {
    try {
      const { getSupabaseClient } = await import('./supabase-setup')
      const supabase = getSupabaseClient()
      
      const { data, error } = await supabase
        .from('behavioral_patterns')
        .select('*')
        .eq('pattern_type', patternType)
        .eq('language', language)
        .order('created_at', { ascending: false })
        .limit(100)

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('[ML] Failed to get learned patterns:', error)
      return []
    }
  }
} 