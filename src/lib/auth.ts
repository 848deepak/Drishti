import { createServerSupabaseClient } from './supabase'
import { redirect } from 'next/navigation'
import { NextRequest } from 'next/server'

export type UserRole = 'user' | 'analyst' | 'admin'

export interface User {
  id: string
  email: string
  role: UserRole
  profile: {
    first_name: string
    last_name: string
    organization: string
    phone: string
  }
  created_at: string
  updated_at: string
}

export async function getCurrentUser(): Promise<User | null> {
  // BYPASS AUTH FOR DEVELOPMENT - Set NEXT_PUBLIC_BYPASS_AUTH=true in .env.local
  const BYPASS_AUTH = process.env.NEXT_PUBLIC_BYPASS_AUTH === 'true'

  if (BYPASS_AUTH) {
    // Return mock user for development
    return {
      id: 'mock-user-id',
      email: 'demo@example.com',
      role: 'admin',
      profile: {
        first_name: 'Demo',
        last_name: 'User',
        organization: 'CERT-Army',
        phone: '+1234567890'
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  }

  const supabase = createServerSupabaseClient()
  
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return null
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    if (userError || !userData) {
      return null
    }

    return userData as User
  } catch (error) {
    console.error('Error getting current user:', error)
    return null
  }
}

export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/auth/login')
  }
  
  return user
}

export async function requireRole(allowedRoles: UserRole[]): Promise<User> {
  const user = await requireAuth()
  
  if (!allowedRoles.includes(user.role)) {
    redirect('/unauthorized')
  }
  
  return user
}

export async function requireAdmin(): Promise<User> {
  return requireRole(['admin'])
}

export async function requireAnalystOrAdmin(): Promise<User> {
  return requireRole(['analyst', 'admin'])
}

export function hasRole(user: User | null, allowedRoles: UserRole[]): boolean {
  if (!user) return false
  return allowedRoles.includes(user.role)
}

export function isAdmin(user: User | null): boolean {
  return hasRole(user, ['admin'])
}

export function isAnalystOrAdmin(user: User | null): boolean {
  return hasRole(user, ['analyst', 'admin'])
}

export function canViewIncidents(user: User | null): boolean {
  return user !== null
}

export function canCreateIncidents(user: User | null): boolean {
  return user !== null
}

export function canViewAllIncidents(user: User | null): boolean {
  return isAnalystOrAdmin(user)
}

export function canManageUsers(user: User | null): boolean {
  return isAdmin(user)
}

export function canManageThreatIntelligence(user: User | null): boolean {
  return isAnalystOrAdmin(user)
}

export function canViewAuditLogs(user: User | null): boolean {
  return isAdmin(user)
}

// Middleware helper for API routes
export async function validateApiAuth(request: NextRequest): Promise<User> {
  // BYPASS AUTH FOR DEVELOPMENT - Set NEXT_PUBLIC_BYPASS_AUTH=true in .env.local
  const BYPASS_AUTH = process.env.NEXT_PUBLIC_BYPASS_AUTH === 'true'

  if (BYPASS_AUTH) {
    // Return mock user for development
    return {
      id: 'mock-user-id',
      email: 'demo@example.com',
      role: 'admin',
      profile: {
        first_name: 'Demo',
        last_name: 'User',
        organization: 'CERT-Army',
        phone: '+1234567890'
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  }

  const supabase = createServerSupabaseClient()
  
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      throw new Error('Unauthorized')
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    if (userError || !userData) {
      throw new Error('User not found')
    }

    return userData as User
  } catch (error) {
    throw new Error('Unauthorized')
  }
}

// Helper to create audit log entry
export async function createAuditLog(
  action: string,
  resourceType: string,
  resourceId?: string,
  details?: any
): Promise<void> {
  const supabase = createServerSupabaseClient()
  
  try {
    await supabase.rpc('log_audit_event', {
      p_action: action,
      p_resource_type: resourceType,
      p_resource_id: resourceId,
      p_details: details || {}
    })
  } catch (error) {
    console.error('Error creating audit log:', error)
  }
}
