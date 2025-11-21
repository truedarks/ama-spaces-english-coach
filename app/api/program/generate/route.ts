import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateProgram } from '@/lib/curriculum-generator'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, duration = 8 } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      )
    }

    // Get baseline assessments
    const assessments = await prisma.assessment.findMany({
      where: {
        userId,
        type: { startsWith: 'baseline_' },
      },
    })

    if (assessments.length < 3) {
      return NextResponse.json(
        { error: 'Baseline assessment not completed' },
        { status: 400 }
      )
    }

    // Calculate average baseline metrics
    const avgWpm =
      assessments.reduce((sum, a) => sum + (a.wpm || 0), 0) / assessments.length
    const avgFiller =
      assessments.reduce((sum, a) => sum + (a.fillerFrequency || 0), 0) /
      assessments.length
    const avgCoverage =
      assessments
        .filter((a) => a.coverageScore !== null)
        .reduce((sum, a) => sum + (a.coverageScore || 0), 0) /
      Math.max(
        1,
        assessments.filter((a) => a.coverageScore !== null).length
      )
    const avgComplexity =
      assessments.reduce((sum, a) => sum + (a.phraseComplexity || 0), 0) /
      assessments.length

    // Generate program
    const program = generateProgram(
      {
        wpm: avgWpm,
        fillerFrequency: avgFiller,
        coverageScore: avgCoverage,
        phraseComplexity: avgComplexity,
      },
      duration as 8 | 12
    )

    // Save program to user
    await prisma.user.update({
      where: { id: userId },
      data: {
        programStartDate: new Date(),
        programDuration: duration,
        currentWeek: 1,
        currentDay: 1,
      },
    })

    // Save program template days
    for (const day of program.days) {
      await prisma.programTemplate.upsert({
        where: {
          week_day: {
            week: day.week,
            day: day.day,
          },
        },
        create: {
          week: day.week,
          day: day.day,
          moduleTypes: JSON.stringify(day.modules.map((m) => ({
            type: m.type,
            duration: m.duration,
            difficulty: m.difficulty,
          }))),
        },
        update: {
          moduleTypes: JSON.stringify(day.modules.map((m) => ({
            type: m.type,
            duration: m.duration,
            difficulty: m.difficulty,
          }))),
        },
      })
    }

    return NextResponse.json(program)
  } catch (error) {
    console.error('Error generating program:', error)
    return NextResponse.json(
      { error: 'Failed to generate program' },
      { status: 500 }
    )
  }
}

