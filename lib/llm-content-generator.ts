// LLM-powered content generation for the English Coach app
// Generates questions, phrases, and other educational content

import { LLMAdapter, createLLMAdapter } from './llm-adapter'

export interface GeneratedAmaQuestion {
  question: string
  category: 'friendly' | 'technical' | 'challenging' | 'off_topic' | 'hostile'
  difficulty: number
  suggestedMarkers?: string[]
}

export interface GeneratedPhrase {
  phrase: string
  translation: string
  category: 'greetings' | 'transitions' | 'compliments' | 'hostile_handling' | 'moderation' | 'closing'
  difficulty: number
}

export interface GeneratedRetellingClip {
  title: string
  transcript: string
  keyPhrases: string[]
  description?: string
}

export interface GeneratedColdCallQuestion {
  question: string
  category: 'friendly' | 'technical' | 'challenging' | 'off_topic' | 'hostile'
  difficulty: number
}

// Generate AMA questions
export async function generateAmaQuestions(
  count: number = 5,
  category?: string,
  difficulty?: number
): Promise<GeneratedAmaQuestion[]> {
  const llm = createLLMAdapter()
  if (!llm) {
    throw new Error('LLM not available')
  }

  const systemPrompt = `You are an expert English language coach creating practice questions for AMA and Spaces-style conversations. Generate realistic, engaging questions that help students practice hosting live conversations.`

  const categoryFilter = category ? `Category: ${category}` : 'Mix of categories (friendly, technical, challenging, off_topic, hostile)'
  const difficultyFilter = difficulty ? `Difficulty: ${difficulty} (1=easy, 5=hard)` : 'Mix of difficulties (1-5)'

  const userPrompt = `Generate ${count} AMA practice questions for English learners practicing to host live conversations.

${categoryFilter}
${difficultyFilter}

Requirements:
- Questions should be realistic and engaging
- Suitable for AMA/Space-style live conversations
- Help students practice handling different question types
- Include suggested diplomatic markers for each question

Format as JSON array:
[
  {
    "question": "question text",
    "category": "friendly|technical|challenging|off_topic|hostile",
    "difficulty": 1-5,
    "suggestedMarkers": ["marker 1", "marker 2"]
  }
]`

  try {
    const response = await llm.generate([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ])

    // Try to parse JSON
    const jsonMatch = response.content.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return parsed.slice(0, count)
    }

    // Fallback: extract questions from text
    return extractQuestionsFromText(response.content, count)
  } catch (error) {
    console.error('Error generating AMA questions:', error)
    throw error
  }
}

// Generate phrases for Chunks & Phrases practice
export async function generatePhrases(
  count: number = 5,
  category?: string,
  difficulty?: number
): Promise<GeneratedPhrase[]> {
  const llm = createLLMAdapter()
  if (!llm) {
    throw new Error('LLM not available')
  }

  const systemPrompt = `You are an expert English language coach creating practice phrases for AMA and Spaces-style conversations. Generate natural, useful phrases with Russian translations.`

  const categoryFilter = category ? `Category: ${category}` : 'Mix of categories (greetings, transitions, compliments, hostile_handling, moderation, closing)'
  const difficultyFilter = difficulty ? `Difficulty: ${difficulty}` : 'Mix of difficulties (1-5)'

  const userPrompt = `Generate ${count} English phrases for practicing AMA/Space hosting skills.

${categoryFilter}
${difficultyFilter}

Requirements:
- Natural, conversational phrases
- Suitable for live AMA/Space conversations
- Include Russian translation
- Phrases should be practical and commonly used

Format as JSON array:
[
  {
    "phrase": "English phrase",
    "translation": "Russian translation",
    "category": "greetings|transitions|compliments|hostile_handling|moderation|closing",
    "difficulty": 1-5
  }
]`

  try {
    const response = await llm.generate([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ])

    const jsonMatch = response.content.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return parsed.slice(0, count)
    }

    return extractPhrasesFromText(response.content, count)
  } catch (error) {
    console.error('Error generating phrases:', error)
    throw error
  }
}

// Generate retelling clips
export async function generateRetellingClip(
  topic: string,
  duration: number = 60
): Promise<GeneratedRetellingClip> {
  const llm = createLLMAdapter()
  if (!llm) {
    throw new Error('LLM not available')
  }

  const systemPrompt = `You are an expert English language coach creating retelling practice content. Generate engaging, educational content suitable for comprehension and retelling practice.`

  const userPrompt = `Create a retelling practice clip about: "${topic}"

Duration: approximately ${duration} seconds of speaking

Requirements:
- Engaging, educational content
- Suitable for intermediate English learners
- Clear structure with key points
- Natural, conversational style

Provide:
1. A title for the clip
2. The full transcript (${duration} seconds of speaking, approximately ${Math.floor(duration * 2)} words)
3. 5-7 key phrases/concepts that should be covered in retelling
4. Optional description

Format as JSON:
{
  "title": "Clip title",
  "transcript": "Full transcript text...",
  "keyPhrases": ["key phrase 1", "key phrase 2", ...],
  "description": "Brief description"
}`

  try {
    const response = await llm.generate([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ])

    const jsonMatch = response.content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }

    // Fallback
    return {
      title: `Clip about ${topic}`,
      transcript: response.content.substring(0, 500),
      keyPhrases: [],
    }
  } catch (error) {
    console.error('Error generating retelling clip:', error)
    throw error
  }
}

// Helper functions for text extraction
function extractQuestionsFromText(text: string, count: number): GeneratedAmaQuestion[] {
  const questions: GeneratedAmaQuestion[] = []
  const lines = text.split('\n').filter((l) => l.trim())
  
  for (const line of lines) {
    if (questions.length >= count) break
    
    // Try to extract question
    const questionMatch = line.match(/["']([^"']+)["']|(\d+\.\s*)(.+)/)
    if (questionMatch) {
      const questionText = questionMatch[1] || questionMatch[3]
      if (questionText && questionText.length > 10) {
        questions.push({
          question: questionText.trim(),
          category: 'friendly',
          difficulty: 2,
          suggestedMarkers: [],
        })
      }
    }
  }
  
  return questions.slice(0, count)
}

function extractPhrasesFromText(text: string, count: number): GeneratedPhrase[] {
  const phrases: GeneratedPhrase[] = []
  const lines = text.split('\n').filter((l) => l.trim())
  
  for (const line of lines) {
    if (phrases.length >= count) break
    
    // Try to extract phrase
    const phraseMatch = line.match(/["']([^"']+)["']/)
    if (phraseMatch) {
      const phraseText = phraseMatch[1]
      if (phraseText && phraseText.length > 5) {
        phrases.push({
          phrase: phraseText.trim(),
          translation: '',
          category: 'greetings',
          difficulty: 2,
        })
      }
    }
  }
  
  return phrases.slice(0, count)
}

// Generate Cold Call questions (quick response questions)
export async function generateColdCallQuestions(
  count: number = 10
): Promise<GeneratedColdCallQuestion[]> {
  const llm = createLLMAdapter()
  if (!llm) {
    throw new Error('LLM not available')
  }

  const systemPrompt = `You are an expert English language coach creating quick-response practice questions for Cold Call exercises. These are rapid-fire questions designed to help students practice thinking and responding quickly (5-10 seconds).`

  const userPrompt = `Generate ${count} Cold Call practice questions for English learners.

Requirements:
- Questions should be short and answerable in 5-10 seconds
- Suitable for quick response practice
- Mix of categories (friendly, technical, challenging, off_topic, hostile)
- Difficulty level 1 (easy) - students need to respond quickly
- Questions should be realistic and engaging
- Examples: "What's your favorite hobby?", "How do you handle stress?", "What's the biggest challenge in your field?"

Format as JSON array:
[
  {
    "question": "question text",
    "category": "friendly|technical|challenging|off_topic|hostile",
    "difficulty": 1
  }
]`

  try {
    const response = await llm.generate([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ])

    // Try to parse JSON
    const jsonMatch = response.content.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return parsed.slice(0, count)
    }

    // Fallback: extract questions from text
    const questions: GeneratedColdCallQuestion[] = []
    const lines = response.content.split('\n').filter((l) => l.trim())
    
    for (const line of lines) {
      if (questions.length >= count) break
      
      const questionMatch = line.match(/["']([^"']+)["']|(\d+\.\s*)(.+)/)
      if (questionMatch) {
        const questionText = questionMatch[1] || questionMatch[3]
        if (questionText && questionText.length > 10) {
          questions.push({
            question: questionText.trim(),
            category: 'friendly',
            difficulty: 1,
          })
        }
      }
    }
    
    return questions.slice(0, count)
  } catch (error) {
    console.error('Error generating Cold Call questions:', error)
    throw error
  }
}

