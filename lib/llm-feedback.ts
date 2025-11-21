// LLM-powered feedback generation
// Provides human-like commentary and improvement suggestions

import { LLMAdapter, createLLMAdapter } from './llm-adapter'
import { generateFeedback, FeedbackResult } from './feedback'

export interface EnhancedFeedbackResult extends FeedbackResult {
  llmCommentary?: string
  alternativePhrasings?: string[]
  improvementScript?: string
}

export interface FeedbackContext {
  transcript: string
  metrics: {
    wpm?: number
    fillerFrequency?: number
    phraseComplexity?: number
    coverageScore?: number
    diplomaticMarkers?: number
    structureMarkers?: number
  }
  moduleType: 'chunks' | 'shadowing' | 'retelling' | 'ama_simulation' | 'cold_call'
  question?: string
  nativeTranscript?: string
}

export async function generateEnhancedFeedback(
  context: FeedbackContext
): Promise<EnhancedFeedbackResult> {
  // Start with rule-based feedback
  const baseFeedback = generateFeedback(context.metrics)

  // Try to enhance with LLM if available
  const llm = createLLMAdapter()
  if (!llm) {
    return baseFeedback
  }

  try {
    const llmCommentary = await generateLLMCommentary(llm, context)
    const alternativePhrasings = await generateAlternativePhrasings(llm, context)
    const improvementScript = await generateImprovementScript(llm, context, baseFeedback)

    return {
      ...baseFeedback,
      llmCommentary,
      alternativePhrasings,
      improvementScript,
    }
  } catch (error) {
    console.error('Error generating LLM feedback:', error)
    // Return base feedback if LLM fails
    return baseFeedback
  }
}

async function generateLLMCommentary(
  llm: LLMAdapter,
  context: FeedbackContext
): Promise<string> {
  const systemPrompt = `You are an expert English language coach specializing in helping non-native speakers improve their conversational English for hosting AMA and Spaces-style live conversations.

Provide constructive, encouraging feedback in English. Be specific, actionable, and supportive. Keep responses concise (2-3 sentences).`

  const userPrompt = `Analyze this English speaking practice session:

Module: ${context.moduleType}
Transcript: "${context.transcript}"
${context.question ? `Question: "${context.question}"` : ''}
${context.nativeTranscript ? `Target/Reference: "${context.nativeTranscript}"` : ''}

Metrics:
- Words per minute: ${context.metrics.wpm || 'N/A'}
- Filler frequency: ${context.metrics.fillerFrequency || 'N/A'} per minute
- Phrase complexity: ${context.metrics.phraseComplexity || 'N/A'}%
${context.metrics.coverageScore ? `- Content coverage: ${context.metrics.coverageScore}%` : ''}
${context.metrics.diplomaticMarkers ? `- Diplomatic markers: ${context.metrics.diplomaticMarkers}` : ''}
${context.metrics.structureMarkers ? `- Structure markers: ${context.metrics.structureMarkers}` : ''}

Provide a brief, encouraging commentary on the overall performance. Highlight 1-2 specific strengths and 1-2 areas for improvement.`

  const response = await llm.generate([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ])

  return response.content
}

async function generateAlternativePhrasings(
  llm: LLMAdapter,
  context: FeedbackContext
): Promise<string[]> {
  if (!context.transcript || context.transcript.trim().length < 10) {
    return []
  }

  const systemPrompt = `You are an expert English language coach. Provide alternative, more polished phrasings for conversational English.`

  const userPrompt = `The user said: "${context.transcript}"

Provide 2-3 alternative, more natural and polished ways to express the same idea. Each alternative should:
- Be more fluent and natural
- Use better collocations and discourse markers
- Sound more confident and professional
- Be suitable for hosting AMA/Space conversations

Format as a simple list, one per line.`

  const response = await llm.generate([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ])

  // Parse response into array
  const alternatives = response.content
    .split('\n')
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter((line) => line.length > 0)
    .slice(0, 3)

  return alternatives
}

async function generateImprovementScript(
  llm: LLMAdapter,
  context: FeedbackContext,
  baseFeedback: FeedbackResult
): Promise<string> {
  const systemPrompt = `You are an expert English language coach. Create short, actionable improvement scripts for practice sessions.`

  const userPrompt = `Based on this feedback:
${baseFeedback.suggestions.map((s) => `- ${s}`).join('\n')}

${baseFeedback.examples ? `Examples:\n${baseFeedback.examples.map((e) => `- ${e}`).join('\n')}` : ''}

Create a brief improvement script (30-60 seconds of reading) that:
1. Acknowledges what the user did well
2. Explains the main area for improvement
3. Provides a clear practice exercise or tip
4. Encourages continued practice

Keep it concise, encouraging, and actionable. Write in English.`

  const response = await llm.generate([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ])

  return response.content
}

// Generate retelling analysis - structure and logic analysis
export async function generateRetellingAnalysis(
  userRetelling: string,
  originalTranscript: string,
  keyPhrases: string[]
): Promise<{
  structureAnalysis: string
  missingPoints: string[]
  suggestions: string[]
}> {
  const llm = createLLMAdapter()
  if (!llm) {
    return {
      structureAnalysis: '',
      missingPoints: [],
      suggestions: [],
    }
  }

  const systemPrompt = `You are an expert English language coach specializing in comprehension and retelling skills. Analyze retelling exercises to help students improve their ability to summarize and recall information.`

  const userPrompt = `Analyze this retelling exercise:

Original content (what the student heard):
"${originalTranscript}"

Key points that should be covered:
${keyPhrases.map((p, i) => `${i + 1}. ${p}`).join('\n')}

Student's retelling:
"${userRetelling}"

Provide:
1. A brief analysis (2-3 sentences) of the retelling structure and logical flow
2. List of key points that were missed (if any)
3. 2-3 specific suggestions for improvement

Format your response as JSON:
{
  "structureAnalysis": "brief analysis text",
  "missingPoints": ["point 1", "point 2"],
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"]
}`

  try {
    const response = await llm.generate([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ])

    // Try to parse JSON response
    try {
      const jsonMatch = response.content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        return {
          structureAnalysis: parsed.structureAnalysis || '',
          missingPoints: Array.isArray(parsed.missingPoints) ? parsed.missingPoints : [],
          suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
        }
      }
    } catch {
      // If JSON parsing fails, extract information manually
    }

    // Fallback: extract information from text response
    const lines = response.content.split('\n').filter((l) => l.trim())
    return {
      structureAnalysis: response.content.substring(0, 200),
      missingPoints: [],
      suggestions: lines.slice(0, 3),
    }
  } catch (error) {
    console.error('Error generating retelling analysis:', error)
    return {
      structureAnalysis: '',
      missingPoints: [],
      suggestions: [],
    }
  }
}

// Generate pronunciation and intonation feedback for chunks/phrases
export async function generatePronunciationFeedback(
  userPhrase: string,
  targetPhrase: string
): Promise<{
  pronunciationAnalysis: string
  intonationTips: string[]
  practiceSuggestions: string[]
}> {
  const llm = createLLMAdapter()
  if (!llm) {
    return {
      pronunciationAnalysis: '',
      intonationTips: [],
      practiceSuggestions: [],
    }
  }

  const systemPrompt = `You are an expert English pronunciation coach. Analyze pronunciation and provide specific, actionable feedback.`

  const userPrompt = `Compare these two phrases:

Target phrase (how it should sound):
"${targetPhrase}"

Student's attempt:
"${userPhrase}"

Provide:
1. Brief analysis of pronunciation accuracy (2-3 sentences)
2. 2-3 specific intonation tips
3. 2-3 practice suggestions

Format as JSON:
{
  "pronunciationAnalysis": "analysis text",
  "intonationTips": ["tip 1", "tip 2"],
  "practiceSuggestions": ["suggestion 1", "suggestion 2"]
}`

  try {
    const response = await llm.generate([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ])

    try {
      const jsonMatch = response.content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        return {
          pronunciationAnalysis: parsed.pronunciationAnalysis || '',
          intonationTips: Array.isArray(parsed.intonationTips) ? parsed.intonationTips : [],
          practiceSuggestions: Array.isArray(parsed.practiceSuggestions) ? parsed.practiceSuggestions : [],
        }
      }
    } catch {
      // Fallback to text extraction
    }

    const lines = response.content.split('\n').filter((l) => l.trim())
    return {
      pronunciationAnalysis: response.content.substring(0, 200),
      intonationTips: lines.slice(0, 2),
      practiceSuggestions: lines.slice(2, 5),
    }
  } catch (error) {
    console.error('Error generating pronunciation feedback:', error)
    return {
      pronunciationAnalysis: '',
      intonationTips: [],
      practiceSuggestions: [],
    }
  }
}

// Generate diplomatic phrasing suggestions
export async function generateDiplomaticPhrasings(
  originalText: string,
  context?: string
): Promise<string[]> {
  const llm = createLLMAdapter()
  if (!llm) {
    return []
  }

  const systemPrompt = `You are an expert in diplomatic communication for public speaking and AMA sessions.`

  const userPrompt = `The user needs to respond to this in a diplomatic, professional way:
"${originalText}"

${context ? `Context: ${context}` : ''}

Provide 3 alternative diplomatic phrasings that:
- Acknowledge the question/concern respectfully
- Maintain professionalism
- Are suitable for live AMA/Space conversations
- Sound natural and confident

Format as a simple list, one per line.`

  try {
    const response = await llm.generate([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ])

    return response.content
      .split('\n')
      .map((line) => line.replace(/^[-•*]\s*/, '').trim())
      .filter((line) => line.length > 0)
      .slice(0, 3)
  } catch (error) {
    console.error('Error generating diplomatic phrasings:', error)
    return []
  }
}

