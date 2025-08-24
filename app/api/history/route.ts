import { NextRequest, NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import { clientPromise } from '@/lib/mongodb'

export async function GET() {
  try {
    if (!process.env.MONGODB_DB_NAME) {
      throw new Error('MONGODB_DB_NAME environment variable is not set')
    }
    
    console.log('[HISTORY] Connecting to database:', process.env.MONGODB_DB_NAME)
    
    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB_NAME)
    const collection = db.collection("analysis_history")
    
    console.log('[HISTORY] Connected to database and collection')
    
    const history = await collection
      .find({})
      .sort({ timestamp: -1 })
      .limit(100)
      .toArray()
    
    console.log('[HISTORY] Found', history.length, 'records')
    
    return NextResponse.json(history)
  } catch (error) {
    console.error('[HISTORY] Failed to fetch history:', error)
    console.error('[HISTORY] Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace',
      env: {
        MONGODB_DB_NAME: process.env.MONGODB_DB_NAME,
        MONGODB_URI: process.env.MONGODB_URI ? 'Set' : 'Not set'
      }
    })
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.MONGODB_DB_NAME) {
      throw new Error('MONGODB_DB_NAME environment variable is not set')
    }
    
    const body = await request.json()
    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB_NAME)
    const collection = db.collection("analysis_history")
    
    const result = await collection.insertOne({
      ...body,
      timestamp: new Date().toISOString(),
      createdAt: new Date()
    })
    
    return NextResponse.json({ success: true, id: result.insertedId })
  } catch (error) {
    console.error('[HISTORY] Failed to save analysis:', error)
    return NextResponse.json({ error: 'Failed to save analysis' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!process.env.MONGODB_DB_NAME) {
      throw new Error('MONGODB_DB_NAME environment variable is not set')
    }
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json({ error: 'ID diperlukan' }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB_NAME)
    const collection = db.collection("analysis_history")
    
    const result = await collection.deleteOne({ _id: new ObjectId(id) })
    
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'History tidak ditemukan' }, { status: 404 })
    }
    
    return NextResponse.json({ success: true, message: 'History berhasil dihapus' })
  } catch (error) {
    console.error('[HISTORY] Failed to delete history:', error)
    return NextResponse.json({ error: 'Failed to delete history' }, { status: 500 })
  }
} 