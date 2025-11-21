'use client'

import { useState, useEffect } from 'react'
import AudioRecorder from '@/components/AudioRecorder'
import LiveTranscription from '@/components/LiveTranscription'
import Navigation from '@/components/Navigation'
import { speakText } from '@/lib/audio'
import { calculateAllMetrics } from '@/lib/metrics'

interface QuickQuestion {
  id: string
  question: string
  category: string
}

interface QuickFeedback {
  relevanceScore: number
  structureAnalysis: string
  quickTips: string[]
}

export default function ColdCallPage() {
  const [questions, setQuestions] = useState<QuickQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [transcript, setTranscript] = useState('')
  const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null)
  const [timeLeft, setTimeLeft] = useState(10)
  const [isActive, setIsActive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [quickFeedback, setQuickFeedback] = useState<QuickFeedback | null>(null)
  const [loadingFeedback, setLoadingFeedback] = useState(false)

  useEffect(() => {
    fetch('/api/content/ama-questions?difficulty=1')
      .then((res) => res.json())
      .then((data) => {
        // Shuffle and take 10 random questions
        const shuffled = data.sort(() => Math.random() - 0.5).slice(0, 10)
        setQuestions(shuffled)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((timeLeft) => timeLeft - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      setIsActive(false)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive, timeLeft])

  const currentQuestion = questions[currentIndex]

  const handleStart = () => {
    if (currentQuestion) {
      speakText(currentQuestion.question, { rate: 1.1 })
      setIsActive(true)
      setTimeLeft(10)
    }
  }

  const handleTranscript = (newTranscript: string, isFinal: boolean) => {
    if (isFinal) {
      setTranscript(newTranscript)
    }
  }

  const handleRecordingComplete = (blob: Blob) => {
    setRecordingBlob(blob)
    setIsActive(false)
  }

  const handleQuickAnalysis = async () => {
    if (!transcript || !currentQuestion) return

    setLoadingFeedback(true)
    try {
      const duration = 10 - timeLeft
      const response = await fetch('/api/feedback/enhanced', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          metrics: {
            wpm: transcript.split(' ').length / (duration || 1) * 60,
          },
          moduleType: 'cold_call',
          question: currentQuestion.question,
        }),
      })

      if (response.ok) {
        const enhancedFeedback = await response.json()
        setQuickFeedback({
          relevanceScore: enhancedFeedback.score || 0,
          structureAnalysis: enhancedFeedback.llmCommentary || '',
          quickTips: enhancedFeedback.suggestions?.slice(0, 3) || [],
        })
      } else {
        console.warn('Failed to get quick feedback')
        setQuickFeedback(null)
      }
    } catch (error) {
      console.error('Error getting quick feedback:', error)
      setQuickFeedback(null)
    } finally {
      setLoadingFeedback(false)
    }
  }

  const handleNext = async () => {
    if (recordingBlob && transcript) {
      const duration = 10 - timeLeft
      const metrics = calculateAllMetrics(transcript, duration)

      try {
        await fetch('/api/practice-sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: 'temp-user-id',
            moduleType: 'cold_call',
            transcript,
            duration,
            contentId: currentQuestion.id,
            metrics,
          }),
        })
      } catch (error) {
        console.error('Error submitting session:', error)
      }
    }

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setTranscript('')
      setRecordingBlob(null)
      setTimeLeft(10)
      setIsActive(false)
      setQuickFeedback(null)
    } else {
      alert('Great session! You completed all quick questions.')
    }
  }

  // Clear state when question changes
  useEffect(() => {
    setTranscript('')
    setRecordingBlob(null)
    setIsActive(false)
    setTimeLeft(10)
    setQuickFeedback(null)
  }, [currentIndex])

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
        <div className="min-h-screen flex items-center justify-center">No questions available</div>
      </>
    )
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen p-8">
        <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Cold Call Practice</h1>

        <div className="bg-white p-6 rounded-lg shadow mb-6 border border-gray-200">
          <div className="mb-4">
            <div className="text-sm font-medium text-gray-700 mb-3">
              Question {currentIndex + 1} of {questions.length}
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-4">{currentQuestion.question}</div>
            
            {!isActive && !recordingBlob && (
              <button
                onClick={handleStart}
                className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 font-semibold"
              >
                Start (10 seconds to answer)
              </button>
            )}

            {isActive && (
              <div className="text-center mb-4">
                <div className="text-5xl font-bold text-red-600 mb-2">{timeLeft}</div>
                <div className="text-base font-medium text-gray-700">seconds remaining</div>
              </div>
            )}
          </div>

          {isActive && (
            <>
              <div className="mb-4">
                <LiveTranscription onTranscript={handleTranscript} enabled={true} />
              </div>
              <div className="mb-6">
                <AudioRecorder
                  onRecordingComplete={handleRecordingComplete}
                  maxDuration={10}
                />
              </div>
            </>
          )}

          {recordingBlob && transcript && (
            <div className="mb-4">
              <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg mb-4">
                <div className="text-sm font-medium text-gray-700 mb-2">Your response:</div>
                <div className="text-gray-900">{transcript}</div>
              </div>
              
              <div className="flex gap-4 mb-4">
                <button
                  onClick={handleQuickAnalysis}
                  disabled={loadingFeedback}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 font-semibold"
                >
                  {loadingFeedback ? 'Analyzing...' : '🤖 Get Quick AI Feedback'}
                </button>
                <button
                  onClick={handleNext}
                  className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 font-semibold"
                >
                  Next Question
                </button>
              </div>

              {/* Quick AI Feedback */}
              {quickFeedback && (
                <div className="mb-4 bg-purple-50 border border-purple-200 p-5 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">⚡</span>
                    <div className="text-xl font-bold text-purple-700">Quick AI Feedback</div>
                  </div>
                  
                  {quickFeedback.relevanceScore > 0 && (
                    <div className="mb-3">
                      <div className="text-sm font-medium text-gray-700 mb-1">Relevance Score:</div>
                      <div className="text-2xl font-bold text-purple-600">{quickFeedback.relevanceScore}/100</div>
                    </div>
                  )}

                  {quickFeedback.structureAnalysis && (
                    <div className="mb-3">
                      <p className="text-gray-800 leading-relaxed">{quickFeedback.structureAnalysis}</p>
                    </div>
                  )}

                  {quickFeedback.quickTips && quickFeedback.quickTips.length > 0 && (
                    <div>
                      <div className="font-bold mb-2 text-green-700">Quick Tips:</div>
                      <ul className="list-disc list-inside space-y-1">
                        {quickFeedback.quickTips.map((tip, i) => (
                          <li key={i} className="text-gray-800">{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  )
}

