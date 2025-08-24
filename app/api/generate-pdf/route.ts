import { type NextRequest, NextResponse } from "next/server"
import { PDFService } from "@/lib/pdf-service"
import { clientPromise } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

interface AnalysisData {
  _id: ObjectId
  url: string
  riskLevel: string
  riskScore: number
  categories: string[]
  indicators: string[]
  summary: string
  timestamp: string
  createdAt: Date
  performance?: {
    totalTime?: number
    crawlTime?: number
    aiTime?: number
  }
  behavioralAnalysis?: Record<string, unknown>
  imageAnalysis?: Record<string, unknown>
}

export async function POST(request: NextRequest) {
  try {
    const { analysisId, template, reportType } = await request.json()
    
    if (!analysisId) {
      return NextResponse.json(
        { error: "Analysis ID is required" },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db = client.db("cyber-detector")
    const collection = db.collection("analysis-history")

    let pdfBuffer: Uint8Array

    if (reportType === 'scheduled') {
      const analyses = await collection.find({
        createdAt: {
          $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      }).toArray()

      if (analyses.length === 0) {
        return NextResponse.json(
          { error: "No analysis data found for scheduled report" },
          { status: 404 }
        )
      }

      const pdfService = new PDFService()
      pdfBuffer = await pdfService.generateScheduledReport(analyses as AnalysisData[], template || {})
    } else {
      const analysis = await collection.findOne({ _id: new (analysisId) })
      
      if (!analysis) {
        return NextResponse.json(
          { error: "Analysis not found" },
          { status: 404 }
        )
      }

      const pdfService = new PDFService()
      pdfBuffer = await pdfService.generateReport(analysis as AnalysisData, template || {})
    }

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="cyber-detector-report-${Date.now()}.pdf"`,
        'Content-Length': pdfBuffer.length.toString()
      }
    })

  } catch (error) {
    console.error("[PDF] PDF generation failed:", error)
    return NextResponse.json(
      {
        error: "Failed to generate PDF report",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const analysisId = searchParams.get('id')
    
    if (!analysisId) {
      return NextResponse.json(
        { error: "Analysis ID is required" },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db = client.db("cyber-detector")
    const collection = db.collection("analysis-history")

    const analysis = await collection.findOne({ _id: new ObjectId(analysisId) })
    
    if (!analysis) {
      return NextResponse.json(
        { error: "Analysis not found" },
        { status: 404 }
      )
    }

    const templates = [
      {
        name: 'Standard',
        description: 'Complete analysis report with all details',
        includeExecutiveSummary: true,
        includeTechnicalDetails: true,
        includeCharts: false,
        customStyling: false
      },
      {
        name: 'Executive',
        description: 'High-level summary for management',
        includeExecutiveSummary: true,
        includeTechnicalDetails: false,
        includeCharts: false,
        customStyling: true
      },
      {
        name: 'Technical',
        description: 'Detailed technical analysis',
        includeExecutiveSummary: false,
        includeTechnicalDetails: true,
        includeCharts: true,
        customStyling: false
      },
      {
        name: 'Minimal',
        description: 'Brief overview only',
        includeExecutiveSummary: true,
        includeTechnicalDetails: false,
        includeCharts: false,
        customStyling: false
      }
    ]

    return NextResponse.json({
      analysis: {
        id: analysis._id,
        url: analysis.url,
        riskLevel: analysis.riskLevel,
        riskScore: analysis.riskScore,
        categories: analysis.categories,
        timestamp: analysis.timestamp
      },
      templates,
      message: "PDF generation ready"
    })

  } catch (error) {
    console.error("[PDF] Template fetch failed:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch templates",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    )
  }
} 