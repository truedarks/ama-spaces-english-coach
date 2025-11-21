import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateAllMetrics } from '@/lib/metrics'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      userId,
      type,
      taskNumber,
      transcript,
      duration,
      audioUrl,
      metadata,
    } = body

    if (!userId || !type || !taskNumber || !transcript || !duration) {
      return NextResponse.json(
        { 
          error: 'Missing required fields',
          received: { userId: !!userId, type: !!type, taskNumber: !!taskNumber, transcript: !!transcript, duration: !!duration }
        },
        { status: 400 }
      )
    }

    if (!transcript.trim()) {
      return NextResponse.json(
        { error: 'Transcript cannot be empty' },
        { status: 400 }
      )
    }

    if (duration <= 0) {
      return NextResponse.json(
        { error: 'Duration must be greater than 0' },
        { status: 400 }
      )
    }

    // Ensure user exists
    let user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      // Create user if doesn't exist
      user = await prisma.user.create({
        data: {
          id: userId,
          email: `${userId}@temp.com`,
          name: 'Temporary User',
        },
      })
    }

    // Calculate metrics
    const metrics = calculateAllMetrics(transcript, duration)

    // Create assessment record
    const assessment = await prisma.assessment.create({
      data: {
        userId,
        type,
        taskNumber,
        transcript,
        audioUrl: audioUrl || '',
        wpm: metrics.wpm,
        pauseDuration: metrics.pauseDuration,
        fillerFrequency: metrics.fillerFrequency,
        phraseComplexity: metrics.phraseComplexity,
        coverageScore: metadata?.coverageScore,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    })

    // Update user baseline status if all 3 tasks completed
    const completedTasks = await prisma.assessment.count({
      where: {
        userId,
        type: { startsWith: 'baseline_' },
      },
    })

    if (completedTasks >= 3) {
      await prisma.user.update({
        where: { id: userId },
        data: { baselineCompleted: true },
      })
    }

    return NextResponse.json(assessment)
  } catch (error: any) {
    console.error('Error creating assessment:', error)
    return NextResponse.json(
      { 
        error: 'Failed to create assessment',
        details: error?.message || 'Unknown error',
        stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined
      },
      { status: 500 }
    )
  }
}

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

    const assessments = await prisma.assessment.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
    })

    return NextResponse.json(assessments)
  } catch (error) {
    console.error('Error fetching assessments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch assessments' },
      { status: 500 }
    )
  }
}

