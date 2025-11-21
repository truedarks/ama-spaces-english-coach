import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const difficulty = searchParams.get('difficulty')

    const where: any = {}
    if (category) {
      where.category = category
    }
    if (difficulty) {
      where.difficulty = parseInt(difficulty)
    }

    const questions = await prisma.amaQuestion.findMany({
      where,
      orderBy: { difficulty: 'asc' },
    })

    // Parse JSON strings back to arrays
    const parsedQuestions = questions.map(q => ({
      ...q,
      suggestedMarkers: q.suggestedMarkers ? JSON.parse(q.suggestedMarkers) : undefined,
    }))

    return NextResponse.json(parsedQuestions)
  } catch (error) {
    console.error('Error fetching AMA questions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch questions' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { category, question, difficulty, suggestedMarkers } = body

    if (!category || !question) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const newQuestion = await prisma.amaQuestion.create({
      data: {
        category,
        question,
        difficulty: difficulty || 1,
        suggestedMarkers: suggestedMarkers ? JSON.stringify(suggestedMarkers) : null,
      },
    })

    return NextResponse.json(newQuestion)
  } catch (error) {
    console.error('Error creating question:', error)
    return NextResponse.json(
      { error: 'Failed to create question' },
      { status: 500 }
    )
  }
}

