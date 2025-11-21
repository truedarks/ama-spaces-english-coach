import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const difficulty = searchParams.get('difficulty')

    const where: any = {}
    if (difficulty) {
      where.difficulty = parseInt(difficulty)
    }

    const clips = await prisma.retellingClip.findMany({
      where,
      orderBy: { difficulty: 'asc' },
    })

    // Parse JSON strings back to arrays
    const parsedClips = clips.map(clip => ({
      ...clip,
      keyPhrases: clip.keyPhrases ? JSON.parse(clip.keyPhrases) : [],
    }))

    return NextResponse.json(parsedClips)
  } catch (error) {
    console.error('Error fetching retelling clips:', error)
    return NextResponse.json(
      { error: 'Failed to fetch clips' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, audioUrl, transcript, keyPhrases, duration, difficulty } = body

    // For LLM-generated clips, audioUrl can be empty (will be added later)
    if (!title || !transcript || !keyPhrases) {
      return NextResponse.json(
        { error: 'Missing required fields: title, transcript, keyPhrases' },
        { status: 400 }
      )
    }

    const newClip = await prisma.retellingClip.create({
      data: {
        title,
        description: description || null,
        audioUrl: audioUrl || '', // Allow empty audioUrl for LLM-generated clips
        transcript,
        keyPhrases: JSON.stringify(Array.isArray(keyPhrases) ? keyPhrases : []),
        duration: duration || 60,
        difficulty: difficulty || 1,
      },
    })

    return NextResponse.json(newClip)
  } catch (error) {
    console.error('Error creating retelling clip:', error)
    return NextResponse.json(
      { error: 'Failed to create clip' },
      { status: 500 }
    )
  }
}

