import { NextRequest, NextResponse } from 'next/server'
import { generateColdCallQuestions } from '@/lib/llm-content-generator'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { count = 10 } = body

    const questions = await generateColdCallQuestions(
      Math.min(count, 20) // Limit to 20 at a time
    )

    return NextResponse.json({ questions })
  } catch (error: any) {
    console.error('Error generating Cold Call questions:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate questions',
        details: error?.message || 'Unknown error',
      },
      { status: 500 }
    )
  }
}

