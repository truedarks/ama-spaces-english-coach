import { NextRequest, NextResponse } from 'next/server'
import { generateDiplomaticPhrasings } from '@/lib/llm-feedback'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, context } = body

    if (!text) {
      return NextResponse.json(
        { error: 'Missing required field: text' },
        { status: 400 }
      )
    }

    const phrasings = await generateDiplomaticPhrasings(text, context)

    return NextResponse.json({ phrasings })
  } catch (error: any) {
    console.error('Error generating diplomatic phrasings:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate diplomatic phrasings',
        details: error?.message || 'Unknown error',
      },
      { status: 500 }
    )
  }
}

