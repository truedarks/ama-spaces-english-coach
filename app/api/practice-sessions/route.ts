import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateAllMetrics, countDiplomaticMarkers, countStructureMarkers } from '@/lib/metrics'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      userId,
      moduleType,
      transcript,
      duration,
      audioUrl,
      contentId,
      metrics: customMetrics,
    } = body

    if (!userId || !moduleType || !transcript || !duration) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Calculate base metrics
    const baseMetrics = calculateAllMetrics(transcript, duration)

    // Add module-specific metrics
    const metrics: any = {
      ...baseMetrics,
      ...customMetrics,
    }

    // Add AMA-specific metrics
    if (moduleType === 'ama_simulation') {
      metrics.diplomaticMarkers = countDiplomaticMarkers(transcript)
      metrics.structureMarkers = countStructureMarkers(transcript)
    }

    // Create practice session
    const session = await prisma.practiceSession.create({
      data: {
        userId,
        moduleType,
        duration,
        transcript,
        audioUrl,
        contentId,
        metrics: JSON.stringify(metrics),
      },
    })

    // Save progress metrics
    await prisma.progressMetric.createMany({
      data: [
        {
          userId,
          metricType: 'wpm',
          value: baseMetrics.wpm,
        },
        {
          userId,
          metricType: 'filler_rate',
          value: baseMetrics.fillerFrequency,
        },
      ],
    })

    // Update streak
    await updateStreak(userId)

    // Update daily goal
    await updateDailyGoal(userId, duration)

    return NextResponse.json(session)
  } catch (error) {
    console.error('Error creating practice session:', error)
    return NextResponse.json(
      { error: 'Failed to create practice session' },
      { status: 500 }
    )
  }
}

async function updateStreak(userId: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const streak = await prisma.streak.findUnique({
    where: { userId },
  })

  if (!streak) {
    await prisma.streak.create({
      data: {
        userId,
        current: 1,
        longest: 1,
        lastActive: today,
      },
    })
    return
  }

  const lastActive = new Date(streak.lastActive)
  lastActive.setHours(0, 0, 0, 0)

  const daysDiff = Math.floor(
    (today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24)
  )

  if (daysDiff === 0) {
    // Same day, no update needed
    return
  } else if (daysDiff === 1) {
    // Consecutive day
    await prisma.streak.update({
      where: { userId },
      data: {
        current: streak.current + 1,
        longest: Math.max(streak.longest, streak.current + 1),
        lastActive: today,
      },
    })
  } else {
    // Streak broken
    await prisma.streak.update({
      where: { userId },
      data: {
        current: 1,
        lastActive: today,
      },
    })
  }
}

async function updateDailyGoal(userId: string, durationSeconds: number) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const durationMinutes = Math.floor(durationSeconds / 60)

  const goal = await prisma.dailyGoal.findUnique({
    where: {
      userId_date: {
        userId,
        date: today,
      },
    },
  })

  if (goal) {
    await prisma.dailyGoal.update({
      where: { id: goal.id },
      data: {
        completed: goal.completed + durationMinutes,
      },
    })
  } else {
    await prisma.dailyGoal.create({
      data: {
        userId,
        date: today,
        target: 30, // Default 30 minutes
        completed: durationMinutes,
      },
    })
  }
}

