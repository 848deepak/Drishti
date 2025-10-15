import { NextRequest, NextResponse } from 'next/server'
import { validateApiAuth, createAuditLog, isAnalystOrAdmin } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const user = await validateApiAuth(request)
    const supabase = createServerSupabaseClient()
    
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const type = searchParams.get('type')
    const severity = searchParams.get('severity')
    const status = searchParams.get('status')
    const sortBy = searchParams.get('sortBy') || 'created_at'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    const offset = (page - 1) * limit
    
    // Build query
    let query = supabase
      .from('incidents')
      .select(`
        *,
        users!incidents_user_id_fkey (
          id,
          email,
          profile
        )
      `)
    
    // Apply filters based on user role
    if (!isAnalystOrAdmin(user)) {
      query = query.eq('user_id', user.id)
    }
    
    if (type) {
      query = query.eq('type', type)
    }
    
    if (severity) {
      query = query.eq('severity', severity)
    }
    
    if (status) {
      query = query.eq('status', status)
    }
    
    // Apply sorting
    query = query.order(sortBy, { ascending: sortOrder === 'asc' })
    
    // Apply pagination
    query = query.range(offset, offset + limit - 1)
    
    const { data: incidents, error } = await query
    
    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch incidents' },
        { status: 500 }
      )
    }
    
    // Get total count for pagination
    let countQuery = supabase
      .from('incidents')
      .select('*', { count: 'exact', head: true })
    
    if (!isAnalystOrAdmin(user)) {
      countQuery = countQuery.eq('user_id', user.id)
    }
    
    if (type) {
      countQuery = countQuery.eq('type', type)
    }
    
    if (severity) {
      countQuery = countQuery.eq('severity', severity)
    }
    
    if (status) {
      countQuery = countQuery.eq('status', status)
    }
    
    const { count } = await countQuery
    
    return NextResponse.json({
      incidents,
      pagination: {
        page,
        limit,
        total: count || 0,
        pages: Math.ceil((count || 0) / limit)
      }
    })
    
  } catch (error) {
    console.error('Error fetching incidents:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await validateApiAuth(request)
    const supabase = createServerSupabaseClient()
    
    const body = await request.json()
    const { type, content, file_path, file_hash } = body
    
    if (!type || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    const { data: incident, error } = await supabase
      .from('incidents')
      .insert({
        user_id: user.id,
        type,
        content,
        file_path,
        file_hash,
        status: 'pending'
      })
      .select()
      .single()
    
    if (error) {
      return NextResponse.json(
        { error: 'Failed to create incident' },
        { status: 500 }
      )
    }
    
    // Create audit log
    await createAuditLog(
      'incident_created',
      'incident',
      incident.id,
      { type, content_length: content.length }
    )
    
    return NextResponse.json({
      success: true,
      incident
    })
    
  } catch (error) {
    console.error('Error creating incident:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
