
export const DATABASE_CONFIG = {
  
  DATABASE_NAME: process.env.MONGODB_DB_NAME!,
  
  
  COLLECTIONS: {
    ANALYSIS_HISTORY: 'analysis_history',
    USER_SESSIONS: 'user_sessions', 
    THREAT_PATTERNS: 'threat_patterns',
    API_LOGS: 'api_logs'
  },
  
  
  INDEXES: {
    ANALYSIS_HISTORY: [
      { key: { url: 1 }, unique: true },
      { key: { timestamp: -1 } },
      { key: { riskLevel: 1 } },
      { key: { riskScore: -1 } }
    ]
  }
}


export function getCollectionName(collectionType: keyof typeof DATABASE_CONFIG.COLLECTIONS): string {
  return DATABASE_CONFIG.COLLECTIONS[collectionType]
}


export function getDatabaseName(): string {
  if (!process.env.MONGODB_DB_NAME) {
    throw new Error('MONGODB_DB_NAME environment variable is required')
  }
  return process.env.MONGODB_DB_NAME
} 