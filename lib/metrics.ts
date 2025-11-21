// Deterministic metrics calculation (NO AI)

// Predefined filler words list
export const FILLER_WORDS = [
  'um', 'uh', 'er', 'ah', 'like', 'you know', 'well', 'so', 'actually',
  'basically', 'literally', 'right', 'okay', 'ok', 'hmm', 'huh'
]

// Predefined advanced collocations (for phrase complexity scoring)
export const ADVANCED_COLLOCATIONS = [
  'take into account', 'bear in mind', 'in light of', 'with regard to',
  'as a matter of fact', 'for the most part', 'by and large', 'in essence',
  'to a certain extent', 'in the long run', 'at the end of the day',
  'on the other hand', 'in other words', 'to put it simply', 'needless to say',
  'it goes without saying', 'first and foremost', 'last but not least',
  'all things considered', 'having said that', 'that being said'
]

// Diplomatic markers for AMA responses
export const DIPLOMATIC_MARKERS = [
  'i appreciate', 'thank you for', 'that\'s a great question', 'let me clarify',
  'i understand', 'i see where you\'re coming from', 'to be honest',
  'i\'d like to point out', 'it\'s worth noting', 'i should mention',
  'allow me to', 'if i may', 'i\'d be happy to', 'let me address'
]

// Structure markers for organized responses
export const STRUCTURE_MARKERS = [
  'first', 'second', 'third', 'firstly', 'secondly', 'thirdly',
  'to begin with', 'in addition', 'additionally', 'furthermore',
  'moreover', 'finally', 'in conclusion', 'to summarize', 'in summary'
]

export interface MetricsResult {
  wpm: number
  pauseDuration: number
  fillerFrequency: number
  phraseComplexity: number
  wordCount: number
  duration: number // seconds
}

export function calculateWPM(transcript: string, durationSeconds: number): number {
  if (durationSeconds === 0) return 0
  const words = transcript.trim().split(/\s+/).filter(w => w.length > 0)
  const minutes = durationSeconds / 60
  return words.length / minutes
}

export function countFillers(transcript: string): number {
  const lowerTranscript = transcript.toLowerCase()
  let count = 0
  
  for (const filler of FILLER_WORDS) {
    const regex = new RegExp(`\\b${filler.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi')
    const matches = lowerTranscript.match(regex)
    if (matches) {
      count += matches.length
    }
  }
  
  return count
}

export function calculateFillerFrequency(transcript: string, durationSeconds: number): number {
  if (durationSeconds === 0) return 0
  const fillers = countFillers(transcript)
  const minutes = durationSeconds / 60
  return fillers / minutes
}

export function calculatePhraseComplexity(transcript: string): number {
  const lowerTranscript = transcript.toLowerCase()
  let advancedCount = 0
  
  for (const collocation of ADVANCED_COLLOCATIONS) {
    if (lowerTranscript.includes(collocation.toLowerCase())) {
      advancedCount++
    }
  }
  
  const words = transcript.trim().split(/\s+/).filter(w => w.length > 0)
  if (words.length === 0) return 0
  
  // Return percentage of advanced collocations found
  // This is a simplified metric - in reality, we'd count phrase instances
  return Math.min(100, (advancedCount / Math.max(1, words.length / 10)) * 100)
}

export function calculatePauseDuration(
  timestamps: Array<{ word: string; start: number; end: number }>
): number {
  if (timestamps.length < 2) return 0
  
  let totalPause = 0
  let pauseCount = 0
  
  for (let i = 1; i < timestamps.length; i++) {
    const pause = timestamps[i].start - timestamps[i - 1].end
    if (pause > 0.3) { // Only count pauses > 300ms
      totalPause += pause
      pauseCount++
    }
  }
  
  return pauseCount > 0 ? totalPause / pauseCount : 0
}

export function calculateCoverageScore(
  userTranscript: string,
  keyPhrases: string[]
): number {
  if (keyPhrases.length === 0) return 0
  
  const lowerUser = userTranscript.toLowerCase()
  let foundCount = 0
  
  for (const phrase of keyPhrases) {
    const lowerPhrase = phrase.toLowerCase()
    // Exact match
    if (lowerUser.includes(lowerPhrase)) {
      foundCount++
    } else {
      // Fuzzy match - check if key words are present
      const words = lowerPhrase.split(/\s+/).filter(w => w.length > 2)
      const foundWords = words.filter(word => lowerUser.includes(word))
      if (foundWords.length >= words.length * 0.6) {
        foundCount += 0.5 // Partial credit
      }
    }
  }
  
  return (foundCount / keyPhrases.length) * 100
}

export function countDiplomaticMarkers(transcript: string): number {
  const lowerTranscript = transcript.toLowerCase()
  let count = 0
  
  for (const marker of DIPLOMATIC_MARKERS) {
    if (lowerTranscript.includes(marker.toLowerCase())) {
      count++
    }
  }
  
  return count
}

export function countStructureMarkers(transcript: string): number {
  const lowerTranscript = transcript.toLowerCase()
  let count = 0
  
  for (const marker of STRUCTURE_MARKERS) {
    const regex = new RegExp(`\\b${marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi')
    const matches = lowerTranscript.match(regex)
    if (matches) {
      count += matches.length
    }
  }
  
  return count
}

export function calculateAllMetrics(
  transcript: string,
  durationSeconds: number,
  timestamps?: Array<{ word: string; start: number; end: number }>
): MetricsResult {
  return {
    wpm: calculateWPM(transcript, durationSeconds),
    pauseDuration: timestamps ? calculatePauseDuration(timestamps) : 0,
    fillerFrequency: calculateFillerFrequency(transcript, durationSeconds),
    phraseComplexity: calculatePhraseComplexity(transcript),
    wordCount: transcript.trim().split(/\s+/).filter(w => w.length > 0).length,
    duration: durationSeconds,
  }
}

