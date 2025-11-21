import { NextRequest, NextResponse } from 'next/server'
import { generateRetellingClip } from '@/lib/llm-content-generator'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { topic, duration = 60 } = body

    if (!topic) {
      return NextResponse.json(
        { error: 'Missing required field: topic' },
        { status: 400 }
      )
    }

    const clip = await generateRetellingClip(topic, duration)

    return NextResponse.json({ clip })
  } catch (error: any) {
    console.error('Error generating retelling clip:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate retelling clip',
        details: error?.message || 'Unknown error',
      },
      { status: 500 }
    )
  }
}

