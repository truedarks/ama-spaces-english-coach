import { NextRequest, NextResponse } from 'next/server'
import { generateRetellingAnalysis } from '@/lib/llm-feedback'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userRetelling, originalTranscript, keyPhrases } = body

    if (!userRetelling || !originalTranscript) {
      return NextResponse.json(
        { error: 'Missing required fields: userRetelling, originalTranscript' },
        { status: 400 }
      )
    }

    const analysis = await generateRetellingAnalysis(
      userRetelling,
      originalTranscript,
      keyPhrases || []
    )

    return NextResponse.json(analysis)
  } catch (error: any) {
    console.error('Error generating retelling analysis:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate retelling analysis',
        details: error?.message || 'Unknown error',
      },
      { status: 500 }
    )
  }
}

