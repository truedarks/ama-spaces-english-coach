// Audio recording utilities using Web Audio API and MediaRecorder

export interface AudioRecorder {
  start: () => Promise<void>
  stop: () => Promise<Blob>
  pause: () => void
  resume: () => void
  isRecording: () => boolean
}

export class BrowserAudioRecorder implements AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null
  private audioChunks: Blob[] = []
  private stream: MediaStream | null = null
  private recording = false

  async start(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType: 'audio/webm;codecs=opus',
      })

      this.audioChunks = []
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data)
        }
      }

      this.mediaRecorder.start()
      this.recording = true
    } catch (error) {
      console.error('Error starting audio recording:', error)
      throw new Error('Failed to start audio recording')
    }
  }

  stop(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder || !this.recording) {
        reject(new Error('Recording not started'))
        return
      }

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' })
        this.cleanup()
        resolve(audioBlob)
      }

      this.mediaRecorder.stop()
      this.recording = false
    })
  }

  pause(): void {
    if (this.mediaRecorder && this.recording) {
      this.mediaRecorder.pause()
    }
  }

  resume(): void {
    if (this.mediaRecorder && this.recording) {
      this.mediaRecorder.resume()
    }
  }

  isRecording(): boolean {
    return this.recording
  }

  private cleanup(): void {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop())
      this.stream = null
    }
    this.mediaRecorder = null
    this.audioChunks = []
  }
}

// Text-to-Speech using browser SpeechSynthesis API
export function speakText(text: string, options?: { rate?: number; pitch?: number; volume?: number }): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    console.warn('Speech synthesis not available')
    return
  }

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.rate = options?.rate ?? 1.0
  utterance.pitch = options?.pitch ?? 1.0
  utterance.volume = options?.volume ?? 1.0
  utterance.lang = 'en-US'

  window.speechSynthesis.speak(utterance)
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel()
  }
}

// Play audio from URL
export function playAudio(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio(url)
    audio.onended = () => resolve()
    audio.onerror = () => reject(new Error('Failed to play audio'))
    audio.play()
  })
}

