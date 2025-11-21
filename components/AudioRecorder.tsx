'use client'

import { useState, useRef, useEffect } from 'react'
import { BrowserAudioRecorder } from '@/lib/audio'

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob, duration?: number) => void
  onRecordingStart?: () => void
  onRecordingStop?: () => void
  maxDuration?: number // seconds
  disabled?: boolean
}

export default function AudioRecorder({
  onRecordingComplete,
  onRecordingStart,
  onRecordingStop,
  maxDuration,
  disabled = false,
}: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [duration, setDuration] = useState(0)
  const recorderRef = useRef<BrowserAudioRecorder | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  const startRecording = async () => {
    try {
      const recorder = new BrowserAudioRecorder()
      await recorder.start()
      recorderRef.current = recorder
      setIsRecording(true)
      setDuration(0)
      
      // Notify parent that recording started
      onRecordingStart?.()

      // Start duration timer
      intervalRef.current = setInterval(() => {
        setDuration((prev) => {
          const newDuration = prev + 1
          if (maxDuration && newDuration >= maxDuration) {
            stopRecording()
            return maxDuration
          }
          return newDuration
        })
      }, 1000)
    } catch (error) {
      console.error('Failed to start recording:', error)
      alert('Failed to start recording. Please check microphone permissions.')
    }
  }

  const stopRecording = async () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    if (recorderRef.current && isRecording) {
      try {
        const blob = await recorderRef.current.stop()
        const finalDuration = duration
        setIsRecording(false)
        recorderRef.current = null
        
        // Notify parent that recording stopped
        onRecordingStop?.()
        
        onRecordingComplete(blob, finalDuration)
      } catch (error) {
        console.error('Failed to stop recording:', error)
        setIsRecording(false)
        onRecordingStop?.()
      }
    }
  }

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-2xl font-mono">{formatDuration(duration)}</div>
      {maxDuration && (
        <div className="text-sm font-medium text-gray-700">
          Max: {formatDuration(maxDuration)}
        </div>
      )}
      <div className="flex gap-4">
        {!isRecording ? (
          <button
            onClick={startRecording}
            disabled={disabled}
            className="bg-red-500 text-white px-6 py-3 rounded-full hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Start Recording
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="bg-gray-500 text-white px-6 py-3 rounded-full hover:bg-gray-600"
          >
            Stop Recording
          </button>
        )}
      </div>
      {isRecording && (
        <div className="flex items-center gap-2 text-red-500">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
          <span>Recording...</span>
        </div>
      )}
    </div>
  )
}

