import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Client-side Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server-side Supabase client (simplified for now)
export function createServerSupabaseClient() {
  return createClient(supabaseUrl, supabaseAnonKey)
}

// Database types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          role: 'user' | 'analyst' | 'admin'
          created_at: string
          updated_at: string
          profile: {
            first_name: string
            last_name: string
            organization: string
            phone: string
          }
        }
        Insert: {
          id: string
          email: string
          role?: 'user' | 'analyst' | 'admin'
          created_at?: string
          updated_at?: string
          profile: {
            first_name: string
            last_name: string
            organization: string
            phone: string
          }
        }
        Update: {
          id?: string
          email?: string
          role?: 'user' | 'analyst' | 'admin'
          created_at?: string
          updated_at?: string
          profile?: {
            first_name?: string
            last_name?: string
            organization?: string
            phone?: string
          }
        }
      }
      incidents: {
        Row: {
          id: string
          user_id: string
          type: 'text' | 'url' | 'file'
          content: string
          file_path?: string
          file_hash?: string
          risk_score: number
          severity: 'low' | 'medium' | 'high' | 'critical'
          status: 'pending' | 'analyzing' | 'resolved' | 'false_positive'
          analysis_result: any
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: 'text' | 'url' | 'file'
          content: string
          file_path?: string
          file_hash?: string
          risk_score?: number
          severity?: 'low' | 'medium' | 'high' | 'critical'
          status?: 'pending' | 'analyzing' | 'resolved' | 'false_positive'
          analysis_result?: any
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: 'text' | 'url' | 'file'
          content?: string
          file_path?: string
          file_hash?: string
          risk_score?: number
          severity?: 'low' | 'medium' | 'high' | 'critical'
          status?: 'pending' | 'analyzing' | 'resolved' | 'false_positive'
          analysis_result?: any
          created_at?: string
          updated_at?: string
        }
      }
      alerts: {
        Row: {
          id: string
          incident_id: string
          user_id: string
          title: string
          message: string
          severity: 'low' | 'medium' | 'high' | 'critical'
          is_read: boolean
          mitigation_steps: string[]
          created_at: string
        }
        Insert: {
          id?: string
          incident_id: string
          user_id: string
          title: string
          message: string
          severity: 'low' | 'medium' | 'high' | 'critical'
          is_read?: boolean
          mitigation_steps: string[]
          created_at?: string
        }
        Update: {
          id?: string
          incident_id?: string
          user_id?: string
          title?: string
          message?: string
          severity?: 'low' | 'medium' | 'high' | 'critical'
          is_read?: boolean
          mitigation_steps?: string[]
          created_at?: string
        }
      }
      threat_intelligence: {
        Row: {
          id: string
          type: 'domain' | 'ip' | 'hash' | 'url'
          value: string
          source: string
          confidence: number
          tags: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          type: 'domain' | 'ip' | 'hash' | 'url'
          value: string
          source: string
          confidence: number
          tags: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          type?: 'domain' | 'ip' | 'hash' | 'url'
          value?: string
          source?: string
          confidence?: number
          tags?: string[]
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
