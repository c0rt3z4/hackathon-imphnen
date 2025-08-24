import jsPDF from 'jspdf'
import 'jspdf-autotable'

interface ReportData {
  url: string
  riskLevel: string
  riskScore: number
  categories: string[]
  indicators: string[]
  summary: string
  timestamp: string
  performance?: {
    totalTime?: number
    crawlTime?: number
    aiTime?: number
  }
  behavioralAnalysis?: Record<string, unknown>
  imageAnalysis?: Array<{
    hasGamblingContent: boolean
    hasScamIndicators: boolean
    confidence: number
    detectedElements: string[]
  }>
}

interface ReportTemplate {
  name: string
  includeExecutiveSummary: boolean
  includeTechnicalDetails: boolean
  includeCharts: boolean
  customStyling: boolean
}

export class PDFService {
  private doc: jsPDF
  private currentY: number = 20
  private margin: number = 20
  private contentWidth: number = 170

  constructor() {
    this.doc = new jsPDF()
    this.setupDocument()
  }

  private setupDocument() {
    this.doc.setFont('helvetica')
    this.doc.setFontSize(12)
  }

  async generateReport(data: ReportData, template: ReportTemplate = this.getDefaultTemplate()): Promise<Uint8Array> {
    this.addHeader(data.url)
    this.addExecutiveSummary(data, template)
    this.addRiskAssessment(data)
    this.addDetailedAnalysis(data, template)
    this.addTechnicalDetails(data, template)
    this.addFooter(data.timestamp)

    const arrayBuffer = this.doc.output('arraybuffer')
    return new Uint8Array(arrayBuffer)
  }

  private getDefaultTemplate(): ReportTemplate {
    return {
      name: 'Standard',
      includeExecutiveSummary: true,
      includeTechnicalDetails: true,
      includeCharts: false,
      customStyling: false
    }
  }

  private addHeader(url: string) {
    this.doc.setFontSize(20)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('CyberDetector ID - Security Report', this.margin, this.currentY)
    
    this.currentY += 10
    this.doc.setFontSize(12)
    this.doc.setFont('helvetica', 'normal')
    this.doc.text(`URL: ${url}`, this.margin, this.currentY)
    
    this.currentY += 20
  }

  private addExecutiveSummary(data: ReportData, template: ReportTemplate) {
    if (!template.includeExecutiveSummary) return

    this.doc.setFontSize(16)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('Executive Summary', this.margin, this.currentY)
    this.currentY += 10

    this.doc.setFontSize(10)
    this.doc.setFont('helvetica', 'normal')
    
    const riskColor = this.getRiskColor(data.riskLevel)
    this.doc.setTextColor(riskColor.r, riskColor.g, riskColor.b)
    
    this.doc.text(`Risk Level: ${data.riskLevel.toUpperCase()}`, this.margin, this.currentY)
    this.currentY += 5
    
    this.doc.text(`Risk Score: ${data.riskScore}/100`, this.margin, this.currentY)
    this.currentY += 5
    
    this.doc.setTextColor(0, 0, 0)
    
    const summaryLines = this.doc.splitTextToSize(data.summary, this.contentWidth)
    this.doc.text(summaryLines, this.margin, this.currentY)
    this.currentY += (summaryLines.length * 5) + 15
  }

  private addRiskAssessment(data: ReportData) {
    this.doc.setFontSize(16)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('Risk Assessment', this.margin, this.currentY)
    this.currentY += 10

    this.doc.setFontSize(10)
    this.doc.setFont('helvetica', 'normal')

    const barWidth = 100
    const barHeight = 8
    const barX = this.margin + 20
    
    this.doc.text('Risk Level:', this.margin, this.currentY)
    this.currentY += 5
    
    this.doc.setFillColor(200, 200, 200)
    this.doc.rect(barX, this.currentY, barWidth, barHeight, 'F')
    
    const riskColor = this.getRiskColor(data.riskLevel)
    this.doc.setFillColor(riskColor.r, riskColor.g, riskColor.b)
    
    const fillWidth = (data.riskScore / 100) * barWidth
    this.doc.rect(barX, this.currentY, fillWidth, barHeight, 'F')
    
    this.currentY += 15

    this.doc.text('Threat Categories:', this.margin, this.currentY)
    this.currentY += 5
    
    data.categories.forEach(category => {
      this.doc.text(`• ${category}`, this.margin + 10, this.currentY)
      this.currentY += 5
    })
    
    this.currentY += 10
  }

  private addDetailedAnalysis(data: ReportData, template: ReportTemplate) {
    this.doc.setFontSize(16)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('Detailed Analysis', this.margin, this.currentY)
    this.currentY += 10

    this.doc.setFontSize(10)
    this.doc.setFont('helvetica', 'normal')

    this.doc.text('Security Indicators:', this.margin, this.currentY)
    this.currentY += 5
    
    data.indicators.forEach(indicator => {
      this.doc.text(`• ${indicator}`, this.margin + 10, this.currentY)
      this.currentY += 5
    })
    
    this.currentY += 10

    if (data.behavioralAnalysis && template.includeTechnicalDetails) {
      this.doc.text('Behavioral Analysis:', this.margin, this.currentY)
      this.currentY += 5
      
      const behavior = data.behavioralAnalysis
      if (typeof behavior.loadTime === 'number') {
        this.doc.text(`• Load Time: ${behavior.loadTime}ms`, this.margin + 10, this.currentY)
        this.currentY += 5
      }
      if (typeof behavior.redirectCount === 'number') {
        this.doc.text(`• Redirects: ${behavior.redirectCount}`, this.margin + 10, this.currentY)
        this.currentY += 5
      }
      if (typeof behavior.externalLinks === 'number') {
        this.doc.text(`• External Links: ${behavior.externalLinks}`, this.margin + 10, this.currentY)
        this.currentY += 5
      }
      
      if (Array.isArray(behavior.suspiciousPatterns) && behavior.suspiciousPatterns.length > 0) {
        this.doc.text('Suspicious Patterns:', this.margin + 10, this.currentY)
        this.currentY += 5
        behavior.suspiciousPatterns.forEach((pattern: unknown) => {
          if (typeof pattern === 'string') {
            this.doc.text(`  - ${pattern}`, this.margin + 20, this.currentY)
            this.currentY += 5
          }
        })
      }
      
      this.currentY += 10
    }

    if (data.imageAnalysis && template.includeTechnicalDetails) {
      this.doc.text('Image Analysis:', this.margin, this.currentY)
      this.currentY += 5
      
      data.imageAnalysis.forEach((img, index) => {
        this.doc.text(`Image ${index + 1}:`, this.margin + 10, this.currentY)
        this.currentY += 5
        this.doc.text(`  • Gambling Content: ${img.hasGamblingContent ? 'Yes' : 'No'}`, this.margin + 20, this.currentY)
        this.currentY += 5
        this.doc.text(`  • Scam Indicators: ${img.hasScamIndicators ? 'Yes' : 'No'}`, this.margin + 20, this.currentY)
        this.currentY += 5
        this.doc.text(`  • Confidence: ${(img.confidence * 100).toFixed(1)}%`, this.margin + 20, this.currentY)
        this.currentY += 5
      })
      
      this.currentY += 10
    }
  }

  private addTechnicalDetails(data: ReportData, template: ReportTemplate) {
    if (!template.includeTechnicalDetails) return

    this.doc.setFontSize(16)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('Technical Details', this.margin, this.currentY)
    this.currentY += 10

    this.doc.setFontSize(10)
    this.doc.setFont('helvetica', 'normal')

    if (data.performance) {
      this.doc.text('Performance Metrics:', this.margin, this.currentY)
      this.currentY += 5
      
      if (typeof data.performance.totalTime === 'number') {
        this.doc.text(`• Total Analysis Time: ${data.performance.totalTime}ms`, this.margin + 10, this.currentY)
        this.currentY += 5
      }
      if (typeof data.performance.crawlTime === 'number') {
        this.doc.text(`• Web Crawling Time: ${data.performance.crawlTime}ms`, this.margin + 10, this.currentY)
        this.currentY += 5
      }
      if (typeof data.performance.aiTime === 'number') {
        this.doc.text(`• AI Analysis Time: ${data.performance.aiTime}ms`, this.margin + 10, this.currentY)
        this.currentY += 10
      }
    }

    this.doc.text('Analysis Metadata:', this.margin, this.currentY)
    this.currentY += 5
    this.doc.text(`• Analysis Date: ${new Date(data.timestamp).toLocaleString('id-ID')}`, this.margin + 10, this.currentY)
    this.currentY += 5
    this.doc.text(`• Report Generated: ${new Date().toLocaleString('id-ID')}`, this.margin + 10, this.currentY)
    this.currentY += 5
    this.doc.text(`• Report Template: ${template.name}`, this.margin + 10, this.currentY)
    
    this.currentY += 15
  }

  private addFooter(timestamp: string) {
    const pageCount = this.doc.getNumberOfPages()
    
    for (let i = 1; i <= pageCount; i++) {
      this.doc.setPage(i)
      
      this.doc.setFontSize(8)
      this.doc.setTextColor(100, 100, 100)
      this.doc.text(
        `CyberDetector ID - Page ${i} of ${pageCount}`,
        this.margin,
        290
      )
      this.doc.text(
        `Generated on ${new Date().toLocaleString('id-ID')}`,
        this.margin,
        295
      )
    }
  }

  private getRiskColor(riskLevel: string): { r: number, g: number, b: number } {
    switch (riskLevel.toLowerCase()) {
      case 'critical':
        return { r: 220, g: 38, b: 38 }
      case 'high':
        return { r: 245, g: 101, b: 101 }
      case 'medium':
        return { r: 245, g: 158, b: 11 }
      case 'low':
        return { r: 34, g: 197, b: 94 }
      default:
        return { r: 100, g: 100, b: 100 }
    }
  }

  async generateScheduledReport(data: ReportData[]): Promise<Uint8Array> {
    this.doc = new jsPDF()
    this.setupDocument()
    this.currentY = 20

    this.addHeader('Scheduled Security Report')
    this.addScheduledSummary(data)
    this.addScheduledDetails(data)
    this.addFooter(new Date().toISOString())

    const arrayBuffer = this.doc.output('arraybuffer')
    return new Uint8Array(arrayBuffer)
  }

  private addScheduledSummary(data: ReportData[]) {
    this.doc.setFontSize(16)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('Scheduled Report Summary', this.margin, this.currentY)
    this.currentY += 10

    this.doc.setFontSize(10)
    this.doc.setFont('helvetica', 'normal')

    const totalSites = data.length
    const highRiskSites = data.filter(d => d.riskLevel === 'high' || d.riskLevel === 'critical').length
    const avgRiskScore = data.reduce((sum, d) => sum + d.riskScore, 0) / totalSites

    this.doc.text(`Total Websites Analyzed: ${totalSites}`, this.margin, this.currentY)
    this.currentY += 5
    this.doc.text(`High Risk Sites: ${highRiskSites}`, this.margin, this.currentY)
    this.currentY += 5
    this.doc.text(`Average Risk Score: ${avgRiskScore.toFixed(1)}/100`, this.margin, this.currentY)
    this.currentY += 15
  }

  private addScheduledDetails(data: ReportData[]) {
    this.doc.setFontSize(16)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('Detailed Results', this.margin, this.currentY)
    this.currentY += 10

    this.doc.setFontSize(10)
    this.doc.setFont('helvetica', 'normal')

    data.forEach((site, index) => {
      if (this.currentY > 250) {
        this.doc.addPage()
        this.currentY = 20
      }

      this.doc.text(`${index + 1}. ${site.url}`, this.margin, this.currentY)
      this.currentY += 5
      this.doc.text(`   Risk: ${site.riskLevel} (${site.riskScore}/100)`, this.margin + 10, this.currentY)
      this.currentY += 5
      this.doc.text(`   Categories: ${site.categories.join(', ')}`, this.margin + 10, this.currentY)
      this.currentY += 10
    })
  }
} 