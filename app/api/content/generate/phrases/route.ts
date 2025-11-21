import { NextRequest, NextResponse } from 'next/server'
import { generatePhrases } from '@/lib/llm-content-generator'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { count = 5, category, difficulty } = body

    const phrases = await generatePhrases(
      Math.min(count, 10), // Limit to 10 at a time
      category,
      difficulty
    )

    return NextResponse.json({ phrases })
  } catch (error: any) {
    console.error('Error generating phrases:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate phrases',
        details: error?.message || 'Unknown error',
      },
      { status: 500 }
    )
  }
}

