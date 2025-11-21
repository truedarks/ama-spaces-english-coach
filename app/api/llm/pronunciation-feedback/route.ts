import { NextRequest, NextResponse } from 'next/server'
import { generatePronunciationFeedback } from '@/lib/llm-feedback'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userPhrase, targetPhrase } = body

    if (!userPhrase || !targetPhrase) {
      return NextResponse.json(
        { error: 'Missing required fields: userPhrase, targetPhrase' },
        { status: 400 }
      )
    }

    const feedback = await generatePronunciationFeedback(userPhrase, targetPhrase)

    return NextResponse.json(feedback)
  } catch (error: any) {
    console.error('Error generating pronunciation feedback:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate pronunciation feedback',
        details: error?.message || 'Unknown error',
      },
      { status: 500 }
    )
  }
}

