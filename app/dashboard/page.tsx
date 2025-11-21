'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Navigation from '@/components/Navigation'

interface UserProgress {
  currentWeek: number
  currentDay: number
  streak: number
  weeklyGoal: number
  weeklyCompleted: number
}

export default function DashboardPage() {
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch user progress
    // In production, get userId from auth
    const userId = 'temp-user-id'
    
    fetch(`/api/users/${userId}/progress`)
      .then((res) => res.json())
      .then((data) => {
        setProgress(data)
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen flex items-center justify-center">Loading...</div>
      </>
    )
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="text-sm font-medium text-gray-700 mb-2">Current Week</div>
            <div className="text-4xl font-bold text-gray-900">{progress?.currentWeek || 0}</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="text-sm font-medium text-gray-700 mb-2">Day</div>
            <div className="text-4xl font-bold text-gray-900">{progress?.currentDay || 0}</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="text-sm font-medium text-gray-700 mb-2">Streak</div>
            <div className="text-4xl font-bold text-gray-900">{progress?.streak || 0} days</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="text-sm font-medium text-gray-700 mb-2">Weekly Progress</div>
            <div className="text-4xl font-bold text-gray-900">
              {progress?.weeklyCompleted || 0}/{progress?.weeklyGoal || 0} min
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white p-6 rounded-lg shadow mb-8 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Today's Practice</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link
              href="/practice/chunks"
              className="bg-white border-2 border-primary-200 p-5 rounded-lg hover:border-primary-400 hover:bg-primary-50 transition shadow-sm"
            >
              <h3 className="font-bold text-lg text-gray-900 mb-2">Chunks & Phrases</h3>
              <p className="text-sm text-gray-700">Practice key phrases</p>
            </Link>
            <Link
              href="/practice/shadowing"
              className="bg-white border-2 border-primary-200 p-5 rounded-lg hover:border-primary-400 hover:bg-primary-50 transition shadow-sm"
            >
              <h3 className="font-bold text-lg text-gray-900 mb-2">Shadowing</h3>
              <p className="text-sm text-gray-700">Imitate native speakers</p>
            </Link>
            <Link
              href="/practice/retelling"
              className="bg-white border-2 border-primary-200 p-5 rounded-lg hover:border-primary-400 hover:bg-primary-50 transition shadow-sm"
            >
              <h3 className="font-bold text-lg text-gray-900 mb-2">Retelling</h3>
              <p className="text-sm text-gray-700">Practice comprehension</p>
            </Link>
            <Link
              href="/practice/ama"
              className="bg-white border-2 border-primary-200 p-5 rounded-lg hover:border-primary-400 hover:bg-primary-50 transition shadow-sm"
            >
              <h3 className="font-bold text-lg text-gray-900 mb-2">AMA Simulation</h3>
              <p className="text-sm text-gray-700">Host conversations</p>
            </Link>
            <Link
              href="/practice/cold-call"
              className="bg-white border-2 border-primary-200 p-5 rounded-lg hover:border-primary-400 hover:bg-primary-50 transition shadow-sm"
            >
              <h3 className="font-bold text-lg text-gray-900 mb-2">Cold Call</h3>
              <p className="text-sm text-gray-700">Quick responses</p>
            </Link>
            <Link
              href="/progress"
              className="bg-white border-2 border-primary-200 p-5 rounded-lg hover:border-primary-400 hover:bg-primary-50 transition shadow-sm"
            >
              <h3 className="font-bold text-lg text-gray-900 mb-2">View Progress</h3>
              <p className="text-sm text-gray-700">See your analytics</p>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Activity</h2>
          <p className="text-gray-700">Your recent practice sessions will appear here</p>
        </div>
      </div>
    </div>
    </>
  )
}

