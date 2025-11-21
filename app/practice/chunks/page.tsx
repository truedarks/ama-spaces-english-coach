'use client'

import { useState, useEffect } from 'react'
import AudioRecorder from '@/components/AudioRecorder'
import LiveTranscription from '@/components/LiveTranscription'
import Navigation from '@/components/Navigation'
import { calculateSimilarity } from '@/lib/levenshtein'
import { speakText } from '@/lib/audio'

interface Phrase {
  id: string
  phrase: string
  translation: string
  audioUrl?: string
}

export default function ChunksPage() {
  const [phrases, setPhrases] = useState<Phrase[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [userTranscript, setUserTranscript] = useState('')
  const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null)
  const [score, setScore] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [pronunciationFeedback, setPronunciationFeedback] = useState<{
    pronunciationAnalysis: string
    intonationTips: string[]
    practiceSuggestions: string[]
  } | null>(null)
  const [loadingPronunciation, setLoadingPronunciation] = useState(false)

  useEffect(() => {
    fetch('/api/content/phrases')
      .then((res) => res.json())
      .then((data) => {
        // Shuffle and take 10 random phrases
        const shuffled = data.sort(() => Math.random() - 0.5).slice(0, 10)
        setPhrases(shuffled)
        setLoading(false)
      })
  }, [])

  const currentPhrase = phrases[currentIndex]

  const handleRecordingStart = () => {
    setIsRecording(true)
    setUserTranscript('')
    setScore(null)
  }

  const handleRecordingStop = () => {
    setIsRecording(false)
  }

  const handleRecordingComplete = (blob: Blob, duration?: number) => {
    setRecordingBlob(blob)
    if (duration) {
      setRecordingDuration(duration)
    }
    // Similarity will be calculated when transcript is available
  }

  const handleTranscript = (newTranscript: string, isFinal: boolean) => {
    setUserTranscript(newTranscript)
    // Calculate similarity when we have both transcript and phrase
    if (isFinal && currentPhrase && newTranscript.trim()) {
      const similarity = calculateSimilarity(newTranscript.trim(), currentPhrase.phrase)
      setScore(similarity)
    }
  }

  const handleCalculateSimilarity = async () => {
    if (currentPhrase && userTranscript.trim()) {
      const similarity = calculateSimilarity(userTranscript.trim(), currentPhrase.phrase)
      setScore(similarity)

      // Get LLM pronunciation feedback
      setLoadingPronunciation(true)
      try {
        const response = await fetch('/api/llm/pronunciation-feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userPhrase: userTranscript.trim(),
            targetPhrase: currentPhrase.phrase,
          }),
        })

        if (response.ok) {
          const feedback = await response.json()
          setPronunciationFeedback(feedback)
        } else {
          console.warn('Failed to get pronunciation feedback, using similarity score only')
          setPronunciationFeedback(null)
        }
      } catch (error) {
        console.error('Error getting pronunciation feedback:', error)
        setPronunciationFeedback(null)
      } finally {
        setLoadingPronunciation(false)
      }
    }
  }

  const handlePlayNative = () => {
    if (currentPhrase?.audioUrl) {
      // Play audio file
    } else {
      // Use TTS as fallback
      speakText(currentPhrase.phrase)
    }
  }

  const handleNext = () => {
    if (currentIndex < phrases.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setUserTranscript('')
      setRecordingBlob(null)
      setScore(null)
      setIsRecording(false)
      setRecordingDuration(0)
      setPronunciationFeedback(null)
    }
  }

  // Clear state when phrase changes
  useEffect(() => {
    setUserTranscript('')
    setRecordingBlob(null)
    setScore(null)
    setIsRecording(false)
    setRecordingDuration(0)
    setPronunciationFeedback(null)
  }, [currentIndex])

  const handleSubmit = async () => {
    if (!recordingBlob || !userTranscript) return

    try {
      await fetch('/api/practice-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'temp-user-id',
          moduleType: 'chunks',
          transcript: userTranscript,
          duration: recordingDuration || 10,
          contentId: currentPhrase.id,
          metrics: {
            similarity: score,
          },
        }),
      })

      if (currentIndex < phrases.length - 1) {
        handleNext()
      } else {
        alert('Congratulations! You completed all phrases.')
      }
    } catch (error) {
      console.error('Error submitting session:', error)
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (!currentPhrase) {
    return <div className="min-h-screen flex items-center justify-center">No phrases available</div>
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen p-8">
        <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Chunks & Phrases Practice</h1>

        <div className="bg-white p-6 rounded-lg shadow mb-6 border border-gray-200">
          <div className="mb-4">
            <div className="text-sm font-medium text-gray-700 mb-3">
              Phrase {currentIndex + 1} of {phrases.length}
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-3">{currentPhrase.phrase}</div>
            <div className="text-lg text-gray-700">{currentPhrase.translation}</div>
          </div>

          <div className="flex gap-4 mb-6">
            <button
              onClick={handlePlayNative}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
            >
              🔊 Play Native Audio
            </button>
          </div>

          <div className="mb-6">
            <LiveTranscription
              onTranscript={handleTranscript}
              enabled={isRecording}
            />
          </div>

          <div className="mb-6">
            <AudioRecorder
              onRecordingComplete={handleRecordingComplete}
              onRecordingStart={handleRecordingStart}
              onRecordingStop={handleRecordingStop}
            />
          </div>

          {recordingBlob && (
            <div className="mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="text-sm text-green-700 mb-2">✓ Recording saved</div>
              {!userTranscript && (
                <div className="text-sm text-orange-600 mb-2">
                  ⚠ No transcription received. You can manually enter your response below.
                </div>
              )}
            </div>
          )}

          {recordingBlob && (
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Your transcription (edit if needed):
              </label>
              <textarea
                value={userTranscript}
                onChange={(e) => setUserTranscript(e.target.value)}
                className="w-full border-2 border-gray-300 rounded px-3 py-2 min-h-[100px] text-gray-900 mb-2"
                placeholder="Your transcribed response will appear here, or type it manually..."
              />
              {userTranscript.trim() && (
                <button
                  onClick={handleCalculateSimilarity}
                  disabled={loadingPronunciation}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                >
                  {loadingPronunciation ? 'Analyzing...' : 'Calculate Similarity & Get Feedback'}
                </button>
              )}
            </div>
          )}

          {score !== null && (
            <div className="mb-4 bg-blue-50 border border-blue-200 p-5 rounded-lg">
              <div className="text-sm font-medium text-gray-700 mb-2">Similarity Score:</div>
              <div className="text-3xl font-bold text-primary-600 mb-2">{score.toFixed(1)}%</div>
              {score >= 80 && (
                <div className="text-green-700 font-medium">✓ Great job! Phrase mastered.</div>
              )}
              {score >= 60 && score < 80 && (
                <div className="text-orange-700 font-medium">Good! Keep practicing to improve.</div>
              )}
              {score < 60 && (
                <div className="text-red-700 font-medium">Keep practicing! Try to match the phrase more closely.</div>
              )}
            </div>
          )}

          {/* LLM Pronunciation Feedback */}
          {pronunciationFeedback && (
            <div className="mb-4 bg-purple-50 border border-purple-200 p-5 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xl">🎤</span>
                <div className="text-xl font-bold text-purple-700">AI Pronunciation Analysis</div>
              </div>
              
              {pronunciationFeedback.pronunciationAnalysis && (
                <div className="mb-4">
                  <p className="text-gray-800 leading-relaxed">{pronunciationFeedback.pronunciationAnalysis}</p>
                </div>
              )}

              {pronunciationFeedback.intonationTips && pronunciationFeedback.intonationTips.length > 0 && (
                <div className="mb-4">
                  <div className="font-bold mb-2 text-blue-700">Intonation Tips:</div>
                  <ul className="list-disc list-inside space-y-1">
                    {pronunciationFeedback.intonationTips.map((tip, i) => (
                      <li key={i} className="text-gray-800">{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {pronunciationFeedback.practiceSuggestions && pronunciationFeedback.practiceSuggestions.length > 0 && (
                <div>
                  <div className="font-bold mb-2 text-green-700">Practice Suggestions:</div>
                  <ul className="list-disc list-inside space-y-1">
                    {pronunciationFeedback.practiceSuggestions.map((suggestion, i) => (
                      <li key={i} className="text-gray-800">{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-4">
            <button
              onClick={handleSubmit}
              disabled={!recordingBlob || !userTranscript.trim()}
              className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              Submit & Continue
            </button>
            {currentIndex < phrases.length - 1 && (
              <button
                onClick={handleNext}
                className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 font-semibold"
              >
                Skip
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

