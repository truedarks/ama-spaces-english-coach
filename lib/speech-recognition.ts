// Speech-to-Text using browser SpeechRecognition API (deterministic STT only)

export interface SpeechRecognitionResult {
  transcript: string
  confidence: number
}

export class BrowserSpeechRecognition {
  private recognition: any = null
  private isSupported: boolean = false

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition()
        this.isSupported = true
        this.setupRecognition()
      }
    }
  }

  private setupRecognition(): void {
    if (!this.recognition) return

    this.recognition.continuous = true
    this.recognition.interimResults = true // Enable interim results to see real-time transcription
    this.recognition.lang = 'en-US'
  }

  isAvailable(): boolean {
    return this.isSupported
  }

  async transcribe(audioBlob: Blob): Promise<string> {
    // Note: Browser SpeechRecognition API works in real-time, not with audio files
    // For file transcription, you would need a deterministic STT service
    // This is a placeholder - in production, use a deterministic STT API
    
    throw new Error(
      'File transcription requires a deterministic STT service. ' +
      'Browser SpeechRecognition only works with live audio streams.'
    )
  }

  startLiveTranscription(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError?: (error: Error) => void
  ): () => void {
    if (!this.recognition) {
      throw new Error('Speech recognition not supported')
    }

    // Track which final results we've already processed
    let lastFinalIndex = -1
    let accumulatedFinalTranscript = ''
    
    this.recognition.onresult = (event: any) => {
      let interimTranscript = ''
      let hasNewFinalResult = false
      
      // Process all results in the event
      // event.results contains ALL results from the start of the session
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i]
        const transcript = result[0].transcript
        
        if (result.isFinal) {
          // Only add final results we haven't processed yet
          if (i > lastFinalIndex) {
            accumulatedFinalTranscript += transcript + ' '
            lastFinalIndex = i
            hasNewFinalResult = true
          }
        } else {
          // Collect interim (non-final) results - these are the current speaking
          interimTranscript += transcript
        }
      }
      
      // Combine accumulated final results with current interim results
      const fullTranscript = (accumulatedFinalTranscript + interimTranscript).trim()
      onResult(fullTranscript, hasNewFinalResult)
    }
    
    // Reset when starting new session
    this.recognition.onstart = () => {
      lastFinalIndex = -1
      accumulatedFinalTranscript = ''
    }

    this.recognition.onerror = (event: any) => {
      if (onError) {
        onError(new Error(`Speech recognition error: ${event.error}`))
      }
    }

    this.recognition.start()

    // Return stop function
    return () => {
      if (this.recognition) {
        this.recognition.stop()
      }
    }
  }

  stop(): void {
    if (this.recognition) {
      this.recognition.stop()
    }
  }
}

// For production, you would integrate with a deterministic STT service
// Example placeholder for file-based transcription
export async function transcribeAudioFile(audioBlob: Blob): Promise<string> {
  // This should call a deterministic STT API (not AI-generated)
  // For now, return empty string - implement with actual STT service
  console.warn('File transcription not implemented. Use live transcription or integrate STT service.')
  return ''
}

