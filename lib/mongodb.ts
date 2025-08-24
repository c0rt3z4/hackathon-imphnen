import { MongoClient, MongoClientOptions } from 'mongodb'

const uri = process.env.MONGODB_URI
const dbName = process.env.MONGODB_DB_NAME

const options: MongoClientOptions = {
  maxPoolSize: 5,
  serverSelectionTimeoutMS: 30000,
  socketTimeoutMS: 60000,
  connectTimeoutMS: 30000,
  retryWrites: true,
  w: 'majority' as const,
  heartbeatFrequencyMS: 10000,
  maxIdleTimeMS: 30000,
  directConnection: false,
  retryReads: true,
  maxConnecting: 2,
}

let client: MongoClient | undefined
let _clientPromise: Promise<MongoClient> | undefined

function initializeClient() {
  if (!uri) {
    throw new Error('Please add your Mongo URI to .env.local')
  }
  
  if (!dbName) {
    throw new Error('Please add your MongoDB database name to .env.local')
  }

  if (!_clientPromise) {
    if (process.env.NODE_ENV === 'development') {
      const globalWithMongo = global as typeof globalThis & {
        _mongoClientPromise?: Promise<MongoClient>
      }

      if (!globalWithMongo._mongoClientPromise) {
        client = new MongoClient(uri, options)
        globalWithMongo._mongoClientPromise = client.connect()
          .then(() => {
            console.log('MongoDB connected in development mode to database:', dbName)
            return client!
          })
          .catch((error: unknown) => {
            console.error('❌ MongoDB connection error in development:', error)
            throw error
          })
      }
      _clientPromise = globalWithMongo._mongoClientPromise
    } else {
      client = new MongoClient(uri, options)
      _clientPromise = client.connect()
        .then(() => {
          console.log('MongoDB connected in production mode to database:', dbName)
          return client!
        })
        .catch((error: unknown) => {
          console.error('❌ MongoDB connection error in production:', error)
          throw error
        })
    }
  }
  
  return _clientPromise!
}

export async function getDatabase() {
  const clientPromise = initializeClient()
  const clientInstance = await clientPromise
  return clientInstance.db(dbName)
}

export async function getClient() {
  return initializeClient()
}

export const clientPromise = initializeClient() 