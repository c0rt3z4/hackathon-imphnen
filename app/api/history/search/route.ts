import { NextRequest, NextResponse } from 'next/server'
import { clientPromise } from '@/lib/mongodb'

export async function GET(request: NextRequest) {
  try {
    if (!process.env.MONGODB_DB_NAME) {
      throw new Error('MONGODB_DB_NAME environment variable is not set')
    }
    
    const { searchParams } = new URL(request.url)
    const url = searchParams.get('url')
    const id = searchParams.get('id')
    
    if (!url && !id) {
      return NextResponse.json({ error: 'URL or ID parameter required' }, { status: 400 })
    }
    
    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB_NAME)
    const collection = db.collection("analysis_history")
    
    let existingAnalysis
    
    if (id) {
      
      const { ObjectId } = await import('mongodb')
      try {
        existingAnalysis = await collection.findOne({ _id: new ObjectId(id) })
      } catch {
        
        existingAnalysis = null
      }
    } else if (url) {
      
      existingAnalysis = await collection.findOne({ url: url })
    }
    
    if (existingAnalysis) {
      return NextResponse.json({ found: true, data: existingAnalysis })
    }
    
    return NextResponse.json({ found: false })
  } catch {
    return NextResponse.json({ error: 'Failed to search history' }, { status: 500 })
  }
} 