import { NextRequest, NextResponse } from 'next/server'
import { validateApiAuth, isAnalystOrAdmin } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const user = await validateApiAuth(request)
    const supabase = createServerSupabaseClient()
    
    const { searchParams } = new URL(request.url)
    const timeframe = searchParams.get('timeframe') || '7d' // 7d, 30d, 90d, 1y
    
    // Calculate date range
    const now = new Date()
    let startDate = new Date()
    
    switch (timeframe) {
      case '7d':
        startDate.setDate(now.getDate() - 7)
        break
      case '30d':
        startDate.setDate(now.getDate() - 30)
        break
      case '90d':
        startDate.setDate(now.getDate() - 90)
        break
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1)
        break
      default:
        startDate.setDate(now.getDate() - 7)
    }
    
    // Build base query for incidents
    let incidentsQuery = supabase
      .from('incidents')
      .select('*')
      .gte('created_at', startDate.toISOString())
    
    // Apply user filter if not analyst/admin
    if (!isAnalystOrAdmin(user)) {
      incidentsQuery = incidentsQuery.eq('user_id', user.id)
    }
    
    // Get all incidents for processing
    const { data: allIncidents, error: incidentsError } = await incidentsQuery
    
    if (incidentsError) {
      return NextResponse.json(
        { error: 'Failed to fetch incidents' },
        { status: 500 }
      )
    }
    
    // Get alerts
    const { data: allAlerts, error: alertsError } = await supabase
      .from('alerts')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', startDate.toISOString())
    
    if (alertsError) {
      return NextResponse.json(
        { error: 'Failed to fetch alerts' },
        { status: 500 }
      )
    }
    
    // Process data for charts
    const typeStats = allIncidents?.reduce((acc: Record<string, number>, item) => {
      acc[item.type] = (acc[item.type] || 0) + 1
      return acc
    }, {}) || {}
    
    const severityStats = allIncidents?.reduce((acc: Record<string, number>, item) => {
      acc[item.severity] = (acc[item.severity] || 0) + 1
      return acc
    }, {}) || {}
    
    const statusStats = allIncidents?.reduce((acc: Record<string, number>, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1
      return acc
    }, {}) || {}
    
    // Get recent incidents (last 10)
    const recentIncidents = allIncidents
      ?.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 10) || []
    
    // Calculate risk trends (daily for the last 7 days)
    const riskTrends = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      date.setHours(0, 0, 0, 0)
      
      const nextDate = new Date(date)
      nextDate.setDate(nextDate.getDate() + 1)
      
      const dayIncidents = allIncidents?.filter(incident => {
        const incidentDate = new Date(incident.created_at)
        return incidentDate >= date && incidentDate < nextDate
      }) || []
      
      const avgRisk = dayIncidents.length > 0 
        ? dayIncidents.reduce((sum, incident) => sum + incident.risk_score, 0) / dayIncidents.length
        : 0
      
      riskTrends.push({
        date: date.toISOString().split('T')[0],
        avg_risk_score: avgRisk,
        incident_count: dayIncidents.length
      })
    }
    
    return NextResponse.json({
      summary: {
        total_incidents: allIncidents?.length || 0,
        total_alerts: allAlerts?.length || 0,
        unread_alerts: allAlerts?.filter(alert => !alert.is_read).length || 0,
        timeframe
      },
      charts: {
        incidents_by_type: typeStats,
        incidents_by_severity: severityStats,
        incidents_by_status: statusStats,
        threat_intelligence_by_type: {},
        risk_trends: riskTrends
      },
      recent_incidents: recentIncidents,
      user_role: user.role
    })
    
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}