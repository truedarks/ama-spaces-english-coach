import { NextRequest, NextResponse } from 'next/server'
import { generateAmaQuestions } from '@/lib/llm-content-generator'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { count = 5, category, difficulty } = body

    const questions = await generateAmaQuestions(
      Math.min(count, 10), // Limit to 10 at a time
      category,
      difficulty
    )

    return NextResponse.json({ questions })
  } catch (error: any) {
    console.error('Error generating AMA questions:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate questions',
        details: error?.message || 'Unknown error',
      },
      { status: 500 }
    )
  }
}

