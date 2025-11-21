import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const difficulty = searchParams.get('difficulty')

    const where: any = {}
    if (category) {
      where.category = category
    }
    if (difficulty) {
      where.difficulty = parseInt(difficulty)
    }

    const phrases = await prisma.phraseBank.findMany({
      where,
      orderBy: { difficulty: 'asc' },
    })

    return NextResponse.json(phrases)
  } catch (error) {
    console.error('Error fetching phrases:', error)
    return NextResponse.json(
      { error: 'Failed to fetch phrases' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { category, phrase, translation, audioUrl, difficulty } = body

    if (!category || !phrase) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const newPhrase = await prisma.phraseBank.create({
      data: {
        category,
        phrase,
        translation,
        audioUrl,
        difficulty: difficulty || 1,
      },
    })

    return NextResponse.json(newPhrase)
  } catch (error) {
    console.error('Error creating phrase:', error)
    return NextResponse.json(
      { error: 'Failed to create phrase' },
      { status: 500 }
    )
  }
}

