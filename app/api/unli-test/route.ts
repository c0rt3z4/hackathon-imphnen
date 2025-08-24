import { type NextRequest, NextResponse } from "next/server"
import { UnliService } from "@/lib/unli-service"

export async function POST(request: NextRequest) {
  try {
    const { content, language = "id" } = await request.json()
    
    if (!content) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 })
    }

    const unliService = new UnliService()
    
    console.log(`[UNLI-TEST] 🧪 Testing Unli.dev integration...`)
    
    const result = await unliService.analyzeWebsite({
      url: 'test-url',
      content: content,
      language: language,
      metadata: { title: 'Test Analysis' }
    })
    
          console.log(`[UNLI-TEST] Analysis completed successfully`)
    
    return NextResponse.json({
      success: true,
      data: result,
      message: 'Unli.dev integration test successful'
    })
    
  } catch (error) {
          console.error(`[UNLI-TEST] Test failed:`, error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Test failed",
        details: "Please check Unli.dev configuration"
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Unli.dev Test API",
    usage: "POST with content and language",
    example: {
      content: "Sample website content to analyze",
      language: "id"
    }
  })
}
