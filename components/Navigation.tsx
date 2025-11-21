'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Navigation() {
  const pathname = usePathname()

  // Don't show navigation on home page and login page
  if (pathname === '/' || pathname === '/login') {
    return null
  }

  const isAdmin = pathname.startsWith('/admin')
  const isPractice = pathname.startsWith('/practice')
  const isDashboard = pathname === '/dashboard'
  const isProgress = pathname === '/progress'
  const isOnboarding = pathname === '/onboarding'

  return (
    <nav className="bg-white border-b-2 border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo / Home */}
          <div className="flex items-center">
            <Link
              href="/dashboard"
              className="text-xl font-bold text-primary-600 hover:text-primary-700 transition"
            >
              🎤 AMA Coach
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center gap-4">
            {!isOnboarding && (
              <>
                <Link
                  href="/dashboard"
                  className={`px-3 py-2 rounded-lg font-semibold text-sm transition ${
                    isDashboard
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Dashboard
                </Link>
                {isPractice && (
                  <>
                    <Link
                      href="/practice/chunks"
                      className={`px-3 py-2 rounded-lg font-semibold text-sm transition ${
                        pathname === '/practice/chunks'
                          ? 'bg-primary-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Chunks
                    </Link>
                    <Link
                      href="/practice/ama"
                      className={`px-3 py-2 rounded-lg font-semibold text-sm transition ${
                        pathname === '/practice/ama'
                          ? 'bg-primary-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      AMA
                    </Link>
                    <Link
                      href="/practice/shadowing"
                      className={`px-3 py-2 rounded-lg font-semibold text-sm transition ${
                        pathname === '/practice/shadowing'
                          ? 'bg-primary-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Shadowing
                    </Link>
                    <Link
                      href="/practice/retelling"
                      className={`px-3 py-2 rounded-lg font-semibold text-sm transition ${
                        pathname === '/practice/retelling'
                          ? 'bg-primary-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Retelling
                    </Link>
                    <Link
                      href="/practice/cold-call"
                      className={`px-3 py-2 rounded-lg font-semibold text-sm transition ${
                        pathname === '/practice/cold-call'
                          ? 'bg-primary-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Cold Call
                    </Link>
                  </>
                )}
                <Link
                  href="/progress"
                  className={`px-3 py-2 rounded-lg font-semibold text-sm transition ${
                    isProgress
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Progress
                </Link>
                <Link
                  href="/admin"
                  className={`px-3 py-2 rounded-lg font-semibold text-sm transition ${
                    isAdmin
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Admin
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

