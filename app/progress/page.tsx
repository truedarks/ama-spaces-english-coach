'use client'

import { useState, useEffect } from 'react'
import Navigation from '@/components/Navigation'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
)

interface ProgressData {
  wpm: Array<{ date: string; value: number }>
  fillerRate: Array<{ date: string; value: number }>
  shadowingAccuracy: Array<{ date: string; value: number }>
  retellingCoverage: Array<{ date: string; value: number }>
}

export default function ProgressPage() {
  const [data, setData] = useState<ProgressData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/progress/metrics?userId=temp-user-id')
      .then((res) => res.json())
      .then((data) => {
        setData(data)
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }, [])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  const wpmData = {
    labels: data?.wpm.map((d) => d.date) || [],
    datasets: [
      {
        label: 'Words Per Minute',
        data: data?.wpm.map((d) => d.value) || [],
        borderColor: 'rgb(14, 165, 233)',
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
      },
    ],
  }

  const fillerData = {
    labels: data?.fillerRate.map((d) => d.date) || [],
    datasets: [
      {
        label: 'Filler Words Per Minute',
        data: data?.fillerRate.map((d) => d.value) || [],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
      },
    ],
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen p-8">
        <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Progress & Analytics</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Words Per Minute Trend</h2>
            <Line data={wpmData} options={{ responsive: true }} />
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Filler Rate Trend</h2>
            <Line data={fillerData} options={{ responsive: true }} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Weekly Summary</h2>
          <p className="text-gray-700">Your weekly progress summary will appear here</p>
        </div>
      </div>
    </div>
    </>
  )
}

