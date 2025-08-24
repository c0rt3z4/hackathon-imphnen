import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'

export async function POST(request: Request) {
  try {
    const { action, databaseName, collectionName, sampleData } = await request.json()
    
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not set')
    }
    
    if (!databaseName) {
      throw new Error('Database name is required')
    }
    
    console.log(`[DB-MANAGER] Action: ${action}, Database: ${databaseName}, Collection: ${collectionName}`)
    
    
    const client = new MongoClient(process.env.MONGODB_URI)
    await client.connect()
    
    try {
      switch (action) {
        case 'create_database': {
          
          const db = client.db(databaseName)
          
          
          await db.createCollection('_temp_test')
          await db.dropCollection('_temp_test')
          
          console.log(`[DB-MANAGER] Database '${databaseName}' created successfully`)
          
          return NextResponse.json({
            success: true,
            message: `Database '${databaseName}' created successfully`,
            database: databaseName,
            timestamp: new Date().toISOString()
          })
        }
          
        case 'create_collection': {
          if (!collectionName) {
            throw new Error('Collection name is required for create_collection action')
          }
          
          
          const targetDb = client.db(databaseName)
          await targetDb.createCollection(collectionName)
          
          
          if (sampleData && Array.isArray(sampleData)) {
            const collection = targetDb.collection(collectionName)
            await collection.insertMany(sampleData)
            console.log(`[DB-MANAGER] Inserted ${sampleData.length} sample documents`)
          }
          
          console.log(`[DB-MANAGER] Collection '${collectionName}' created in database '${databaseName}'`)
          
          return NextResponse.json({
            success: true,
            message: `Collection '${collectionName}' created successfully in database '${databaseName}'`,
            database: databaseName,
            collection: collectionName,
            sampleDataInserted: sampleData ? sampleData.length : 0,
            timestamp: new Date().toISOString()
          })
        }
          
        case 'create_database_and_collection': {
          if (!collectionName) {
            throw new Error('Collection name is required for create_database_and_collection action')
          }
          
          
          const newDb = client.db(databaseName)
          await newDb.createCollection(collectionName)
          
          
          if (sampleData && Array.isArray(sampleData)) {
            const collection = newDb.collection(collectionName)
            await collection.insertMany(sampleData)
            console.log(`[DB-MANAGER] Inserted ${sampleData.length} sample documents`)
          }
          
          console.log(`[DB-MANAGER] Database '${databaseName}' and collection '${collectionName}' created successfully`)
          
          return NextResponse.json({
            success: true,
            message: `Database '${databaseName}' and collection '${collectionName}' created successfully`,
            database: databaseName,
            collection: collectionName,
            sampleDataInserted: sampleData ? sampleData.length : 0,
            timestamp: new Date().toISOString()
          })
        }
          
        default:
          throw new Error(`Invalid action: ${action}. Supported actions: create_database, create_collection, create_database_and_collection`)
      }
      
    } finally {
      await client.close()
    }
    
  } catch (error) {
    console.error('[DB-MANAGER] Operation failed:', error)
    return NextResponse.json({ 
      success: false,
      error: 'Database operation failed',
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
      
      const adminDb = client.db('admin')
      const dbList = await adminDb.admin().listDatabases()
      
      
      const databases = await Promise.all(
        dbList.databases.map(async (dbInfo) => {
          try {
            const db = client.db(dbInfo.name)
            const collections = await db.listCollections().toArray()
            
            return {
              name: dbInfo.name,
              sizeOnDisk: dbInfo.sizeOnDisk,
              collections: collections.map(col => ({
                name: col.name,
                type: col.type
              }))
            }
          } catch {
            return {
              name: dbInfo.name,
              sizeOnDisk: dbInfo.sizeOnDisk,
              error: 'Cannot access database'
            }
          }
        })
      )
      
      return NextResponse.json({
        success: true,
        message: 'Database information retrieved successfully',
        databases: databases,
        timestamp: new Date().toISOString()
      })
      
    } finally {
      await client.close()
    }
    
  } catch (error) {
    console.error('[DB-MANAGER] Failed to get database info:', error)
    return NextResponse.json({ 
      success: false,
      error: 'Failed to get database information',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
} 