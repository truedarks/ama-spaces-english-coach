'use client'

import { useState, useEffect } from 'react'
import AudioRecorder from '@/components/AudioRecorder'
import LiveTranscription from '@/components/LiveTranscription'
import Navigation from '@/components/Navigation'
import { playAudio, speakText, stopSpeaking } from '@/lib/audio'
import { calculateCoverageScore } from '@/lib/metrics'

interface RetellingClip {
  id: string
  title: string
  transcript: string
  audioUrl: string
  keyPhrases: string[]
  duration: number
}

interface RetellingAnalysis {
  structureAnalysis: string
  missingPoints: string[]
  suggestions: string[]
}

export default function RetellingPage() {
  const [clips, setClips] = useState<RetellingClip[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [transcript, setTranscript] = useState('')
  const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [coverage, setCoverage] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [llmAnalysis, setLlmAnalysis] = useState<RetellingAnalysis | null>(null)
  const [loadingAnalysis, setLoadingAnalysis] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [showTranscript, setShowTranscript] = useState(true)

  useEffect(() => {
    fetch('/api/content/retelling-clips')
      .then((res) => res.json())
      .then((data) => {
        setClips(data)
        setLoading(false)
      })
  }, [])

  const currentClip = clips[currentIndex]

  const handlePlay = async () => {
    if (currentClip?.audioUrl) {
      setIsPlaying(true)
      try {
        await playAudio(currentClip.audioUrl)
      } catch (error) {
        console.error('Error playing audio:', error)
      } finally {
        setIsPlaying(false)
      }
    }
  }

  const handleGenerateAudio = () => {
    if (!currentClip?.transcript) return
    
    setIsSpeaking(true)
    stopSpeaking() // Stop any previous speech
    
    speakText(currentClip.transcript, {
      rate: 0.9, // Slightly slower for better comprehension
      pitch: 1.0,
      volume: 1.0,
    })

    // Estimate duration (rough calculation: ~150 words per minute)
    const wordCount = currentClip.transcript.split(/\s+/).length
    const estimatedDuration = (wordCount / 150) * 60 * 1000 // milliseconds
    
    setTimeout(() => {
      setIsSpeaking(false)
    }, estimatedDuration)
  }

  const handleStopAudio = () => {
    stopSpeaking()
    setIsSpeaking(false)
  }

  const handleTranscript = (newTranscript: string, isFinal: boolean) => {
    if (isRecording || isFinal) {
      setTranscript(newTranscript)
    }
  }

  const handleRecordingStart = () => {
    setIsRecording(true)
    setTranscript('')
    setRecordingBlob(null)
    setCoverage(null)
    setLlmAnalysis(null)
  }

  const handleRecordingStop = () => {
    setIsRecording(false)
  }

  const handleRecordingComplete = (blob: Blob, duration?: number) => {
    setRecordingBlob(blob)
    if (duration) {
      setRecordingDuration(duration)
    }
  }

  // Clear state when clip changes
  useEffect(() => {
    setTranscript('')
    setRecordingBlob(null)
    setCoverage(null)
    setLlmAnalysis(null)
    setIsRecording(false)
    setRecordingDuration(0)
    setIsSpeaking(false)
    stopSpeaking() // Stop any playing audio
    setShowTranscript(true) // Show transcript by default for new clip
  }, [currentIndex])

  const calculateCoverage = async () => {
    if (!transcript || !currentClip) return

    const coverageScore = calculateCoverageScore(transcript, currentClip.keyPhrases)
    setCoverage(coverageScore)

    // Get LLM analysis
    setLoadingAnalysis(true)
    try {
      const response = await fetch('/api/llm/retelling-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userRetelling: transcript,
          originalTranscript: currentClip.transcript,
          keyPhrases: currentClip.keyPhrases,
        }),
      })

      if (response.ok) {
        const analysis = await response.json()
        setLlmAnalysis(analysis)
      } else {
        console.warn('Failed to get LLM analysis, using rule-based only')
        setLlmAnalysis(null)
      }
    } catch (error) {
      console.error('Error getting LLM analysis:', error)
      setLlmAnalysis(null)
    } finally {
      setLoadingAnalysis(false)
    }
  }

  const handleSubmit = async () => {
    if (!recordingBlob || !transcript) return

    calculateCoverage()

    try {
      await fetch('/api/practice-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'temp-user-id',
          moduleType: 'retelling',
          transcript,
          duration: currentClip?.duration || 60,
          contentId: currentClip?.id,
          metrics: {
            coverageScore: coverage,
          },
        }),
      })

      if (currentIndex < clips.length - 1) {
        setCurrentIndex(currentIndex + 1)
        // State will be cleared by useEffect
      } else {
        alert('Great session! You completed all clips.')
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

  if (!currentClip) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen flex items-center justify-center">No clips available</div>
      </>
    )
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Retelling Practice</h1>

        <div className="bg-white p-6 rounded-lg shadow mb-6 border border-gray-200">
          <div className="mb-4">
            <div className="text-sm font-medium text-gray-700 mb-3">
              Clip {currentIndex + 1} of {clips.length}
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-4">{currentClip.title}</div>
            
            {/* Transcript Display */}
            <div className="mb-4 p-4 bg-gray-50 border-2 border-gray-200 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-bold text-gray-900">Read the text below:</h3>
                <button
                  onClick={() => setShowTranscript(!showTranscript)}
                  className="text-sm text-primary-600 hover:text-primary-700 font-semibold"
                >
                  {showTranscript ? 'Hide' : 'Show'} Text
                </button>
              </div>
              {showTranscript && (
                <div className="mt-3">
                  <p className="text-base leading-relaxed text-gray-900 whitespace-pre-wrap">
                    {currentClip.transcript}
                  </p>
                  {currentClip.keyPhrases && currentClip.keyPhrases.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-300">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Key points to cover:</p>
                      <ul className="list-disc list-inside space-y-1">
                        {currentClip.keyPhrases.map((phrase: string, i: number) => (
                          <li key={i} className="text-sm text-gray-800">{phrase}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Audio Controls */}
            <div className="flex gap-2 mb-3">
              {currentClip.audioUrl ? (
                <button
                  onClick={handlePlay}
                  disabled={isPlaying}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 font-semibold"
                >
                  {isPlaying ? 'Playing...' : '🔊 Play Original Audio'}
                </button>
              ) : null}
              <button
                onClick={isSpeaking ? handleStopAudio : handleGenerateAudio}
                className={`px-4 py-2 rounded-lg font-semibold ${
                  isSpeaking
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
              >
                {isSpeaking ? '⏹ Stop Audio' : '🎤 Generate Audio from Text'}
              </button>
            </div>
            
            <p className="text-base font-medium text-gray-800 mt-3">
              Read the text above, then retell what you read in your own words.
            </p>
          </div>

          <div className="mb-4">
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
                Your retelling (edit if needed):
              </label>
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                className="w-full border-2 border-gray-300 rounded px-3 py-2 min-h-[100px] text-gray-900"
                placeholder="Your transcribed retelling will appear here, or type it manually..."
              />
            </div>
          )}

          {transcript && recordingBlob && (
            <div className="mb-4">
              <button
                onClick={calculateCoverage}
                disabled={loadingAnalysis}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 mb-4 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                {loadingAnalysis ? 'Analyzing...' : 'Analyze Retelling'}
              </button>
            </div>
          )}

          {coverage !== null && (
            <div className="bg-blue-50 border border-blue-200 p-5 rounded-lg mb-4">
              <div className="text-xl font-bold text-gray-900 mb-2">Coverage Score:</div>
              <div className="text-3xl font-bold text-primary-600 mb-3">{coverage.toFixed(1)}%</div>
              {coverage >= 70 && (
                <div className="text-green-700 font-medium mt-2">✓ Excellent! You captured most key points.</div>
              )}
              {coverage >= 40 && coverage < 70 && (
                <div className="text-orange-700 font-medium mt-2">Good effort! Try to include more key points.</div>
              )}
              {coverage < 40 && (
                <div className="text-red-700 font-medium mt-2">Keep practicing! Focus on the main ideas.</div>
              )}
            </div>
          )}

          {/* LLM Analysis */}
          {llmAnalysis && (
            <div className="bg-purple-50 border border-purple-200 p-5 rounded-lg mb-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xl">🤖</span>
                <div className="text-xl font-bold text-purple-700">AI Structure Analysis</div>
              </div>
              
              {llmAnalysis.structureAnalysis && (
                <div className="mb-4">
                  <p className="text-gray-800 leading-relaxed">{llmAnalysis.structureAnalysis}</p>
                </div>
              )}

              {llmAnalysis.missingPoints && llmAnalysis.missingPoints.length > 0 && (
                <div className="mb-4">
                  <div className="font-bold mb-2 text-orange-700">Missing Key Points:</div>
                  <ul className="list-disc list-inside space-y-1">
                    {llmAnalysis.missingPoints.map((point, i) => (
                      <li key={i} className="text-gray-800">{point}</li>
                    ))}
                  </ul>
                </div>
              )}

              {llmAnalysis.suggestions && llmAnalysis.suggestions.length > 0 && (
                <div>
                  <div className="font-bold mb-2 text-green-700">Improvement Suggestions:</div>
                  <ul className="list-disc list-inside space-y-1">
                    {llmAnalysis.suggestions.map((suggestion, i) => (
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
              disabled={!recordingBlob || !transcript}
              className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              Submit & Continue
            </button>
            {currentIndex < clips.length - 1 && (
              <button
                onClick={() => {
                  setCurrentIndex(currentIndex + 1)
                  // State will be cleared by useEffect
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

