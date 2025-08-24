import { type NextRequest, NextResponse } from "next/server"
import { setupSupabaseTables } from "@/lib/supabase-setup"

export async function POST(request: NextRequest) {
  try {
    console.log("[ML-SETUP] Starting ML database setup...")
    
    const success = await setupSupabaseTables()
    
    if (success) {
      return NextResponse.json({
        success: true,
        message: "ML database setup completed successfully",
        timestamp: new Date().toISOString()
      })
    } else {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to setup ML database",
          timestamp: new Date().toISOString()
        },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error("[ML-SETUP] Setup failed:", error)
    return NextResponse.json(
      {
        success: false,
        error: "ML database setup failed",
        details: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    return NextResponse.json({
      message: "ML Database Setup API",
      endpoints: {
        "POST /": "Setup ML database tables",
        "GET /": "Get API information"
      },
      features: [
        "Behavioral patterns table",
        "Threat patterns table", 
        "User models table",
        "Default Indonesian threat patterns"
      ]
    })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to get API info" },
      { status: 500 }
    )
  }
} 