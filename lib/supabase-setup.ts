import { createClient } from '@supabase/supabase-js'

function createSupabaseClient() {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY
  
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY are required')
  }
  
  return createClient(supabaseUrl, supabaseAnonKey)
}

export interface MLPattern {
  id?: string
  pattern_type: 'behavioral' | 'image' | 'nlp' | 'threat'
  pattern_data: Record<string, unknown>
  risk_score: number
  confidence: number
  language?: string
  created_at?: string
  updated_at?: string
}

export interface ThreatPattern {
  id?: string
  category: string
  keywords: string[]
  risk_level: 'low' | 'medium' | 'high' | 'critical'
  language: string
  created_at?: string
}

export interface UserModel {
  id?: string
  user_id: string
  model_type: string
  model_data: Record<string, unknown>
  accuracy: number
  created_at?: string
  updated_at?: string
}

export async function setupSupabaseTables() {
  try {
    console.log('[SUPABASE] Setting up ML database tables...')
    
    const supabase = createSupabaseClient()

    const { error: behavioralError } = await supabase.rpc('create_table_if_not_exists', {
      table_name: 'behavioral_patterns',
      table_sql: `
        CREATE TABLE behavioral_patterns (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          pattern_type TEXT NOT NULL,
          pattern_data JSONB NOT NULL,
          risk_score INTEGER NOT NULL,
          confidence DECIMAL(3,2) NOT NULL,
          language TEXT DEFAULT 'id',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
      `
    })

    if (behavioralError) {
      console.log('[SUPABASE] behavioral_patterns table might already exist')
    }

    const { error: threatError } = await supabase.rpc('create_table_if_not_exists', {
      table_name: 'threat_patterns',
      table_sql: `
        CREATE TABLE threat_patterns (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          category TEXT NOT NULL,
          keywords TEXT[] NOT NULL,
          risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
          language TEXT DEFAULT 'id',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
      `
    })

    if (threatError) {
      console.log('[SUPABASE] threat_patterns table might already exist')
    }

    const { error: userModelError } = await supabase.rpc('create_table_if_not_exists', {
      table_name: 'user_models',
      table_sql: `
        CREATE TABLE user_models (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id TEXT NOT NULL,
          model_type TEXT NOT NULL,
          model_data JSONB NOT NULL,
          accuracy DECIMAL(3,2) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
      `
    })

    if (userModelError) {
      console.log('[SUPABASE] user_models table might already exist')
    }

    await insertDefaultThreatPatterns()

    console.log('[SUPABASE] ML database setup completed!')
    return true

  } catch (error) {
    console.error('[SUPABASE] Setup failed:', error)
    return false
  }
}

async function insertDefaultThreatPatterns() {
  try {
    const supabase = createSupabaseClient()
    
    const defaultPatterns: ThreatPattern[] = [
      {
        category: 'gambling',
        keywords: ['judi', 'togel', 'slot', 'casino', 'poker', 'betting', 'taruhan', 'lottery', 'bingo'],
        risk_level: 'high',
        language: 'id'
      },
      {
        category: 'scam',
        keywords: ['free money', 'get rich quick', 'investment opportunity', 'lottery winner', 'penipuan', 'tipu', 'uang gratis'],
        risk_level: 'critical',
        language: 'id'
      },
      {
        category: 'phishing',
        keywords: ['login', 'password', 'bank', 'secure', 'verification', 'update', 'masuk', 'kata sandi', 'bank'],
        risk_level: 'high',
        language: 'id'
      },
      {
        category: 'malware',
        keywords: ['download', 'free software', 'crack', 'keygen', 'unduh', 'software gratis', 'hack'],
        risk_level: 'high',
        language: 'id'
      }
    ]

    for (const pattern of defaultPatterns) {
      const { error } = await supabase
        .from('threat_patterns')
        .upsert(pattern, { onConflict: 'category,language' })

      if (error) {
        console.log(`[SUPABASE] Failed to insert pattern: ${pattern.category}`)
      }
    }
  } catch (error) {
    console.error('[SUPABASE] Failed to insert default patterns:', error)
  }
}

export async function saveBehavioralPattern(pattern: MLPattern) {
  try {
    const supabase = createSupabaseClient()
    
    const { data, error } = await supabase
      .from('behavioral_patterns')
      .insert(pattern)
      .select()

    if (error) throw error
    return data?.[0]
  } catch (error) {
    console.error('[SUPABASE] Failed to save behavioral pattern:', error)
    return null
  }
}

export async function getThreatPatterns(language: string = 'id') {
  try {
    const supabase = createSupabaseClient()
    
    const { data, error } = await supabase
      .from('threat_patterns')
      .select('*')
      .eq('language', language)

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('[SUPABASE] Failed to get threat patterns:', error)
    return []
  }
}

export async function saveUserModel(model: UserModel) {
  try {
    const supabase = createSupabaseClient()
    
    const { data, error } = await supabase
      .from('user_models')
      .upsert(model, { onConflict: 'user_id,model_type' })
      .select()

    if (error) throw error
    return data?.[0]
  } catch (error) {
    console.error('[SUPABASE] Failed to save user model:', error)
    return null
  }
}

export function getSupabaseClient() {
  return createSupabaseClient()
} 