import { NextRequest, NextResponse } from 'next/server'
import { generateEnhancedFeedback, FeedbackContext } from '@/lib/llm-feedback'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      transcript,
      metrics,
      moduleType,
      question,
      nativeTranscript,
    } = body

    if (!transcript || !metrics || !moduleType) {
      return NextResponse.json(
        { error: 'Missing required fields: transcript, metrics, moduleType' },
        { status: 400 }
      )
    }

    const context: FeedbackContext = {
      transcript,
      metrics,
      moduleType,
      question,
      nativeTranscript,
    }

    const feedback = await generateEnhancedFeedback(context)

    return NextResponse.json(feedback)
  } catch (error: any) {
    console.error('Error generating enhanced feedback:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate enhanced feedback',
        details: error?.message || 'Unknown error',
      },
      { status: 500 }
    )
  }
}

