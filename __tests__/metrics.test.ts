// Example test file - demonstrates testing approach for deterministic metrics

import {
  calculateWPM,
  countFillers,
  calculateFillerFrequency,
  calculatePhraseComplexity,
  calculateCoverageScore,
} from '../lib/metrics'

describe('Metrics Calculation', () => {
  describe('calculateWPM', () => {
    it('should calculate words per minute correctly', () => {
      const transcript = 'This is a test sentence with ten words total here'
      const duration = 10 // 10 seconds
      const wpm = calculateWPM(transcript, duration)
      expect(wpm).toBeCloseTo(60, 1) // 10 words in 10 seconds = 60 WPM
    })

    it('should return 0 for zero duration', () => {
      const wpm = calculateWPM('test', 0)
      expect(wpm).toBe(0)
    })
  })

  describe('countFillers', () => {
    it('should count filler words correctly', () => {
      const transcript = 'Um, well, you know, I think, um, that is good'
      const count = countFillers(transcript)
      expect(count).toBeGreaterThan(0)
    })

    it('should return 0 for no fillers', () => {
      const transcript = 'This is a clean sentence without any fillers'
      const count = countFillers(transcript)
      expect(count).toBe(0)
    })
  })

  describe('calculateFillerFrequency', () => {
    it('should calculate fillers per minute', () => {
      const transcript = 'Um well um you know'
      const duration = 10 // 10 seconds
      const frequency = calculateFillerFrequency(transcript, duration)
      expect(frequency).toBeGreaterThan(0)
    })
  })

  describe('calculatePhraseComplexity', () => {
    it('should detect advanced collocations', () => {
      const transcript = 'I would like to take into account all things considered'
      const complexity = calculatePhraseComplexity(transcript)
      expect(complexity).toBeGreaterThan(0)
    })
  })

  describe('calculateCoverageScore', () => {
    it('should calculate coverage percentage', () => {
      const userTranscript = 'The main points are climate change and global warming'
      const keyPhrases = ['climate change', 'global warming', 'carbon emissions']
      const coverage = calculateCoverageScore(userTranscript, keyPhrases)
      expect(coverage).toBeGreaterThan(0)
      expect(coverage).toBeLessThanOrEqual(100)
    })

    it('should return 0 for no matches', () => {
      const userTranscript = 'This is completely unrelated content'
      const keyPhrases = ['climate change', 'global warming']
      const coverage = calculateCoverageScore(userTranscript, keyPhrases)
      expect(coverage).toBe(0)
    })
  })
})

