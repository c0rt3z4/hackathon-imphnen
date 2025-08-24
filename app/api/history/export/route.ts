import { NextResponse } from 'next/server'
import { clientPromise } from '@/lib/mongodb'

export async function GET() {
  try {
    if (!process.env.MONGODB_DB_NAME) {
      throw new Error('MONGODB_DB_NAME environment variable is not set')
    }
    
    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB_NAME)
    const collection = db.collection("analysis_history")
    
    const history = await collection
      .find({})
      .sort({ timestamp: -1 })
      .toArray()
    
    // Convert to CSV format
    const csvHeaders = [
      'URL',
      'Risk Level',
      'Risk Score',
      'Categories',
      'Indicators',
      'Summary',
      'Timestamp',
      'Created At'
    ]
    
    const csvRows = history.map(item => [
      item.url,
      item.riskLevel,
      item.riskScore,
      Array.isArray(item.categories) ? item.categories.join('; ') : item.categories,
      Array.isArray(item.indicators) ? item.indicators.join('; ') : item.indicators,
      item.summary?.replace(/"/g, '""') || '',
      item.timestamp,
      item.createdAt
    ])
    
    const csvContent = [
      csvHeaders.join(','),
      ...csvRows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')
    
    const filename = `cyber-detector-history-${new Date().toISOString().split('T')[0]}.csv`
    
    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error('[HISTORY-EXPORT] Failed to export history:', error)
    return NextResponse.json({ error: 'Failed to export history' }, { status: 500 })
  }
} 