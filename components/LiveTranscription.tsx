'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { BrowserSpeechRecognition } from '@/lib/speech-recognition'

interface LiveTranscriptionProps {
  onTranscript: (transcript: string, isFinal: boolean) => void
  enabled: boolean
}

export default function LiveTranscription({
  onTranscript,
  enabled,
}: LiveTranscriptionProps) {
  const [transcript, setTranscript] = useState('')
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null)
  const stopRef = useRef<(() => void) | null>(null)
  const onTranscriptRef = useRef(onTranscript)
  
  // Keep callback ref up to date
  useEffect(() => {
    onTranscriptRef.current = onTranscript
  }, [onTranscript])

  useEffect(() => {
    const recognition = new BrowserSpeechRecognition()
    setIsSupported(recognition.isAvailable())

    if (recognition.isAvailable()) {
      recognitionRef.current = recognition
    }

    return () => {
      if (stopRef.current) {
        stopRef.current()
      }
    }
  }, [])

  useEffect(() => {
    // Stop previous transcription if running
    if (stopRef.current) {
      stopRef.current()
      stopRef.current = null
    }

    if (!enabled || !recognitionRef.current) {
      // Don't clear transcript when disabled - keep it for display
      // Only notify parent if we're actually clearing
      return
    }

    try {
      const stop = recognitionRef.current.startLiveTranscription(
        (newTranscript, isFinal) => {
          // Always update local state and notify parent
          // The transcript already contains accumulated text
          setTranscript(newTranscript)
          onTranscriptRef.current(newTranscript, isFinal)
        },
        (error) => {
          console.error('Transcription error:', error)
        }
      )

      stopRef.current = stop
    } catch (error) {
      console.error('Failed to start transcription:', error)
    }

    return () => {
      if (stopRef.current) {
        stopRef.current()
        stopRef.current = null
      }
    }
  }, [enabled]) // Removed onTranscript from dependencies to avoid re-starting

  if (!isSupported) {
    return (
      <div className="text-sm font-medium text-gray-700">
        Live transcription not supported in this browser
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="bg-gray-50 border-2 border-gray-200 p-4 rounded-lg min-h-[100px]">
        <p className="text-gray-900 whitespace-pre-wrap font-medium">
          {transcript || (enabled ? 'Listening...' : 'Click "Start Recording" to begin')}
        </p>
      </div>
      {!isSupported && (
        <div className="mt-2 text-sm font-medium text-orange-700">
          ⚠ Speech recognition not supported. Please use Chrome or Edge browser, or enter text manually.
        </div>
      )}
    </div>
  )
}

