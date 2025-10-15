"use client"

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/providers/AuthProvider'
import { useRouter } from 'next/navigation'
import Sidebar from './Sidebar'
import Header from './Header'
import DashboardOverview from './DashboardOverview'
import IncidentsPage from './IncidentsPage'
import AlertsPage from './AlertsPage'
import ThreatIntelligencePage from './ThreatIntelligencePage'
import SettingsPage from './SettingsPage'
import IncidentSubmission from './IncidentSubmission'

type Page = 'dashboard' | 'incidents' | 'alerts' | 'threat-intelligence' | 'settings' | 'submit'

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const [currentPage, setCurrentPage] = useState<Page>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
    }
  }, [user, router])

  if (!user) {
    return null
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardOverview />
      case 'incidents':
        return <IncidentsPage />
      case 'alerts':
        return <AlertsPage />
      case 'threat-intelligence':
        return <ThreatIntelligencePage />
      case 'settings':
        return <SettingsPage />
      case 'submit':
        return <IncidentSubmission />
      default:
        return <DashboardOverview />
    }
  }

  return (
    <div className="h-screen flex overflow-hidden bg-gray-100">
      <Sidebar 
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
      />
      
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        <Header 
          user={user}
          onSignOut={signOut}
          onMenuClick={() => setSidebarOpen(true)}
        />
        
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              {renderPage()}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
