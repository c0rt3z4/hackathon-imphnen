import { NextRequest, NextResponse } from 'next/server'
import { clientPromise } from '@/lib/mongodb'

export async function GET() {
  try {
    if (!process.env.MONGODB_DB_NAME) {
      throw new Error('MONGODB_DB_NAME environment variable is not set')
    }
    
    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB_NAME)
    const collection = db.collection("analysis_history")
    
    
    const totalCount = await collection.countDocuments()
    
    
    const riskLevelStats = await collection.aggregate([
      {
        $group: {
          _id: "$riskLevel",
          count: { $sum: 1 }
        }
      }
    ]).toArray()
    
    
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    
    const recentCount = await collection.countDocuments({
      timestamp: { $gte: sevenDaysAgo.toISOString() }
    })
    
    
    const avgRiskScore = await collection.aggregate([
      {
        $group: {
          _id: null,
          avgScore: { $avg: "$riskScore" }
        }
      }
    ]).toArray()
    
    const stats = {
      total: totalCount,
      recent: recentCount,
      averageRiskScore: avgRiskScore.length > 0 ? Math.round(avgRiskScore[0].avgScore) : 0,
      riskLevelDistribution: riskLevelStats.reduce((acc, item) => {
        acc[item._id] = item.count
        return acc
      }, {} as Record<string, number>),
      lastUpdated: new Date().toISOString()
    }
    
    return NextResponse.json(stats)
  } catch (error) {
    console.error('[HISTORY-STATS] Failed to get stats:', error)
    return NextResponse.json({ error: 'Failed to get history statistics' }, { status: 500 })
  }
} 