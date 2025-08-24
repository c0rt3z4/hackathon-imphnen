import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'

export async function POST() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not set')
    }
    
    console.log('[SETUP-DB] Setting up optimal database structure for Criminal Website Detector...')
    
    const client = new MongoClient(process.env.MONGODB_URI)
    await client.connect()
    
    try {
      const dbName = 'cyber-detector'
      const db = client.db(dbName)
      
      console.log(`[SETUP-DB] Creating database: ${dbName}`)
      
      const collections = [
        {
          name: 'analysis_history',
          description: 'Stores website analysis results and threat assessments',
          sampleData: [
            {
              url: 'https://imphnen.dev',
              riskLevel: 'Low',
              riskScore: 10,
              categories: ['Safe'],
              indicators: ['No threats detected'],
              summary: 'Sample analysis for testing',
              timestamp: new Date().toISOString(),
              createdAt: new Date(),
              metadata: {
                title: 'Imphnen Website',
                description: 'A safe example website',
                language: 'en'
              },
              performance: {
                totalTime: 1500,
                crawlTime: 800,
                aiTime: 700
              }
            }
          ]
        },
        {
          name: 'user_sessions',
          description: 'Stores user analysis sessions and preferences',
          sampleData: [
            {
              sessionId: 'sample-session-123',
              userId: 'anonymous',
              analyses: [],
              createdAt: new Date(),
              lastActivity: new Date()
            }
          ]
        },
        {
          name: 'threat_patterns',
          description: 'Stores known threat patterns and indicators',
          sampleData: [
            {
              pattern: 'gambling_keywords',
              keywords: ['judi online', 'casino', 'slot', 'togel', 'betting'],
              riskLevel: 'High',
              category: 'Online Gambling',
              description: 'Indonesian online gambling indicators'
            }
          ]
        },
        {
          name: 'api_logs',
          description: 'Stores API usage logs and performance metrics',
          sampleData: [
            {
              endpoint: '/api/analyze-website',
              method: 'POST',
              timestamp: new Date(),
              responseTime: 1500,
              status: 'success',
              url: 'https://example.com'
            }
          ]
        }
      ]
      
      const results = []
      
      for (const collectionInfo of collections) {
        try {
          const existingCollections = await db.listCollections({ name: collectionInfo.name }).toArray()
          
          if (existingCollections.length === 0) {
            await db.createCollection(collectionInfo.name)
            console.log(`[SETUP-DB] Created collection: ${collectionInfo.name}`)
            if (collectionInfo.sampleData && collectionInfo.sampleData.length > 0) {
              const collection = db.collection(collectionInfo.name)
              await collection.insertMany(collectionInfo.sampleData)
              console.log(`[SETUP-DB] Inserted ${collectionInfo.sampleData.length} sample documents into ${collectionInfo.name}`)
            }
            
            results.push({
              collection: collectionInfo.name,
              status: 'created',
              sampleDataInserted: collectionInfo.sampleData ? collectionInfo.sampleData.length : 0
            })
          } else {
            console.log(`[SETUP-DB] Collection ${collectionInfo.name} already exists`)
            results.push({
              collection: collectionInfo.name,
              status: 'exists',
              sampleDataInserted: 0
            })
          }
        } catch (error) {
          console.error(`[SETUP-DB] Failed to create collection ${collectionInfo.name}:`, error)
          results.push({
            collection: collectionInfo.name,
            status: 'failed',
            error: error instanceof Error ? error.message : 'Unknown error'
          })
        }
      }
      

      try {
        const historyCollection = db.collection('analysis_history')
        await historyCollection.createIndex({ url: 1 }, { unique: true })
        await historyCollection.createIndex({ timestamp: -1 })
        await historyCollection.createIndex({ riskLevel: 1 })
        await historyCollection.createIndex({ riskScore: -1 })
        console.log('[SETUP-DB] Created indexes for analysis_history collection')
      } catch (indexError) {
        console.warn('[SETUP-DB] Index creation failed (may already exist):', indexError)
      }
      

      const finalCollections = await db.listCollections().toArray()
      const totalDocuments = await Promise.all(
        finalCollections.map(async (col) => {
          const collection = db.collection(col.name)
          const count = await collection.countDocuments()
          return { name: col.name, documentCount: count }
        })
      )
      
      console.log('[SETUP-DB] Database setup completed successfully')
      
      return NextResponse.json({
        success: true,
        message: 'Database setup completed successfully',
        database: dbName,
        collections: results,
        finalStatus: {
          totalCollections: finalCollections.length,
          collections: totalDocuments
        },
        recommendations: [
          'Update MONGODB_DB_NAME in .env.local to: cyber-detector',
          'Update collection names in API routes to match new structure',
          'Use analysis_history collection for storing website analysis results'
        ],
        timestamp: new Date().toISOString()
      })
      
    } finally {
      await client.close()
    }
    
  } catch (error) {
    console.error('[SETUP-DB] Database setup failed:', error)
    return NextResponse.json({ 
      success: false,
      error: 'Database setup failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

export async function GET() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not set')
    }
    
    const client = new MongoClient(process.env.MONGODB_URI)
    await client.connect()
    
    try {
      const dbName = 'cyber-detector'
      const db = client.db(dbName)
      
      const collections = await db.listCollections().toArray()
      const collectionStatus = await Promise.all(
        collections.map(async (col) => {
          const collection = db.collection(col.name)
          const count = await collection.countDocuments()
          return {
            name: col.name,
            documentCount: count,
            exists: true
          }
        })
      )
      
      return NextResponse.json({
        success: true,
        database: dbName,
        collections: collectionStatus,
        totalCollections: collections.length,
        timestamp: new Date().toISOString()
      })
      
    } finally {
      await client.close()
    }
    
  } catch (error) {
    console.error('[SETUP-DB] Status check failed:', error)
    return NextResponse.json({ 
      success: false,
      error: 'Status check failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
} 