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

    const clips = await prisma.shadowingClip.findMany({
      where,
      orderBy: { difficulty: 'asc' },
    })

    return NextResponse.json(clips)
  } catch (error) {
    console.error('Error fetching shadowing clips:', error)
    return NextResponse.json(
      { error: 'Failed to fetch clips' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, audioUrl, transcript, duration, difficulty } = body

    if (!title || !audioUrl || !transcript) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const newClip = await prisma.shadowingClip.create({
      data: {
        title,
        description,
        audioUrl,
        transcript,
        duration: duration || 30,
        difficulty: difficulty || 1,
      },
    })

    return NextResponse.json(newClip)
  } catch (error) {
    console.error('Error creating shadowing clip:', error)
    return NextResponse.json(
      { error: 'Failed to create clip' },
      { status: 500 }
    )
  }
}

