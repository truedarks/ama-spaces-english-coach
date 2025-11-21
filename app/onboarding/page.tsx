'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AudioRecorder from '@/components/AudioRecorder'
import LiveTranscription from '@/components/LiveTranscription'

const BASELINE_TOPICS = [
  'Tell me about your favorite hobby and why you enjoy it.',
  'Describe a memorable trip you took recently.',
  'What are your goals for the next year?',
  'Explain what you do for work or study.',
  'Talk about a book, movie, or show you recently enjoyed.',
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [userId, setUserId] = useState<string | null>(null)
  const [transcript, setTranscript] = useState('')
  const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [isRecording, setIsRecording] = useState(false)
  const [transcriptionStatus, setTranscriptionStatus] = useState<'idle' | 'listening' | 'processing'>('idle')
  const [topic, setTopic] = useState(
    BASELINE_TOPICS[Math.floor(Math.random() * BASELINE_TOPICS.length)]
  )
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleRecordingStart = () => {
    setIsRecording(true)
    setTranscriptionStatus('listening')
    setTranscript('')
  }

  const handleRecordingStop = () => {
    setIsRecording(false)
    setTranscriptionStatus('processing')
    // Give transcription a moment to finalize
    setTimeout(() => {
      setTranscriptionStatus('idle')
    }, 1000)
  }

  const handleRecordingComplete = (blob: Blob, duration: number) => {
    setRecordingBlob(blob)
    setRecordingDuration(duration)
  }

  const handleTranscript = (newTranscript: string, isFinal: boolean) => {
    if (isFinal && newTranscript.trim()) {
      setTranscript(newTranscript)
      setTranscriptionStatus('idle')
    } else if (newTranscript.trim()) {
      // Update interim results too
      setTranscript(newTranscript)
    }
  }

  const submitAssessment = async () => {
    if (!transcript || !transcript.trim()) {
      alert('Please enter or record your response. The transcript cannot be empty.')
      return
    }

    if (!recordingBlob) {
      alert('Please record your response first.')
      return
    }

    if (recordingDuration === 0) {
      alert('Recording duration is invalid. Please try recording again.')
      return
    }

    setIsSubmitting(true)

    try {
      // Upload audio (simplified - in production, upload to S3)
      const formData = new FormData()
      formData.append('audio', recordingBlob, 'recording.webm')

      // For now, we'll use a placeholder userId
      // In production, get from auth
      const currentUserId = userId || 'temp-user-id'

      // Use actual recording duration
      const duration = recordingDuration || 60

      const response = await fetch('/api/assessments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: currentUserId,
          type: `baseline_${step === 1 ? 'monologue' : step === 2 ? 'retelling' : 'qa'}`,
          taskNumber: step,
          transcript,
          duration,
          audioUrl: '', // Will be set after upload
          metadata: {},
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || errorData.details || 'Failed to submit assessment')
      }

      // Move to next step
      if (step < 3) {
        setStep(step + 1)
        setTranscript('')
        setRecordingBlob(null)
        setIsRecording(false)
        setTranscriptionStatus('idle')
      } else {
        // All assessments complete, generate program
        router.push('/dashboard')
      }
    } catch (error: any) {
      console.error('Error submitting assessment:', error)
      const errorMessage = error?.message || 'Failed to submit assessment. Please try again.'
      alert(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Baseline Assessment</h1>
          <p className="text-gray-700 font-medium">
            Step {step} of 3: Let's assess your current speaking level
          </p>
          <div className="mt-4 flex gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 flex-1 rounded ${
                  s <= step ? 'bg-primary-600' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>

        {step === 1 && (
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Task 1: Spoken Monologue</h2>
            <p className="mb-4 text-gray-700">
              Speak for 1 minute about the following topic:
            </p>
            <div className="bg-gradient-to-r from-primary-100 to-primary-50 border-2 border-primary-400 p-6 rounded-lg mb-6 shadow-md">
              <p className="text-2xl font-bold text-gray-900 leading-relaxed">{topic}</p>
            </div>
            <LiveTranscription
              onTranscript={handleTranscript}
              enabled={isRecording}
            />
            <div className="mt-4">
              {transcriptionStatus === 'listening' && (
                <div className="text-sm text-green-600 mb-2 flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                  Listening and transcribing...
                </div>
              )}
              {transcriptionStatus === 'processing' && (
                <div className="text-sm text-blue-600 mb-2">
                  Processing transcription...
                </div>
              )}
            </div>
            <div className="mt-6">
              <AudioRecorder
                onRecordingComplete={handleRecordingComplete}
                onRecordingStart={handleRecordingStart}
                onRecordingStop={handleRecordingStop}
                maxDuration={60}
              />
            </div>
            {recordingBlob && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <div className="text-sm text-green-700 mb-2">✓ Recording saved</div>
                {!transcript && (
                  <div className="text-sm text-orange-600 mb-2">
                    ⚠ No transcription received. You can manually enter your response below.
                  </div>
                )}
              </div>
            )}
            {recordingBlob && (
              <div className="mt-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Your response (edit if needed):
                </label>
                <textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  className="w-full border-2 border-gray-300 rounded px-3 py-2 min-h-[100px] text-gray-900"
                  placeholder="Your transcribed response will appear here, or type it manually..."
                />
              </div>
            )}
            <div className="mt-6">
              <button
                onClick={submitAssessment}
                disabled={isSubmitting || !transcript || !recordingBlob}
                className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Submit & Continue'}
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Task 2: Retelling</h2>
            <p className="mb-4 text-gray-700 font-medium">
              Listen to the audio clip, then retell what you heard in your own words.
            </p>
            <p className="text-sm text-gray-700 mb-4 font-medium">
              (Audio playback component would go here - placeholder)
            </p>
            <LiveTranscription
              onTranscript={handleTranscript}
              enabled={isRecording}
            />
            <div className="mt-4">
              {transcriptionStatus === 'listening' && (
                <div className="text-sm text-green-600 mb-2 flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                  Listening and transcribing...
                </div>
              )}
              {transcriptionStatus === 'processing' && (
                <div className="text-sm text-blue-600 mb-2">
                  Processing transcription...
                </div>
              )}
            </div>
            <div className="mt-6">
              <AudioRecorder
                onRecordingComplete={handleRecordingComplete}
                onRecordingStart={handleRecordingStart}
                onRecordingStop={handleRecordingStop}
                maxDuration={120}
              />
            </div>
            {recordingBlob && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <div className="text-sm text-green-700 mb-2">✓ Recording saved</div>
                {!transcript && (
                  <div className="text-sm text-orange-600 mb-2">
                    ⚠ No transcription received. You can manually enter your response below.
                  </div>
                )}
              </div>
            )}
            {recordingBlob && (
              <div className="mt-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Your response (edit if needed):
                </label>
                <textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  className="w-full border-2 border-gray-300 rounded px-3 py-2 min-h-[100px] text-gray-900"
                  placeholder="Your transcribed response will appear here, or type it manually..."
                />
              </div>
            )}
            <div className="mt-6">
              <button
                onClick={submitAssessment}
                disabled={isSubmitting || !transcript || !recordingBlob}
                className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Submit & Continue'}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Task 3: Q&A</h2>
            <p className="mb-4 text-gray-700 font-medium">
              Answer 5 questions. Speak naturally and fully.
            </p>
            <p className="text-sm text-gray-700 mb-4 font-medium">
              (Question display component would go here - placeholder)
            </p>
            <LiveTranscription
              onTranscript={handleTranscript}
              enabled={isRecording}
            />
            <div className="mt-4">
              {transcriptionStatus === 'listening' && (
                <div className="text-sm text-green-600 mb-2 flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                  Listening and transcribing...
                </div>
              )}
              {transcriptionStatus === 'processing' && (
                <div className="text-sm text-blue-600 mb-2">
                  Processing transcription...
                </div>
              )}
            </div>
            <div className="mt-6">
              <AudioRecorder
                onRecordingComplete={handleRecordingComplete}
                onRecordingStart={handleRecordingStart}
                onRecordingStop={handleRecordingStop}
                maxDuration={300}
              />
            </div>
            {recordingBlob && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <div className="text-sm text-green-700 mb-2">✓ Recording saved</div>
                {!transcript && (
                  <div className="text-sm text-orange-600 mb-2">
                    ⚠ No transcription received. You can manually enter your response below.
                  </div>
                )}
              </div>
            )}
            {recordingBlob && (
              <div className="mt-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Your response (edit if needed):
                </label>
                <textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  className="w-full border-2 border-gray-300 rounded px-3 py-2 min-h-[100px] text-gray-900"
                  placeholder="Your transcribed response will appear here, or type it manually..."
                />
              </div>
            )}
            <div className="mt-6">
              <button
                onClick={submitAssessment}
                disabled={isSubmitting || !transcript || !recordingBlob}
                className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Complete Assessment'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

