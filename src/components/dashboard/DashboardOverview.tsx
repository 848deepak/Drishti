"use client"

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/providers/AuthProvider'
import { 
  Shield, 
  AlertTriangle, 
  FileText, 
  TrendingUp,
  Activity,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { cn, formatDate, getSeverityColor } from '@/lib/utils'

interface DashboardStats {
  summary: {
    total_incidents: number
    total_alerts: number
    unread_alerts: number
    timeframe: string
  }
  charts: {
    incidents_by_type: Record<string, number>
    incidents_by_severity: Record<string, number>
    incidents_by_status: Record<string, number>
    risk_trends: Array<{
      date: string
      avg_risk_score: number
      incident_count: number
    }>
  }
  recent_incidents: Array<{
    id: string
    type: string
    severity: string
    status: string
    risk_score: number
    created_at: string
    users: {
      email: string
      profile: any
    }
  }>
  user_role: string
}

export default function DashboardOverview() {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState('7d')

  useEffect(() => {
    fetchDashboardStats()
  }, [timeframe])

  const fetchDashboardStats = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/dashboard/stats?timeframe=${timeframe}`)
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Failed to load dashboard data</p>
      </div>
    )
  }

  const statCards = [
    {
      name: 'Total Incidents',
      value: stats.summary.total_incidents,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      name: 'Active Alerts',
      value: stats.summary.total_alerts,
      icon: AlertTriangle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    },
    {
      name: 'Unread Alerts',
      value: stats.summary.unread_alerts,
      icon: Shield,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    },
    {
      name: 'Avg Risk Score',
      value: stats.charts.risk_trends.length > 0 
        ? (stats.charts.risk_trends.reduce((sum, day) => sum + day.avg_risk_score, 0) / stats.charts.risk_trends.length).toFixed(2)
        : '0.00',
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.profile.first_name || user?.email}</p>
        </div>
        
        <div className="flex space-x-2">
          {['7d', '30d', '90d'].map((period) => (
            <button
              key={period}
              onClick={() => setTimeframe(period)}
              className={cn(
                'px-3 py-1 text-sm font-medium rounded-md transition-colors',
                timeframe === period
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              )}
            >
              {period === '7d' ? '7 Days' : period === '30d' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className={cn('p-3 rounded-md', stat.bgColor)}>
                      <Icon className={cn('h-6 w-6', stat.color)} />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {stat.name}
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stat.value}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Incidents by Type */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Incidents by Type</h3>
          <div className="space-y-3">
            {Object.entries(stats.charts.incidents_by_type).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mr-3"></div>
                  <span className="text-sm font-medium text-gray-700 capitalize">{type}</span>
                </div>
                <span className="text-sm text-gray-500">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Incidents by Severity */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Incidents by Severity</h3>
          <div className="space-y-3">
            {Object.entries(stats.charts.incidents_by_severity).map(([severity, count]) => (
              <div key={severity} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={cn('w-3 h-3 rounded-full mr-3', 
                    severity === 'critical' ? 'bg-red-500' :
                    severity === 'high' ? 'bg-orange-500' :
                    severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                  )}></div>
                  <span className="text-sm font-medium text-gray-700 capitalize">{severity}</span>
                </div>
                <span className="text-sm text-gray-500">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Incidents */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Incidents</h3>
        </div>
        <div className="overflow-hidden">
          {stats.recent_incidents.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No incidents</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by submitting your first incident.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {stats.recent_incidents.map((incident) => (
                <div key={incident.id} className="px-6 py-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        {incident.type === 'text' && <FileText className="h-5 w-5 text-gray-400" />}
                        {incident.type === 'url' && <Activity className="h-5 w-5 text-gray-400" />}
                        {incident.type === 'file' && <Shield className="h-5 w-5 text-gray-400" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 capitalize">
                          {incident.type} Incident
                        </p>
                        <p className="text-sm text-gray-500">
                          Submitted by {incident.users.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', 
                        getSeverityColor(incident.severity)
                      )}>
                        {incident.severity}
                      </span>
                      <span className="text-sm text-gray-500">
                        Risk: {(incident.risk_score * 100).toFixed(0)}%
                      </span>
                      <span className="text-sm text-gray-500">
                        {formatDate(incident.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
