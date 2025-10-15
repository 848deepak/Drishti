"use client"

import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { X, Shield, BarChart3, AlertTriangle, FileText, Settings, Plus, Users, Database } from 'lucide-react'
import { User } from '@/lib/auth'
import { cn } from '@/lib/utils'

type Page = 'dashboard' | 'incidents' | 'alerts' | 'threat-intelligence' | 'settings' | 'submit'

interface SidebarProps {
  currentPage: Page
  setCurrentPage: (page: Page) => void
  isOpen: boolean
  onClose: () => void
  user: User
}

const navigation = [
  { name: 'Dashboard', page: 'dashboard' as Page, icon: BarChart3 },
  { name: 'Submit Incident', page: 'submit' as Page, icon: Plus },
  { name: 'Incidents', page: 'incidents' as Page, icon: FileText },
  { name: 'Alerts', page: 'alerts' as Page, icon: AlertTriangle },
]

const analystNavigation = [
  { name: 'Threat Intelligence', page: 'threat-intelligence' as Page, icon: Database },
]

const adminNavigation = [
  { name: 'User Management', page: 'users' as Page, icon: Users },
]

export default function Sidebar({ currentPage, setCurrentPage, isOpen, onClose, user }: SidebarProps) {
  const isAnalyst = user.role === 'analyst' || user.role === 'admin'
  const isAdmin = user.role === 'admin'

  const handlePageChange = (page: Page) => {
    setCurrentPage(page)
    onClose()
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white shadow-lg">
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
        <div className="flex items-center">
          <Shield className="h-8 w-8 text-blue-600" />
          <span className="ml-2 text-xl font-bold text-gray-900">CERT-Army</span>
        </div>
        <button
          onClick={onClose}
          className="md:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <div className="flex-1 flex flex-col overflow-y-auto">
        <nav className="flex-1 px-2 py-4 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.name}
                onClick={() => handlePageChange(item.page)}
                className={cn(
                  'group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-colors',
                  currentPage === item.page
                    ? 'bg-blue-100 text-blue-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <Icon
                  className={cn(
                    'mr-3 h-5 w-5 flex-shrink-0',
                    currentPage === item.page ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                  )}
                />
                {item.name}
              </button>
            )
          })}

          {isAnalyst && (
            <>
              <div className="border-t border-gray-200 my-4"></div>
              <div className="px-2 py-1">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Analyst Tools
                </h3>
              </div>
              {analystNavigation.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.name}
                    onClick={() => handlePageChange(item.page)}
                    className={cn(
                      'group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-colors',
                      currentPage === item.page
                        ? 'bg-blue-100 text-blue-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    )}
                  >
                    <Icon
                      className={cn(
                        'mr-3 h-5 w-5 flex-shrink-0',
                        currentPage === item.page ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                      )}
                    />
                    {item.name}
                  </button>
                )
              })}
            </>
          )}

          {isAdmin && (
            <>
              <div className="border-t border-gray-200 my-4"></div>
              <div className="px-2 py-1">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Admin Tools
                </h3>
              </div>
              {adminNavigation.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.name}
                    onClick={() => handlePageChange(item.page)}
                    className={cn(
                      'group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-colors',
                      currentPage === item.page
                        ? 'bg-blue-100 text-blue-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    )}
                  >
                    <Icon
                      className={cn(
                        'mr-3 h-5 w-5 flex-shrink-0',
                        currentPage === item.page ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                      )}
                    />
                    {item.name}
                  </button>
                )
              })}
            </>
          )}

          <div className="border-t border-gray-200 my-4"></div>
          <button
            onClick={() => handlePageChange('settings')}
            className={cn(
              'group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-colors',
              currentPage === 'settings'
                ? 'bg-blue-100 text-blue-900'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            )}
          >
            <Settings
              className={cn(
                'mr-3 h-5 w-5 flex-shrink-0',
                currentPage === 'settings' ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
              )}
            />
            Settings
          </button>
        </nav>

        <div className="flex-shrink-0 border-t border-gray-200 p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
                <span className="text-sm font-medium text-white">
                  {user.profile.first_name?.[0] || user.email[0].toUpperCase()}
                </span>
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700">
                {user.profile.first_name && user.profile.last_name
                  ? `${user.profile.first_name} ${user.profile.last_name}`
                  : user.email}
              </p>
              <p className="text-xs text-gray-500 capitalize">{user.role}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile sidebar */}
      <Transition.Root show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-40 md:hidden" onClose={onClose}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-600 bg-opacity-75" />
          </Transition.Child>

          <div className="fixed inset-0 flex z-40">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative flex-1 flex flex-col max-w-xs w-full">
                {sidebarContent}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Desktop sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          {sidebarContent}
        </div>
      </div>
    </>
  )
}
