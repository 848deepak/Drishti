import { NextRequest, NextResponse } from 'next/server'
import { validateApiAuth, createAuditLog, isAnalystOrAdmin } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await validateApiAuth(request)
    const supabase = createServerSupabaseClient()
    
    const resolvedParams = await params
    const { data: incident, error } = await supabase
      .from('incidents')
      .select(`
        *,
        users!incidents_user_id_fkey (
          id,
          email,
          profile
        ),
        alerts (
          id,
          title,
          message,
          severity,
          is_read,
          mitigation_steps,
          created_at
        )
      `)
      .eq('id', resolvedParams.id)
      .single()
    
    if (error) {
      return NextResponse.json(
        { error: 'Incident not found' },
        { status: 404 }
      )
    }
    
    // Check if user can access this incident
    if (!isAnalystOrAdmin(user) && incident.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }
    
    return NextResponse.json({ incident })
    
  } catch (error) {
    console.error('Error fetching incident:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await validateApiAuth(request)
    const supabase = createServerSupabaseClient()
    
    const body = await request.json()
    const { status, severity, analysis_result } = body
    
    const resolvedParams = await params
    // Check if user can update this incident
    const { data: existingIncident, error: fetchError } = await supabase
      .from('incidents')
      .select('user_id')
      .eq('id', resolvedParams.id)
      .single()
    
    if (fetchError) {
      return NextResponse.json(
        { error: 'Incident not found' },
        { status: 404 }
      )
    }
    
    if (!isAnalystOrAdmin(user) && existingIncident.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }
    
    // Build update object
    const updateData: any = {
      updated_at: new Date().toISOString()
    }
    
    if (status) updateData.status = status
    if (severity) updateData.severity = severity
    if (analysis_result) updateData.analysis_result = analysis_result
    
    const { data: incident, error } = await supabase
      .from('incidents')
      .update(updateData)
      .eq('id', resolvedParams.id)
      .select()
      .single()
    
    if (error) {
      return NextResponse.json(
        { error: 'Failed to update incident' },
        { status: 500 }
      )
    }
    
    // Create audit log
    await createAuditLog(
      'incident_updated',
      'incident',
      resolvedParams.id,
      { updates: updateData }
    )
    
    return NextResponse.json({
      success: true,
      incident
    })
    
  } catch (error) {
    console.error('Error updating incident:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await validateApiAuth(request)
    const supabase = createServerSupabaseClient()
    
    // Only admins can delete incidents
    if (user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }
    
    const resolvedParams = await params
    const { error } = await supabase
      .from('incidents')
      .delete()
      .eq('id', resolvedParams.id)
    
    if (error) {
      return NextResponse.json(
        { error: 'Failed to delete incident' },
        { status: 500 }
      )
    }
    
    // Create audit log
    await createAuditLog(
      'incident_deleted',
      'incident',
      resolvedParams.id,
      {}
    )
    
    return NextResponse.json({
      success: true,
      message: 'Incident deleted successfully'
    })
    
  } catch (error) {
    console.error('Error deleting incident:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
