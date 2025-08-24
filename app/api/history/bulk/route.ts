import { NextRequest, NextResponse } from 'next/server'
import { clientPromise } from '@/lib/mongodb'

export async function DELETE(request: NextRequest) {
  try {
    if (!process.env.MONGODB_DB_NAME) {
      throw new Error('MONGODB_DB_NAME environment variable is not set')
    }
    
    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')
    
    if (action !== 'clear-all') {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB_NAME)
    const collection = db.collection("analysis_history")
    
    const result = await collection.deleteMany({})
    
    return NextResponse.json({ 
      success: true, 
      message: `Cleared ${result.deletedCount} history records`,
      deletedCount: result.deletedCount
    })
  } catch (error) {
    console.error('[HISTORY-BULK] Failed to clear history:', error)
    return NextResponse.json({ error: 'Failed to clear history' }, { status: 500 })
  }
} 