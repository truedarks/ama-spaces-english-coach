'use client'

import { useState, useEffect } from 'react'
import AudioRecorder from '@/components/AudioRecorder'
import LiveTranscription from '@/components/LiveTranscription'
import Navigation from '@/components/Navigation'
import { speakText } from '@/lib/audio'
import { generateFeedback } from '@/lib/feedback'
import { EnhancedFeedbackResult } from '@/lib/llm-feedback'
import { countDiplomaticMarkers, countStructureMarkers, calculateAllMetrics } from '@/lib/metrics'

interface AmaQuestion {
  id: string
  question: string
  category: string
  difficulty: number
  suggestedMarkers?: string[]
}

export default function AmaSimulationPage() {
  const [questions, setQuestions] = useState<AmaQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [transcript, setTranscript] = useState('')
  const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null)
  const [feedback, setFeedback] = useState<EnhancedFeedbackResult | null>(null)
  const [loadingFeedback, setLoadingFeedback] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [loading, setLoading] = useState(true)
  const [llmStatus, setLlmStatus] = useState<'checking' | 'available' | 'unavailable' | null>(null)
  const [llmError, setLlmError] = useState<string | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingDuration, setRecordingDuration] = useState(0)

  useEffect(() => {
    // Fetch all questions (no difficulty filter to show all available)
    fetch('/api/content/ama-questions')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch questions: ${res.status}`)
        }
        return res.json()
      })
      .then((data) => {
        console.log('Fetched questions:', data.length)
        if (Array.isArray(data) && data.length > 0) {
          // Shuffle and take 5 random questions
          const shuffled = data.sort(() => Math.random() - 0.5).slice(0, 5)
          setQuestions(shuffled)
        } else {
          console.warn('No questions found in database. Run: npm run db:seed')
        }
        setLoading(false)
      })
      .catch((error) => {
        console.error('Error fetching questions:', error)
        setLoading(false)
      })
    
    // Check LLM availability
    checkLLMStatus()
  }, [])

  const checkLLMStatus = async () => {
    setLlmStatus('checking')
    try {
      const response = await fetch('/api/llm/status')
      if (response.ok) {
        const data = await response.json()
        setLlmStatus(data.available ? 'available' : 'unavailable')
        if (!data.available) {
          setLlmError(data.error || 'LLM not configured')
        }
      } else {
        setLlmStatus('unavailable')
        setLlmError('Failed to check LLM status')
      }
    } catch (error) {
      setLlmStatus('unavailable')
      setLlmError('LLM service not available')
    }
  }

  const currentQuestion = questions[currentIndex]

  const handlePlayQuestion = () => {
    if (currentQuestion) {
      setIsPlaying(true)
      speakText(currentQuestion.question, { rate: 0.9 })
      setTimeout(() => setIsPlaying(false), 3000)
    }
  }

  const handleTranscript = (newTranscript: string, isFinal: boolean) => {
    // Always update transcript - it already contains accumulated text from speech-recognition
    // The speech-recognition library accumulates final results and adds interim results
    if (isRecording || isFinal) {
      setTranscript(newTranscript)
    }
  }

  const handleRecordingStart = () => {
    setIsRecording(true)
    setTranscript('') // Clear previous transcript when starting new recording
    setRecordingBlob(null)
    setFeedback(null) // Clear previous feedback
  }

  const handleRecordingStop = () => {
    setIsRecording(false)
    // Give transcription a moment to finalize last results
    // The transcript will be updated with final results automatically
    setTimeout(() => {
      // Ensure we have the final transcript
      // The speech recognition will send final results automatically
    }, 1000)
  }

  const handleRecordingComplete = (blob: Blob, duration?: number) => {
    setRecordingBlob(blob)
    if (duration) {
      setRecordingDuration(duration)
    }
  }

  // Clear state when question changes
  useEffect(() => {
    setTranscript('')
    setRecordingBlob(null)
    setFeedback(null)
    setIsRecording(false)
    setRecordingDuration(0)
  }, [currentIndex])

  const handleAnalyze = async () => {
    if (!transcript || !transcript.trim()) return

    setLoadingFeedback(true)
    const duration = recordingDuration || 30 // Use actual recording duration
    const metrics = calculateAllMetrics(transcript, duration)
    const diplomaticCount = countDiplomaticMarkers(transcript)
    const structureCount = countStructureMarkers(transcript)

    try {
      // Try to get enhanced LLM feedback
      const response = await fetch('/api/feedback/enhanced', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          metrics: {
            ...metrics,
            diplomaticMarkers: diplomaticCount,
            structureMarkers: structureCount,
          },
          moduleType: 'ama_simulation',
          question: currentQuestion.question,
        }),
      })

      if (response.ok) {
        const enhancedFeedback = await response.json()
        setFeedback(enhancedFeedback)
        setLlmError(null)
        
        // Check if LLM was actually used
        if (enhancedFeedback.llmCommentary || enhancedFeedback.alternativePhrasings || enhancedFeedback.improvementScript) {
          setLlmStatus('available')
        } else {
          setLlmStatus('unavailable')
          setLlmError('LLM feedback not generated (using rule-based only)')
        }
      } else {
        const errorData = await response.json().catch(() => ({}))
        setLlmStatus('unavailable')
        setLlmError(errorData.error || 'Failed to get LLM feedback')
        
        // Fallback to rule-based feedback
        const feedbackResult = generateFeedback({
          ...metrics,
          diplomaticMarkers: diplomaticCount,
          structureMarkers: structureCount,
        })
        setFeedback(feedbackResult)
      }
    } catch (error: any) {
      console.error('Error getting enhanced feedback:', error)
      setLlmStatus('unavailable')
      setLlmError(error?.message || 'LLM service error')
      
      // Fallback to rule-based feedback
      const feedbackResult = generateFeedback({
        ...metrics,
        diplomaticMarkers: diplomaticCount,
        structureMarkers: structureCount,
      })
      setFeedback(feedbackResult)
    } finally {
      setLoadingFeedback(false)
    }
  }

  const handleSubmit = async () => {
    if (!recordingBlob || !transcript || !transcript.trim()) return

    const duration = recordingDuration || 30 // Use actual recording duration
    const metrics = calculateAllMetrics(transcript, duration)

    try {
      await fetch('/api/practice-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'temp-user-id',
          moduleType: 'ama_simulation',
          transcript,
          duration,
          contentId: currentQuestion.id,
          metrics: {
            ...metrics,
            diplomaticMarkers: countDiplomaticMarkers(transcript),
            structureMarkers: countStructureMarkers(transcript),
          },
        }),
      })

      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1)
        // State will be cleared by useEffect when currentIndex changes
      } else {
        alert('Great session! You completed all questions.')
      }
    } catch (error) {
      console.error('Error submitting session:', error)
    }
  }

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen flex items-center justify-center">Loading...</div>
      </>
    )
  }

  if (!currentQuestion) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen flex items-center justify-center p-8">
          <div className="text-center max-w-md">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No questions available</h2>
            <p className="text-gray-700 mb-4">
              The database doesn't have any AMA questions yet.
            </p>
            <div className="space-y-2 bg-gray-50 p-4 rounded-lg border border-gray-200">
              <p className="text-sm font-medium text-gray-700">
                To add questions, run:
              </p>
              <code className="block bg-white p-2 rounded text-sm border border-gray-300 font-mono">
                npm run db:seed
              </code>
              <p className="text-base font-medium text-gray-800 mt-4">
                Or add questions manually through the{' '}
                <a href="/admin" className="text-primary-600 hover:underline font-semibold">Admin Panel</a>
              </p>
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">AMA Simulation</h1>

        {/* LLM Status Indicator */}
        <div className="mb-4 p-3 rounded-lg border-2">
          {llmStatus === 'checking' && (
            <div className="flex items-center gap-2 text-blue-600 bg-blue-50 border-blue-200">
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
              <span className="font-medium">Checking LLM status...</span>
            </div>
          )}
          {llmStatus === 'available' && (
            <div className="flex items-center gap-2 text-green-700 bg-green-50 border-green-200">
              <span className="text-lg">✓</span>
              <span className="font-bold">LLM (Ollama) is active and ready!</span>
            </div>
          )}
          {llmStatus === 'unavailable' && (
            <div className="flex items-center gap-2 text-orange-700 bg-orange-50 border-orange-200">
              <span className="text-lg">⚠</span>
              <div>
                <span className="font-bold">LLM not available</span>
                {llmError && <div className="text-sm mt-1">{llmError}</div>}
                <div className="text-sm mt-1">
                  Check: Ollama running? Model downloaded? .env configured?
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow mb-6 border border-gray-200">
          <div className="mb-4">
            <div className="text-sm font-medium text-gray-700 mb-3">
              Question {currentIndex + 1} of {questions.length}
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-4">{currentQuestion.question}</div>
            <button
              onClick={handlePlayQuestion}
              disabled={isPlaying}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              {isPlaying ? 'Playing...' : '🔊 Play Question'}
            </button>
          </div>

          <div className="mb-6">
            <LiveTranscription 
              onTranscript={handleTranscript} 
              enabled={isRecording} 
            />
            {isRecording && (
              <div className="mt-2 flex items-center gap-2 text-green-600">
                <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Listening and transcribing...</span>
              </div>
            )}
            {!isRecording && recordingBlob && transcript && (
              <div className="mt-2 text-base font-medium text-gray-800">
                Transcription complete. You can edit it above.
              </div>
            )}
          </div>

          <div className="mb-6">
            <AudioRecorder 
              onRecordingComplete={handleRecordingComplete}
              onRecordingStart={handleRecordingStart}
              onRecordingStop={handleRecordingStop}
              maxDuration={120} 
            />
          </div>

          {recordingBlob && !isRecording && (
            <div className="mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="text-sm text-green-700 mb-2">✓ Recording saved</div>
              {!transcript && (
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
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                className="w-full border-2 border-gray-300 rounded px-3 py-2 min-h-[100px] text-gray-900"
                placeholder="Your transcribed response will appear here, or type it manually..."
              />
            </div>
          )}

          {transcript && (
            <div className="mb-4">
              <button
                onClick={handleAnalyze}
                disabled={loadingFeedback}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 mb-4"
              >
                {loadingFeedback ? 'Analyzing...' : 'Analyze Response'}
              </button>
            </div>
          )}

          {feedback && (
            <div className="bg-blue-50 border border-blue-200 p-5 rounded-lg mb-4">
              <div className="text-3xl font-bold text-gray-900 mb-3">Score: <span className="text-primary-600">{feedback.score}/100</span></div>
              
              {/* LLM Commentary */}
              {feedback.llmCommentary && (
                <div className="mt-4 p-4 bg-white rounded-lg border-l-4 border-blue-500 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl">🤖</span>
                    <div className="font-bold text-blue-700 text-lg">AI Feedback (from Llama):</div>
                  </div>
                  <p className="text-gray-800 leading-relaxed">{feedback.llmCommentary}</p>
                </div>
              )}

              {/* Standard Messages */}
              {feedback.messages.map((msg: string, i: number) => (
                <div key={i} className="mb-2">{msg}</div>
              ))}
              
              {/* Suggestions */}
              {feedback.suggestions.length > 0 && (
                <div className="mt-4">
                  <div className="font-bold mb-2 text-gray-900">Suggestions:</div>
                  <ul className="list-disc list-inside space-y-1">
                    {feedback.suggestions.map((sug: string, i: number) => (
                      <li key={i} className="text-gray-800">{sug}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {/* Alternative Phrasings from LLM */}
              {feedback.alternativePhrasings && feedback.alternativePhrasings.length > 0 && (
                <div className="mt-4">
                  <div className="font-bold mb-2 text-green-700">Alternative Phrasings:</div>
                  {feedback.alternativePhrasings.map((phrasing: string, i: number) => (
                    <div key={i} className="bg-white p-3 rounded-lg mt-2 border-l-4 border-green-400 text-gray-800">
                      {phrasing}
                    </div>
                  ))}
                </div>
              )}
              
              {/* Examples */}
              {feedback.examples && feedback.examples.length > 0 && (
                <div className="mt-4">
                  <div className="font-bold mb-2 text-gray-900">Examples:</div>
                  {feedback.examples.map((ex: string, i: number) => (
                    <div key={i} className="bg-white p-3 rounded-lg mt-2 italic text-gray-800">{ex}</div>
                  ))}
                </div>
              )}
              
              {/* Improvement Script from LLM */}
              {feedback.improvementScript && (
                <div className="mt-4 p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-500 shadow-sm">
                  <div className="font-bold mb-2 text-yellow-700">Improvement Guide:</div>
                  <p className="text-gray-800 whitespace-pre-line leading-relaxed">{feedback.improvementScript}</p>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-4">
            <button
              onClick={handleSubmit}
              disabled={!recordingBlob || !transcript}
              className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              Submit & Continue
            </button>
            {currentIndex < questions.length - 1 && (
              <button
                onClick={() => {
                  setCurrentIndex(currentIndex + 1)
                  // State will be cleared by useEffect when currentIndex changes
                }}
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

