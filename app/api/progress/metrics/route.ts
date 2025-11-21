import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { format } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      )
    }

    // Get metrics from last 30 days
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const metrics = await prisma.progressMetric.findMany({
      where: {
        userId,
        date: {
          gte: thirtyDaysAgo,
        },
      },
      orderBy: {
        date: 'asc',
      },
    })

    // Group by date and metric type
    const grouped: Record<string, Record<string, number>> = {}

    for (const metric of metrics) {
      const dateKey = format(new Date(metric.date), 'yyyy-MM-dd')
      if (!grouped[dateKey]) {
        grouped[dateKey] = {}
      }
      grouped[dateKey][metric.metricType] = metric.value
    }

    // Format for charts
    const wpm = Object.entries(grouped).map(([date, values]) => ({
      date,
      value: values.wpm || 0,
    }))

    const fillerRate = Object.entries(grouped).map(([date, values]) => ({
      date,
      value: values.filler_rate || 0,
    }))

    const shadowingAccuracy = Object.entries(grouped).map(([date, values]) => ({
      date,
      value: values.shadowing_accuracy || 0,
    }))

    const retellingCoverage = Object.entries(grouped).map(([date, values]) => ({
      date,
      value: values.retelling_coverage || 0,
    }))

    return NextResponse.json({
      wpm,
      fillerRate,
      shadowingAccuracy,
      retellingCoverage,
    })
  } catch (error) {
    console.error('Error fetching progress metrics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch metrics' },
      { status: 500 }
    )
  }
}

