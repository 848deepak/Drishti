import { NextRequest, NextResponse } from 'next/server'
import { validateApiAuth } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const user = await validateApiAuth(request)
    const supabase = createServerSupabaseClient()
    
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const severity = searchParams.get('severity')
    const isRead = searchParams.get('is_read')
    const sortBy = searchParams.get('sortBy') || 'created_at'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    const offset = (page - 1) * limit
    
    // Build query
    let query = supabase
      .from('alerts')
      .select(`
        *,
        incidents!alerts_incident_id_fkey (
          id,
          type,
          content,
          severity,
          status
        )
      `)
      .eq('user_id', user.id)
    
    if (severity) {
      query = query.eq('severity', severity)
    }
    
    if (isRead !== null && isRead !== undefined) {
      query = query.eq('is_read', isRead === 'true')
    }
    
    // Apply sorting
    query = query.order(sortBy, { ascending: sortOrder === 'asc' })
    
    // Apply pagination
    query = query.range(offset, offset + limit - 1)
    
    const { data: alerts, error } = await query
    
    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch alerts' },
        { status: 500 }
      )
    }
    
    // Get total count for pagination
    let countQuery = supabase
      .from('alerts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
    
    if (severity) {
      countQuery = countQuery.eq('severity', severity)
    }
    
    if (isRead !== null && isRead !== undefined) {
      countQuery = countQuery.eq('is_read', isRead === 'true')
    }
    
    const { count } = await countQuery
    
    return NextResponse.json({
      alerts,
      pagination: {
        page,
        limit,
        total: count || 0,
        pages: Math.ceil((count || 0) / limit)
      }
    })
    
  } catch (error) {
    console.error('Error fetching alerts:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await validateApiAuth(request)
    const supabase = createServerSupabaseClient()
    
    const body = await request.json()
    const { alert_ids, is_read } = body
    
    if (!alert_ids || !Array.isArray(alert_ids)) {
      return NextResponse.json(
        { error: 'Invalid alert IDs' },
        { status: 400 }
      )
    }
    
    const { error } = await supabase
      .from('alerts')
      .update({ is_read })
      .in('id', alert_ids)
      .eq('user_id', user.id)
    
    if (error) {
      return NextResponse.json(
        { error: 'Failed to update alerts' },
        { status: 500 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'Alerts updated successfully'
    })
    
  } catch (error) {
    console.error('Error updating alerts:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
