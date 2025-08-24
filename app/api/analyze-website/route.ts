import { type NextRequest, NextResponse } from "next/server"
import { LunosClient } from "@lunos/client"
import { clientPromise } from "@/lib/mongodb"
import { MLService } from "@/lib/ml-service"
import { UnliService } from "@/lib/unli-service"

const lunosClient = new LunosClient({
  apiKey: process.env.LUNOS_API_KEY,
  baseUrl: process.env.LUNOS_BASE_URL,
  appId: process.env.LUNOS_APP_ID
})

const mlService = new MLService()
const unliService = new UnliService()
const FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY
const FIRECRAWL_BASE_URL = process.env.FIRECRAWL_BASE_URL

interface FirecrawlResponse {
  success: boolean
  data?: {
    content: string
    metadata: {
      title: string
      description: string
      language: string
      sourceURL: string
    }
  }
  error?: string
}

function extractTitle(html: string): string {
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
  return titleMatch ? titleMatch[1].trim() : 'Unknown'
}

function extractDescription(html: string): string {
  const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i)
  return descMatch ? descMatch[1].trim() : 'No description available'
}

function extractKeywords(html: string): string[] {
  const keywordsMatch = html.match(/<meta[^>]*name=["']keywords["'][^>]*content=["']([^"']+)["']/i)
  if (keywordsMatch) {
    return keywordsMatch[1].split(',').map(k => k.trim()).filter(k => k.length > 0)
  }
  return []
}

function extractAuthor(html: string): string {
  const authorMatch = html.match(/<meta[^>]*name=["']author["'][^>]*content=["']([^"']+)["']/i)
  return authorMatch ? authorMatch[1].trim() : 'Unknown'
}

function extractRobots(html: string): string {
  const robotsMatch = html.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([^"']+)["']/i)
  return robotsMatch ? robotsMatch[1].trim() : 'index, follow'
}

function extractViewport(html: string): string {
  const viewportMatch = html.match(/<meta[^>]*name=["']viewport["'][^>]*content=["']([^"']+)["']/i)
  return viewportMatch ? viewportMatch[1].trim() : 'width=device-width, initial-scale=1.0'
}

function extractExternalLinks(html: string): number {
  const linkMatches = html.match(/<a[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>/gi)
  if (!linkMatches) return 0
  
  const externalLinks = linkMatches.filter(link => {
    const hrefMatch = link.match(/href=["'](https?:\/\/[^"']+)["']/i)
    if (hrefMatch) {
      const linkUrl = hrefMatch[1]
      return !linkUrl.includes('localhost') && !linkUrl.includes('127.0.0.1')
    }
    return false
  })
  
  return externalLinks.length
}

function extractImageUrls(html: string): string[] {
  const imgMatches = html.match(/<img[^>]*src=["']([^"']+)["'][^>]*>/gi)
  if (!imgMatches) return []
  
  const imageUrls: string[] = []
  imgMatches.forEach(img => {
    const srcMatch = img.match(/src=["']([^"']+)["']/i)
    if (srcMatch) {
      const src = srcMatch[1]
      if (src.startsWith('http') || src.startsWith('//')) {
        imageUrls.push(src)
      }
    }
  })
  
  return imageUrls
}

function extractSecurityRelevantText(html: string): string {
  const threatKeywords = [
    'judi', 'gambling', 'casino', 'slot', 'togel', 'betting', 'poker',
    'scam', 'phishing', 'fraud', 'fake', 'penipuan', 'tipu',
    'money', 'uang', 'transfer', 'bank', 'payment', 'pembayaran',
    'lottery', 'lotre', 'bingo', 'sports', 'taruhan', 'bet',
    'crypto', 'bitcoin', 'investment', 'investasi', 'profit', 'keuntungan'
  ]
  
  let relevantText = ''
  
  const importantElements = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'div', 'a', 'li', 'td', 'th']
  
  importantElements.forEach(tag => {
    const regex = new RegExp(`<${tag}[^>]*>([^<]+)</${tag}>`, 'gi')
    const matches = html.match(regex)
    if (matches) {
      matches.forEach(match => {
        const textContent = match.replace(/<[^>]+>/g, '').trim()
        if (textContent.length > 0) {
          const hasThreatKeywords = threatKeywords.some(keyword => 
            textContent.toLowerCase().includes(keyword.toLowerCase())
          )
          
          if (hasThreatKeywords || textContent.length > 10) {
            relevantText += textContent + ' '
          }
        }
      })
    }
  })
  
  const metaElements = ['title', 'meta[name="description"]', 'meta[name="keywords"]']
  metaElements.forEach(selector => {
    if (selector.includes('[')) {
      const [tag, attr] = selector.split('[')
      const attrName = attr.replace(']', '')
      const regex = new RegExp(`<${tag}[^>]*${attrName}=["']([^"']+)["'][^>]*>`, 'gi')
      const matches = html.match(regex)
      if (matches) {
        matches.forEach(match => {
          const attrMatch = match.match(new RegExp(`${attrName}=["']([^"']+)["']`))
          if (attrMatch && attrMatch[1]) {
            relevantText += attrMatch[1] + ' '
          }
        })
      }
    } else {
      const regex = new RegExp(`<${selector}[^>]*>([^<]+)</${selector}>`, 'gi')
      const matches = html.match(regex)
      if (matches) {
        matches.forEach(match => {
          const textContent = match.replace(/<[^>]+>/g, '').trim()
          if (textContent.length > 0) {
            relevantText += textContent + ' '
          }
        })
      }
    }
  })
  
  return relevantText
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 1500)
}

function extractTextContent(html: string): string {
  return extractSecurityRelevantText(html)
}

function detectThreats(content: string): {
  phishing: boolean
  malware: boolean
  scam: boolean
  gambling: boolean
  adult: boolean
  violence: boolean
  drugs: boolean
  terrorism: boolean
  fraud: boolean
  spam: boolean
} {
  const threats = {
    phishing: false,
    malware: false,
    scam: false,
    gambling: false,
    adult: false,
    violence: false,
    drugs: false,
    terrorism: false,
    fraud: false,
    spam: false
  }
  
  const contentLower = content.toLowerCase()
  
  // Phishing detection
  if (contentLower.includes('login') && contentLower.includes('password') && 
      (contentLower.includes('bank') || contentLower.includes('paypal') || contentLower.includes('credit'))) {
    threats.phishing = true
  }
  
  // Gambling detection
  if (contentLower.includes('judi') || contentLower.includes('gambling') || contentLower.includes('casino') ||
      contentLower.includes('slot') || contentLower.includes('togel') || contentLower.includes('betting')) {
    threats.gambling = true
  }
  
  // Scam detection
  if (contentLower.includes('scam') || contentLower.includes('penipuan') || contentLower.includes('tipu') ||
      contentLower.includes('fake') || contentLower.includes('fraud')) {
    threats.scam = true
  }
  
  // Adult content
  if (contentLower.includes('adult') || contentLower.includes('porn') || contentLower.includes('sex')) {
    threats.adult = true
  }
  
  // Violence
  if (contentLower.includes('violence') || contentLower.includes('kekerasan') || contentLower.includes('weapon')) {
    threats.violence = true
  }
  
  // Drugs
  if (contentLower.includes('drug') || contentLower.includes('narkoba') || contentLower.includes('cocaine')) {
    threats.drugs = true
  }
  
  // Terrorism
  if (contentLower.includes('terror') || contentLower.includes('bom') || contentLower.includes('explosive')) {
    threats.terrorism = true
  }
  
  // Fraud
  if (contentLower.includes('investment') || contentLower.includes('profit') || contentLower.includes('keuntungan') ||
      contentLower.includes('money') || contentLower.includes('uang')) {
    threats.fraud = true
  }
  
  // Spam
  if (contentLower.includes('spam') || contentLower.includes('advertisement') || contentLower.includes('click here')) {
    threats.spam = true
  }
  
  return threats
}

function analyzeSecurity(url: string, html: string): {
  ssl: boolean
  httpHeaders: Record<string, string>
  cookies: string[]
  redirects: string[]
  externalLinks: string[]
  scripts: string[]
  iframes: string[]
} {
  const security = {
    ssl: url.startsWith('https://'),
    httpHeaders: {} as Record<string, string>,
    cookies: [] as string[],
    redirects: [] as string[],
    externalLinks: [] as string[],
    scripts: [] as string[],
    iframes: [] as string[]
  }
  
  const linkMatches = html.match(/<a[^>]*href=["']([^"']+)["'][^>]*>/gi)
  if (linkMatches) {
    linkMatches.forEach(match => {
      const hrefMatch = match.match(/href=["']([^"']+)["']/)
      if (hrefMatch && hrefMatch[1]) {
        const link = hrefMatch[1]
        if (link.startsWith('http') && !link.includes(new URL(url).hostname)) {
          security.externalLinks.push(link)
        }
      }
    })
  }

  const scriptMatches = html.match(/<script[^>]*src=["']([^"']+)["'][^>]*>/gi)
  if (scriptMatches) {
    scriptMatches.forEach(match => {
      const srcMatch = match.match(/src=["']([^"']+)["']/)
      if (srcMatch && srcMatch[1]) {
        security.scripts.push(srcMatch[1])
      }
    })
  }
  
  const iframeMatches = html.match(/<iframe[^>]*src=["']([^"']+)["'][^>]*>/gi)
  if (iframeMatches) {
    iframeMatches.forEach(match => {
      const srcMatch = match.match(/src=["']([^"']+)["']/)
      if (srcMatch && srcMatch[1]) {
        security.iframes.push(srcMatch[1])
      }
    })
  }
  
  return security
}

async function analyzeTechnical(url: string, html: string): Promise<{
  server: string
  framework: string
  cms: string
  hosting: string
  ip: string
  country: string
  asn: string
  domainAge: number
  sslIssuer: string
  sslExpiry: string
  registrar: string
  creationDate: string
  expirationDate: string
  updatedDate: string
  nameServers: string[]
  domainStatus: string[]
  whoisServer: string
  dnssec: string
}> {
  const technical = {
    server: 'Unknown',
    framework: 'Unknown',
    cms: 'Unknown',
    hosting: 'Unknown',
    ip: 'Unknown',
    country: 'Unknown',
    asn: 'Unknown',
    domainAge: 0,
    sslIssuer: 'Unknown',
    sslExpiry: 'Unknown',
    registrar: 'Unknown',
    creationDate: 'Unknown',
    expirationDate: 'Unknown',
    updatedDate: 'Unknown',
    nameServers: [],
    domainStatus: [],
    whoisServer: 'Unknown',
    dnssec: 'Unknown'
  }
  
  if (html.includes('next.js') || html.includes('_next')) {
    technical.framework = 'Next.js'
  } else if (html.includes('react')) {
    technical.framework = 'React'
  } else if (html.includes('vue')) {
    technical.framework = 'Vue.js'
  } else if (html.includes('angular')) {
    technical.framework = 'Angular'
  } else if (html.includes('wordpress')) {
    technical.framework = 'WordPress'
    technical.cms = 'WordPress'
  }
  
  if (html.includes('vercel') || url.includes('vercel.app')) {
    technical.hosting = 'Vercel'
  } else if (html.includes('netlify') || url.includes('netlify.app')) {
    technical.hosting = 'Netlify'
  } else if (html.includes('github') || url.includes('github.io')) {
    technical.hosting = 'GitHub Pages'
  }

    try {
      const urlObj = new URL(url)
      const domain = urlObj.hostname
      console.log(`[DEBUG-TEST] Extracting domain for WHOIS: ${domain}`)
      
      if (process.env.WHOIS_API) {
        console.log(`[DEBUG-TEST] WHOIS API key found, fetching data for: ${domain}`)
        try {
          const baseUrl = process.env.NODE_ENV === 'production' 
            ? process.env.NEXTAUTH_URL
            : 'http://localhost:3000'
          
          const whoisUrl = `${baseUrl}/api/whois?domain=${domain}`
                      console.log(`[DEBUG-TEST] Fetching WHOIS from: ${whoisUrl}`)
          
          const whoisResponse = await fetch(whoisUrl, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json'
            }
          })
                      console.log(`[DEBUG-TEST] WHOIS response status: ${whoisResponse.status}`)
          
          if (whoisResponse.ok) {
            const whoisData = await whoisResponse.json()
                          console.log(`[DEBUG-TEST] WHOIS response data:`, JSON.stringify(whoisData, null, 2))
            
            if (whoisData.success && whoisData.data) {
              const whois = whoisData.data

              technical.registrar = whois.registrar || 'Unknown'
              technical.creationDate = whois.creation_date || 'Unknown'
              technical.expirationDate = whois.expiration_date || 'Unknown'
              technical.updatedDate = whois.updated_date || 'Unknown'
              technical.nameServers = whois.name_servers || []
              technical.domainStatus = whois.status || []
              technical.whoisServer = whois.whois_server || 'Unknown'
              technical.dnssec = whois.dnssec || 'Unknown'
              if (whois.creation_date) {
                const creationDate = new Date(whois.creation_date)
                const now = new Date()
                const diffTime = Math.abs(now.getTime() - creationDate.getTime())
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
                technical.domainAge = diffDays
              }
              
                              console.log(`[DEBUG-TEST] WHOIS data successfully integrated for ${domain}:`, {
                registrar: technical.registrar,
                creationDate: technical.creationDate,
                domainAge: technical.domainAge,
                nameServers: technical.nameServers.length,
                domainStatus: technical.domainStatus.length
              })
            } else {
                              console.log(`[DEBUG-TEST] WHOIS data not successful for ${domain}:`, whoisData)
            }
          } else {
            const errorText = await whoisResponse.text()
                          console.log(`[DEBUG-TEST] WHOIS API request failed for ${domain}: ${whoisResponse.status} - ${errorText}`)
          }
        } catch (whoisError) {
                      console.log(`[DEBUG-TEST] WHOIS lookup failed for ${domain}:`, whoisError)
        }
      } else {
        console.log(`[DEBUG-TEST] WHOIS API key not found, skipping WHOIS lookup for ${domain}`)
      }
    } catch (urlError) {
              console.log(`[DEBUG-TEST] URL parsing failed for WHOIS:`, urlError)
    }
  
  return technical
}

function getAnalysisPrompt(language: string, url: string, title: string, content: string): string {
  const prompts = {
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
  "summary": "Ringkasan analisis yang ringkas namun informatif, menjelaskan temuan utama dan konteks website",
  "reasoning": "Penjelasan mendalam tentang penilaian risiko, termasuk analisis konten, pola yang diamati, dan kesimpulan berdasarkan bukti yang ditemukan. Gunakan bahasa yang profesional dan mudah dipahami."
}

**Panduan Analisis:**
- Fokus pada bukti konkret dari konten website
- Berikan penilaian yang objektif dan berdasarkan fakta
- Jelaskan mengapa website dikategorikan aman atau berisiko
- Gunakan terminologi keamanan yang tepat
- Berikan insight yang berguna untuk pengguna

Buat analisis yang natural, profesional, dan memberikan nilai tambah bagi pembaca.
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
  "summary": "Concise yet informative analysis summary, explaining key findings and website context",
  "reasoning": "Detailed explanation of risk assessment, including content analysis, observed patterns, and conclusions based on evidence found. Use professional and accessible language."
}

**Analysis Guidelines:**
- Focus on concrete evidence from website content
- Provide objective assessment based on facts
- Explain why website is categorized as safe or risky
- Use appropriate security terminology
- Provide insights valuable to users

Create analysis that is natural, professional, and adds value to readers.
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
  "summary": "Ringkasan analisis yang ringkas namun informatif, menjelaskan penemuan utama dan konteks laman web",
  "reasoning": "Penjelasan mendalam tentang penilaian risiko, termasuk analisis kandungan, corak yang diperhatikan, dan kesimpulan berdasarkan bukti yang ditemui. Gunakan bahasa yang profesional dan mudah difahami."
}

**Panduan Analisis:**
- Fokus pada bukti konkrit dari kandungan laman web
- Berikan penilaian yang objektif dan berdasarkan fakta
- Jelaskan mengapa laman web dikategorikan selamat atau berisiko
- Gunakan terminologi keselamatan yang tepat
- Berikan insight yang berguna untuk pengguna

Buat analisis yang natural, profesional, dan memberikan nilai tambah bagi pembaca.
`
  }

  return prompts[language as keyof typeof prompts] || prompts.id
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  
  try {
    const { url, language = "id", regenerate = false } = await request.json()
    
    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 })
    }

    if (!["id", "en", "ms"].includes(language)) {
      return NextResponse.json({ error: "Invalid language. Must be 'id', 'en', or 'ms'" }, { status: 400 })
    }

    let crawlTime = 0
    let aiTime = 0


    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB_NAME || "cyber-detector")
    const collection = db.collection("analysis_history")



    if (!regenerate) {
      const existingAnalysis = await collection.findOne({ url: url })
      if (existingAnalysis) {
        console.log(`[DEBUG-TEST] 📋 Found existing analysis for ${url}, returning cached result`)
        return NextResponse.json(existingAnalysis)
      }
    } else {
      console.log(`[DEBUG-TEST] Regenerate requested for ${url}, forcing new analysis`)
    }

    // Step 1: Scrape website content using Firecrawl with fallback
    console.log(`[DEBUG-TEST] Starting threat analysis for: ${url}`)
    console.log(`[DEBUG-TEST] Analysis language: ${language}`)
    console.log(`[DEBUG-TEST] Initializing Firecrawl web crawler...`)

    let firecrawlData: FirecrawlResponse | null = null
    let crawlMethod = 'firecrawl'
    let htmlContent = ''
    
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 seconds timeout

    const firecrawlResponse = await fetch(`${FIRECRAWL_BASE_URL}/v0/scrape`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${FIRECRAWL_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url: url,
        pageOptions: {
          onlyMainContent: true,
            includeHtml: true,
            waitFor: 3000,
            timeout: 25000,
          },
          crawlerOptions: {
            maxRequests: 1,
            maxConcurrency: 1,
          }
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (firecrawlResponse.ok) {
        const responseData = await firecrawlResponse.json()
        if (responseData.success && responseData.data) {
          firecrawlData = responseData
          htmlContent = responseData.data.html || responseData.data.content
          console.log(`[DEBUG-TEST] Firecrawl successful - content length: ${responseData.data.content.length} characters`)
        }
      }
    } catch (firecrawlError) {
      console.log(`[DEBUG-TEST] Firecrawl failed: ${firecrawlError instanceof Error ? firecrawlError.message : 'Unknown error'}`)
      console.log(`[DEBUG-TEST] Falling back to direct fetch...`)
    }

    // Fallback: Direct fetch if Firecrawl fails
    if (!firecrawlData || !firecrawlData.success || !firecrawlData.data) {
      try {
        crawlMethod = 'direct-fetch'
        console.log(`[DEBUG-TEST] Using direct fetch fallback for: ${url}`)
        
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 15000) // 15 seconds timeout
        
        const directResponse = await fetch(url, {
          method: 'GET',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          },
          signal: controller.signal,
        })
        
        clearTimeout(timeoutId)
        
        if (directResponse.ok) {
          htmlContent = await directResponse.text()
          const textContent = extractTextContent(htmlContent)
          
          firecrawlData = {
            success: true,
            data: {
              content: textContent,
              metadata: {
                title: extractTitle(htmlContent),
                description: extractDescription(htmlContent),
                language: 'en',
                sourceURL: url
              }
            }
          }
          
          console.log(`[DEBUG-TEST] Direct fetch successful - content length: ${textContent.length} characters`)
        } else {
          throw new Error(`Direct fetch failed: ${directResponse.status} ${directResponse.statusText}`)
        }
        
      } catch (fallbackError) {
        console.error(`[DEBUG-TEST] Both Firecrawl and fallback failed:`, fallbackError)
        throw new Error(`Website analysis failed: Cannot access ${url}. Both Firecrawl API and direct fetch failed.`)
      }
    }

    if (!firecrawlData || !firecrawlData.success || !firecrawlData.data) {
      throw new Error('Failed to extract website content from both methods')
    }

    const websiteData = firecrawlData.data

    crawlTime = Date.now() - startTime
    console.log(`[DEBUG-TEST] Web content extracted successfully using ${crawlMethod} in ${crawlTime}ms`)
    console.log(`[DEBUG-TEST] Crawled content length: ${websiteData.content.length} characters`)
    const threatKeywords = ['judi', 'gambling', 'casino', 'slot', 'togel', 'betting', 'poker', 'scam', 'phishing', 'fraud']
    const foundKeywords = threatKeywords.filter(keyword => 
      websiteData.content.toLowerCase().includes(keyword.toLowerCase())
    )
    
    if (foundKeywords.length > 0) {
              console.log(`[DEBUG-TEST] Found potential threat keywords: ${foundKeywords.join(', ')}`)
    } else {
              console.log(`[DEBUG-TEST] No obvious threat keywords detected`)
    }
    
    console.log(`[DEBUG-TEST] 🧠 Initializing Lunos AI analysis engine...`)

    const analysisPrompt = getAnalysisPrompt(language, url, websiteData.metadata.title || "Unknown", websiteData.content.substring(0, 4000))

    const aiStartTime = Date.now()
    const aiResponse = await lunosClient.chat.createCompletion({
      model: "openai/gpt-4.1",
      messages: [{ role: "user", content: analysisPrompt }],
      temperature: 0.3,
    })

    aiTime = Date.now() - aiStartTime
    console.log(`[DEBUG-TEST] 🤖 AI analysis completed in ${aiTime}ms`)
    console.log(`[DEBUG-TEST] 🔍 AI response received, parsing results...`)

    let analysisResult
    try {
      const aiContent = aiResponse.choices[0].message.content
      const jsonMatch = aiContent.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        analysisResult = JSON.parse(jsonMatch[0])
      } else {
        throw new Error("No valid JSON found in AI response")
      }
    } catch (parseError) {
      console.error("[DEBUG-TEST] ❌ Failed to parse AI response:", parseError)
      analysisResult = {
        riskLevel: "medium",
        riskScore: 50,
        categories: ["Unknown"],
        indicators: ["Cannot parse detailed analysis"],
        summary: "Analysis completed but detailed results cannot be parsed. Manual review recommended.",
        reasoning: "Failed to parse AI response",
      }
    }

    const threats = detectThreats(websiteData.content)
    const security = analyzeSecurity(url, htmlContent)
    const technical = await analyzeTechnical(url, htmlContent)

    console.log(`[DEBUG-TEST] Technical analysis completed for ${url}:`, {
      framework: technical.framework,
      hosting: technical.hosting,
      registrar: technical.registrar,
      creationDate: technical.creationDate,
      domainAge: technical.domainAge,
      nameServers: technical.nameServers.length,
      domainStatus: technical.domainStatus.length
    })
    
    const enhancedMetadata = {
      title: websiteData.metadata.title,
      description: websiteData.metadata.description,
      language: websiteData.metadata.language,
      keywords: extractKeywords(htmlContent),
      author: extractAuthor(htmlContent),
      robots: extractRobots(htmlContent),
      viewport: extractViewport(htmlContent)
    }

    console.log(`[DEBUG-TEST] 🤖 Starting enhanced ML analysis for ${url}`)
    const mlStartTime = Date.now()
    const behavioralData = {
      loadTime: crawlTime,
      redirectCount: extractExternalLinks(htmlContent),
      externalLinks: extractExternalLinks(htmlContent),
      hasPopups: htmlContent.includes('popup') || htmlContent.includes('modal'),
      hasAutoPlay: htmlContent.includes('autoplay') || htmlContent.includes('autoplay="true"')
    }
    const behavioralAnalysis = await mlService.analyzeBehavior(url, behavioralData)
    console.log(`[DEBUG-TEST] 🔍 Behavioral analysis completed: ${behavioralAnalysis.riskLevel} risk`)
  
    const imageUrls = extractImageUrls(htmlContent)
    const imageAnalysis = await mlService.analyzeImages(imageUrls)
    console.log(`[DEBUG-TEST] Image analysis completed: ${imageAnalysis.length} images processed`)
    const enhancedNLP = await mlService.enhancedNLP(websiteData.content, language)
    console.log(`[DEBUG-TEST] 📝 Enhanced NLP completed: ${enhancedNLP.category} with ${enhancedNLP.confidence} confidence`)
    console.log(`[DEBUG-TEST] Starting Unli.dev AI analysis for ${url}`)
    const unliStartTime = Date.now()
    
    let unliAnalysis = null
    try {
      unliAnalysis = await unliService.analyzeWebsite({
        url: url,
        content: websiteData.content.substring(0, 3000),
        language: language,
        metadata: {
          title: websiteData.metadata.title || 'Unknown',
          description: websiteData.metadata.description || '',
          language: websiteData.metadata.language || 'en',
          sourceURL: url
        }
      })
              console.log(`[DEBUG-TEST] Unli.dev analysis completed: ${unliAnalysis.riskLevel} risk`)
    } catch (unliError) {
      console.warn(`[DEBUG-TEST] Unli.dev analysis failed: ${unliError instanceof Error ? unliError.message : 'Unknown error'}`)
      unliAnalysis = {
        riskLevel: 'medium',
        riskScore: 50,
        categories: ['Analysis failed'],
        indicators: ['Unli.dev service unavailable'],
        summary: 'Unli.dev analysis could not be completed',
        reasoning: 'Service temporarily unavailable',
        confidence: 0,
        aiModel: 'unli-auto',
        processingTime: 0
      }
    }
    
    const unliTime = Date.now() - unliStartTime
          console.log(`[DEBUG-TEST] Unli.dev analysis completed in ${unliTime}ms`)
    
    const mlTime = Date.now() - mlStartTime
          console.log(`[DEBUG-TEST] ML analysis completed in ${mlTime}ms`)
    const result = {
      url: url,
      language: language,
      riskLevel: analysisResult.riskLevel,
      riskScore: analysisResult.riskScore,
      categories: analysisResult.categories || [],
      indicators: analysisResult.indicators || [],
      summary: analysisResult.summary || "Analysis completed",
      reasoning: analysisResult.reasoning || "Analysis completed",
      timestamp: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      metadata: enhancedMetadata,
      performance: {
        totalTime: Date.now() - startTime,
        crawlTime: crawlTime,
        aiTime: aiTime,
        mlTime: mlTime,
        unliTime: unliTime
      },
      threats: threats,
      security: security,
      technical: technical,
      behavioralAnalysis: behavioralAnalysis,
      imageAnalysis: imageAnalysis,
      enhancedNLP: enhancedNLP,
      unliAnalysis: unliAnalysis
    }

    // Save to dv
    try {
      await collection.insertOne(result)
      console.log(`[DEBUG-TEST] Analysis saved to database for ${url}`)
    } catch (dbError) {
      console.error("[DEBUG-TEST] Failed to save to database:", dbError)
    }

    const totalTime = Date.now() - startTime
          console.log(`[DEBUG-TEST] Analysis completed for ${url}`)
          console.log(`[DEBUG-TEST] Analysis language: ${language}`)
      console.log(`[DEBUG-TEST] Risk Level: ${result.riskLevel.toUpperCase()}`)
      console.log(`[DEBUG-TEST] Risk Score: ${result.riskScore}/100`)
          console.log(`[DEBUG-TEST] Threats Detected: ${Object.values(threats).filter(Boolean).length}`)
      console.log(`[DEBUG-TEST] Security Analysis: ${Object.keys(security).length} checks performed`)
    console.log(`[DEBUG-TEST] Technical Analysis: ${Object.keys(technical).length} details extracted`)
    if (unliAnalysis) {
              console.log(`[DEBUG-TEST] Unli.dev Analysis: ${unliAnalysis.riskLevel.toUpperCase()} risk, ${unliAnalysis.confidence} confidence`)
    }
          console.log(`[DEBUG-TEST] Total execution time: ${totalTime}ms`)
      console.log(`[DEBUG-TEST] Comprehensive threat assessment ready for client`)

    return NextResponse.json(result)
  } catch (error) {
    const totalTime = Date.now() - startTime
          console.error(`[DEBUG-TEST] Analysis failed after ${totalTime}ms:`, error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Analysis failed",
        details: "Please check URL and try again",
        performance: {
          totalTime: totalTime,
        }
      },
      { status: 500 },
    )
  }
}
