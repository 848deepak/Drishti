"use client"

import { useAuth } from '@/components/providers/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Dashboard from '@/components/dashboard/Dashboard'
import LoginPage from '@/components/auth/LoginPage'

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  // BYPASS AUTH FOR DEVELOPMENT - Set NEXT_PUBLIC_BYPASS_AUTH=true in .env.local
  const BYPASS_AUTH = process.env.NEXT_PUBLIC_BYPASS_AUTH === 'true'

  useEffect(() => {
    // Skip auth redirect when bypassing auth
    if (!BYPASS_AUTH && !loading && !user) {
      router.push('/auth/login')
    }
  }, [user, loading, router, BYPASS_AUTH])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Skip login page when bypassing auth
  if (!BYPASS_AUTH && !user) {
    return <LoginPage />
  }

  return <Dashboard />
}