import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const userId = params.userId

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        streak: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Calculate weekly progress
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - weekStart.getDay())
    weekStart.setHours(0, 0, 0, 0)

    const weeklySessions = await prisma.practiceSession.findMany({
      where: {
        userId,
        completedAt: {
          gte: weekStart,
        },
      },
    })

    const weeklyCompleted = weeklySessions.reduce(
      (sum, session) => sum + Math.floor(session.duration / 60),
      0
    )

    return NextResponse.json({
      currentWeek: user.currentWeek,
      currentDay: user.currentDay,
      streak: user.streak?.current || 0,
      weeklyGoal: 150, // 30 min/day * 5 days
      weeklyCompleted,
    })
  } catch (error) {
    console.error('Error fetching user progress:', error)
    return NextResponse.json(
      { error: 'Failed to fetch progress' },
      { status: 500 }
    )
  }
}

