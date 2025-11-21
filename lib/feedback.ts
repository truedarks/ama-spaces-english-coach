// Rule-based feedback system (NO AI - all static templates)

export interface FeedbackResult {
  score: number // 0-100
  messages: string[]
  suggestions: string[]
  examples?: string[]
}

// Predefined feedback templates
const FEEDBACK_TEMPLATES = {
  wpm_low: {
    message: 'Your speaking rate is below the target of 80-120 words per minute.',
    suggestion: 'Practice shadowing exercises to improve your fluency and pace.',
    example: 'Try to speak at a steady, natural pace without rushing.',
  },
  wpm_high: {
    message: 'Your speaking rate is very fast. Consider slowing down slightly for clarity.',
    suggestion: 'Focus on clarity over speed. Practice pausing between ideas.',
    example: 'Add brief pauses after key points to improve comprehension.',
  },
  filler_high: {
    message: 'You\'re using too many filler words (um, uh, like).',
    suggestion: 'Practice the "Filler Reduction" module. Pause instead of using fillers.',
    example: 'Instead of "um...", try a brief pause to gather your thoughts.',
  },
  filler_good: {
    message: 'Great job keeping filler words to a minimum!',
    suggestion: 'Continue this practice in all your speaking exercises.',
  },
  complexity_low: {
    message: 'Try using more advanced phrases and collocations.',
    suggestion: 'Review the phrase bank and practice incorporating advanced expressions.',
    example: 'Instead of "I think", try "I believe" or "In my view".',
  },
  coverage_low: {
    message: 'Your retelling missed several key points from the original.',
    suggestion: 'Focus on capturing the main ideas before adding details.',
    example: 'Try to identify 3-5 key points before you start retelling.',
  },
  diplomatic_missing: {
    message: 'Consider using more diplomatic language in your responses.',
    suggestion: 'Review diplomatic markers like "I appreciate the question" or "Let me clarify".',
    example: 'Start with: "That\'s a great question. Let me address that..."',
  },
  structure_missing: {
    message: 'Your response could benefit from clearer structure.',
    suggestion: 'Use structure markers like "First", "Additionally", "Finally".',
    example: 'Try: "First, I\'d like to address X. Additionally, Y is important. Finally, Z."',
  },
}

export function generateFeedback(metrics: {
  wpm?: number
  fillerFrequency?: number
  phraseComplexity?: number
  coverageScore?: number
  diplomaticMarkers?: number
  structureMarkers?: number
  duration?: number
}): FeedbackResult {
  const messages: string[] = []
  const suggestions: string[] = []
  const examples: string[] = []
  let score = 100

  // WPM feedback
  if (metrics.wpm !== undefined) {
    if (metrics.wpm < 80) {
      messages.push(FEEDBACK_TEMPLATES.wpm_low.message)
      suggestions.push(FEEDBACK_TEMPLATES.wpm_low.suggestion)
      examples.push(FEEDBACK_TEMPLATES.wpm_low.example)
      score -= 15
    } else if (metrics.wpm > 150) {
      messages.push(FEEDBACK_TEMPLATES.wpm_high.message)
      suggestions.push(FEEDBACK_TEMPLATES.wpm_high.suggestion)
      examples.push(FEEDBACK_TEMPLATES.wpm_high.example)
      score -= 10
    }
  }

  // Filler feedback
  if (metrics.fillerFrequency !== undefined) {
    if (metrics.fillerFrequency > 2.0) {
      messages.push(FEEDBACK_TEMPLATES.filler_high.message)
      suggestions.push(FEEDBACK_TEMPLATES.filler_high.suggestion)
      examples.push(FEEDBACK_TEMPLATES.filler_high.example)
      score -= 20
    } else {
      messages.push(FEEDBACK_TEMPLATES.filler_good.message)
      suggestions.push(FEEDBACK_TEMPLATES.filler_good.suggestion)
    }
  }

  // Complexity feedback
  if (metrics.phraseComplexity !== undefined && metrics.phraseComplexity < 30) {
    messages.push(FEEDBACK_TEMPLATES.complexity_low.message)
    suggestions.push(FEEDBACK_TEMPLATES.complexity_low.suggestion)
    examples.push(FEEDBACK_TEMPLATES.complexity_low.example)
    score -= 15
  }

  // Coverage feedback (for retelling)
  if (metrics.coverageScore !== undefined && metrics.coverageScore < 40) {
    messages.push(FEEDBACK_TEMPLATES.coverage_low.message)
    suggestions.push(FEEDBACK_TEMPLATES.coverage_low.suggestion)
    examples.push(FEEDBACK_TEMPLATES.coverage_low.example)
    score -= 25
  }

  // Diplomatic markers feedback (for AMA)
  if (metrics.diplomaticMarkers !== undefined && metrics.diplomaticMarkers === 0) {
    messages.push(FEEDBACK_TEMPLATES.diplomatic_missing.message)
    suggestions.push(FEEDBACK_TEMPLATES.diplomatic_missing.suggestion)
    examples.push(FEEDBACK_TEMPLATES.diplomatic_missing.example)
    score -= 10
  }

  // Structure markers feedback
  if (metrics.structureMarkers !== undefined && metrics.structureMarkers < 2) {
    messages.push(FEEDBACK_TEMPLATES.structure_missing.message)
    suggestions.push(FEEDBACK_TEMPLATES.structure_missing.suggestion)
    examples.push(FEEDBACK_TEMPLATES.structure_missing.example)
    score -= 10
  }

  score = Math.max(0, score)

  return {
    score,
    messages,
    suggestions,
    examples: examples.length > 0 ? examples : undefined,
  }
}

export function getPhraseSuggestion(category: string): string {
  // Return a random phrase from predefined list (deterministic based on category)
  const phrases: Record<string, string[]> = {
    greeting: [
      'Welcome, everyone! Thanks for joining today.',
      'Hello and thank you for being here.',
      'I\'m excited to have this conversation with you all.',
    ],
    transition: [
      'Moving on to the next point...',
      'Let me shift gears for a moment...',
      'That brings us to...',
    ],
    compliment: [
      'That\'s a really insightful question.',
      'I appreciate you bringing that up.',
      'You\'ve raised an excellent point.',
    ],
    hostile_handling: [
      'I understand your concern. Let me address that directly.',
      'I appreciate the question, even if we may disagree.',
      'That\'s a challenging point. Here\'s my perspective...',
    ],
    closing: [
      'Thank you all for your thoughtful questions today.',
      'I really enjoyed our conversation. Stay in touch!',
      'That\'s all the time we have. Thanks for joining!',
    ],
  }

  const categoryPhrases = phrases[category] || phrases.greeting
  // Deterministic selection based on category hash
  const index = category.length % categoryPhrases.length
  return categoryPhrases[index]
}

