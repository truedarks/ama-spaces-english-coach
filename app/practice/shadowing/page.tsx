'use client'

import { useState, useEffect } from 'react'
import AudioRecorder from '@/components/AudioRecorder'
import LiveTranscription from '@/components/LiveTranscription'
import Navigation from '@/components/Navigation'
import { playAudio } from '@/lib/audio'

interface ShadowingClip {
  id: string
  title: string
  transcript: string
  audioUrl: string
  duration: number
}

export default function ShadowingPage() {
  const [clips, setClips] = useState<ShadowingClip[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [transcript, setTranscript] = useState('')
  const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [metrics, setMetrics] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/content/shadowing-clips')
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

  const handleTranscript = (newTranscript: string, isFinal: boolean) => {
    if (isFinal) {
      setTranscript(newTranscript)
    }
  }

  const handleRecordingComplete = (blob: Blob) => {
    setRecordingBlob(blob)
  }

  const calculateMetrics = () => {
    if (!transcript || !currentClip) return

    // Calculate WER (Word Error Rate) - simplified
    const nativeWords = currentClip.transcript.toLowerCase().split(/\s+/)
    const userWords = transcript.toLowerCase().split(/\s+/)
    
    let errors = 0
    const maxLen = Math.max(nativeWords.length, userWords.length)
    
    for (let i = 0; i < maxLen; i++) {
      if (nativeWords[i] !== userWords[i]) {
        errors++
      }
    }

    const wer = (errors / maxLen) * 100
    const accuracy = 100 - wer
    const droppedWords = Math.max(0, nativeWords.length - userWords.length)

    setMetrics({
      accuracy,
      wer,
      droppedWords,
      alignment: 'Good', // Simplified
    })
  }

  const handleSubmit = async () => {
    if (!recordingBlob || !transcript) return

    calculateMetrics()

    try {
      await fetch('/api/practice-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'temp-user-id',
          moduleType: 'shadowing',
          transcript,
          duration: currentClip?.duration || 30,
          contentId: currentClip?.id,
          metrics: {
            ...metrics,
            nativeTranscript: currentClip?.transcript,
          },
        }),
      })

      if (currentIndex < clips.length - 1) {
        setCurrentIndex(currentIndex + 1)
        setTranscript('')
        setRecordingBlob(null)
        setMetrics(null)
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
        <h1 className="text-3xl font-bold mb-8">Shadowing Practice</h1>

        <div className="bg-white p-6 rounded-lg shadow mb-6 border border-gray-200">
          <div className="mb-4">
            <div className="text-sm font-medium text-gray-700 mb-3">
              Clip {currentIndex + 1} of {clips.length}
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-3">{currentClip.title}</div>
            <div className="text-lg text-gray-800 mb-4 leading-relaxed">{currentClip.transcript}</div>
            <button
              onClick={handlePlay}
              disabled={isPlaying}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              {isPlaying ? 'Playing...' : '🔊 Play Native Audio'}
            </button>
          </div>

          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">
              Listen and repeat simultaneously (shadowing)
            </p>
            <LiveTranscription onTranscript={handleTranscript} enabled={true} />
          </div>

          <div className="mb-6">
            <AudioRecorder onRecordingComplete={handleRecordingComplete} />
          </div>

          {transcript && (
            <div className="mb-4">
              <button
                onClick={calculateMetrics}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 mb-4"
              >
                Calculate Metrics
              </button>
            </div>
          )}

          {metrics && (
            <div className="bg-blue-50 border border-blue-200 p-5 rounded-lg mb-4">
              <div className="text-xl font-bold text-gray-900 mb-3">Shadowing Metrics:</div>
              <div className="text-lg text-gray-800 mb-1">Accuracy: <span className="font-bold text-primary-600">{metrics.accuracy.toFixed(1)}%</span></div>
              <div className="text-lg text-gray-800 mb-1">Word Error Rate: <span className="font-bold text-orange-600">{metrics.wer.toFixed(1)}%</span></div>
              <div className="text-lg text-gray-800">Dropped Words: <span className="font-bold text-red-600">{metrics.droppedWords}</span></div>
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
                  setTranscript('')
                  setRecordingBlob(null)
                  setMetrics(null)
                }}
                className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300"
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

