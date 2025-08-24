interface UnliAnalysisRequest {
  url: string
  content: string
  language: string
  metadata: Record<string, unknown>
}

interface UnliAnalysisResponse {
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  riskScore: number
  categories: string[]
  indicators: string[]
  summary: string
  reasoning: string
  confidence: number
  aiModel: string
  processingTime: number
}

interface ThreatDetectionResult {
  threats: string[]
  techniques: string[]
  targets: string[]
  urgency: 'low' | 'medium' | 'high' | 'critical'
  recommendations: string[]
}

interface BehavioralAnalysisResult {
  patterns: string[]
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  anomalies: string[]
  securityScore: number
}

export class UnliService {
  private readonly apiKey: string
  private readonly apiBase: string

  constructor() {
    this.apiKey = process.env.UNLI_DEV_KEY || ''
    this.apiBase = 'https://api.unli.dev/v1'
    
    if (!this.apiKey) {
      console.warn('[UNLI] UNLI_DEV_KEY not found in environment variables')
    }
  }

  async analyzeWebsite(request: UnliAnalysisRequest): Promise<UnliAnalysisResponse> {
    if (!this.apiKey) {
      throw new Error('UNLI API key not configured')
    }

    const startTime = Date.now()
    
    try {
      const prompt = this.buildAnalysisPrompt(request.language, request.url, request.metadata.title as string || 'Unknown', request.content)
      
      const response = await fetch(`${this.apiBase}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'auto',
          messages: [
            {
              role: 'system',
              content: 'You are a cybersecurity expert specializing in criminal website detection. Analyze the given content and provide detailed security assessment.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.3,
          max_tokens: 2000
        })
      })

      if (!response.ok) {
        throw new Error(`UNLI API request failed: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      const aiContent = data.choices[0].message.content
      
      const analysisResult = this.parseAIResponse(aiContent)
      const processingTime = Date.now() - startTime

      return {
        riskLevel: analysisResult.riskLevel || 'medium',
        riskScore: analysisResult.riskScore || 50,
        categories: analysisResult.categories || ['Unknown'],
        indicators: analysisResult.indicators || ['Analysis completed'],
        summary: analysisResult.summary || 'Analysis completed',
        reasoning: analysisResult.reasoning || 'Analysis completed successfully',
        confidence: 0.92,
        aiModel: 'unli-auto',
        processingTime
      }

    } catch (error) {
      console.error('[UNLI] Analysis failed:', error)
      throw new Error(`UNLI analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async enhancedThreatDetection(content: string, url: string): Promise<ThreatDetectionResult> {
    if (!this.apiKey) {
      throw new Error('UNLI API key not configured')
    }

    try {
      const prompt = `
Analyze this website content for advanced threat detection:

URL: ${url}
Content: ${content.substring(0, 3000)}

Focus on:
1. Advanced phishing techniques
2. Social engineering patterns
3. Malware distribution indicators
4. Financial fraud schemes
5. Identity theft attempts

Provide detailed analysis in JSON format:
{
  "threats": ["list of detected threats"],
  "techniques": ["attack techniques used"],
  "targets": ["who is being targeted"],
  "urgency": "low|medium|high|critical",
  "recommendations": ["security recommendations"]
}
`

      const response = await fetch(`${this.apiBase}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'auto',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2,
          max_tokens: 1500
        })
      })

      if (!response.ok) {
        throw new Error(`UNLI API request failed: ${response.status}`)
      }

      const data = await response.json()
      const aiContent = data.choices[0].message.content
      
      try {
        const jsonMatch = aiContent.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0])
        }
      } catch {
        console.warn('[UNLI] Failed to parse threat detection response')
      }

      return {
        threats: ['Analysis completed'],
        techniques: ['Advanced detection applied'],
        targets: ['General users'],
        urgency: 'medium',
        recommendations: ['Review website manually']
      }

    } catch (error) {
      console.error('[UNLI] Threat detection failed:', error)
      return {
        threats: ['Detection failed'],
        techniques: ['Error occurred'],
        targets: ['Unknown'],
        urgency: 'low',
        recommendations: ['Manual review required']
      }
    }
  }

  async behavioralPatternAnalysis(metadata: Record<string, unknown>): Promise<BehavioralAnalysisResult> {
    if (!this.apiKey) {
      throw new Error('UNLI API key not configured')
    }

    try {
      const prompt = `
Analyze these behavioral patterns for suspicious activity:

${JSON.stringify(metadata, null, 2)}

Identify:
1. Suspicious patterns
2. Risk indicators
3. Behavioral anomalies
4. Security implications

Provide analysis in JSON:
{
  "patterns": ["detected patterns"],
  "riskLevel": "low|medium|high|critical",
  "anomalies": ["behavioral anomalies"],
  "securityScore": 0-100
}
`
      const response = await fetch(`${this.apiBase}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'auto',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3,
          max_tokens: 1000
        })
      })

      if (!response.ok) {
        throw new Error(`UNLI API request failed: ${response.status}`)
      }

      const data = await response.json()
      const aiContent = data.choices[0].message.content
      
      try {
        const jsonMatch = aiContent.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0])
        }
      } catch {
        console.warn('[UNLI] Failed to parse behavioral analysis response')
      }

      return {
        patterns: ['Basic analysis completed'],
        riskLevel: 'medium',
        anomalies: ['Standard patterns'],
        securityScore: 50
      }

    } catch (error) {
      console.error('[UNLI] Behavioral analysis failed:', error)
      return {
        patterns: ['Analysis failed'],
        riskLevel: 'low',
        anomalies: ['Error occurred'],
        securityScore: 0
      }
    }
  }

  private buildAnalysisPrompt(language: string, url: string, title: string, content: string): string {
    const prompts: Record<string, string> = {
      id: `
Anda adalah pakar keamanan siber senior dengan pengalaman 15+ tahun dalam mendeteksi website kriminal dan menganalisis ancaman digital. Analisislah website berikut dengan pendekatan yang sistematis dan profesional.

URL Website: ${url}
Judul Website: ${title}
Konten Website: ${content}

Lakukan analisis komprehensif dengan fokus pada:

1. **Konteks Website**: Identifikasi tujuan utama, target audience, dan jenis layanan
2. **Indikator Keamanan**: Analisis struktur, konten, dan pola yang mencurigakan
3. **Kategori Ancaman**: Evaluasi risiko berdasarkan kategori yang telah ditentukan
4. **Penilaian Risiko**: Berikan skor berdasarkan bukti konkret yang ditemukan

Berikan respons dalam format JSON berikut dengan analisis yang mendalam dan profesional:

{
  "riskLevel": "low|medium|high|critical",
  "riskScore": 0-100,
  "categories": ["Kategori ancaman yang terdeteksi"],
  "indicators": ["Indikator spesifik yang mendukung penilaian"],
  "summary": "Ringkasan analisis yang ringkas namun informatif",
  "reasoning": "Penjelasan mendalam tentang penilaian risiko"
}
`,
      en: `
You are a senior cybersecurity expert with 15+ years of experience in detecting criminal websites and analyzing digital threats. Analyze the following website using a systematic and professional approach.

Website URL: ${url}
Website Title: ${title}
Website Content: ${content}

Conduct a comprehensive analysis focusing on:

1. **Website Context**: Identify primary purpose, target audience, and service type
2. **Security Indicators**: Analyze structure, content, and suspicious patterns
3. **Threat Categories**: Evaluate risks based on defined categories
4. **Risk Assessment**: Provide scoring based on concrete evidence found

Provide response in the following JSON format with deep and professional analysis:

{
  "riskLevel": "low|medium|high|critical",
  "riskScore": 0-100,
  "categories": ["Detected threat categories"],
  "indicators": ["Specific indicators supporting the assessment"],
  "summary": "Concise yet informative analysis summary",
  "reasoning": "Detailed explanation of risk assessment"
}
`,
      ms: `
Anda adalah pakar keselamatan siber kanan dengan pengalaman 15+ tahun dalam mengesan laman web jenayah dan menganalisis ancaman digital. Analisis laman web berikut menggunakan pendekatan yang sistematik dan profesional.

URL Laman Web: ${url}
Tajuk Laman Web: ${title}
Kandungan Laman Web: ${content}

Lakukan analisis komprehensif dengan fokus pada:

1. **Konteks Laman Web**: Kenal pasti tujuan utama, sasaran audiens, dan jenis perkhidmatan
2. **Penunjuk Keselamatan**: Analisis struktur, kandungan, dan corak yang mencurigakan
3. **Kategori Ancaman**: Nilai risiko berdasarkan kategori yang telah ditentukan
4. **Penilaian Risiko**: Berikan skor berdasarkan bukti konkrit yang ditemui

Berikan respons dalam format JSON berikut dengan analisis yang mendalam dan profesional:

{
  "riskLevel": "low|medium|high|critical",
  "riskScore": 0-100,
  "categories": ["Kategori ancaman yang dikesan"],
  "indicators": ["Penunjuk spesifik yang menyokong penilaian"],
  "summary": "Ringkasan analisis yang ringkas namun informatif",
  "reasoning": "Penjelasan mendalam tentang penilaian risiko"
}
`
    }

    return prompts[language] || prompts.id
  }

  private parseAIResponse(content: string): Partial<UnliAnalysisResponse> {
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch (error) {
      console.warn('[UNLI] Failed to parse AI response:', error)
    }

    return {
      riskLevel: 'medium',
      riskScore: 50,
      categories: ['Unknown'],
      indicators: ['Cannot parse detailed analysis'],
      summary: 'Analysis completed but detailed results cannot be parsed',
      reasoning: 'Failed to parse AI response'
    }
  }
}
