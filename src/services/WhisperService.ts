/**
 * WhisperService - Local Speech Recognition
 *
 * Uses OpenAI's Whisper model via transformers.js
 * Runs entirely in the browser using WebGPU/WASM - no server needed.
 */

import { pipeline, Pipeline } from '@xenova/transformers'

type TranscriptionCallback = (text: string) => void
type StatusCallback = (status: string) => void
type ErrorCallback = (error: string) => void

interface WhisperServiceOptions {
  model?: string
  language?: string
  onTranscription?: TranscriptionCallback
  onStatus?: StatusCallback
  onError?: ErrorCallback
}

class WhisperService {
  private transcriber: Pipeline | null = null
  private mediaRecorder: MediaRecorder | null = null
  private audioChunks: Blob[] = []
  private isRecording = false
  private isModelLoading = false
  private isModelLoaded = false

  private model: string
  private language: string
  private onTranscription?: TranscriptionCallback
  private onStatus?: StatusCallback
  private onError?: ErrorCallback

  constructor(options: WhisperServiceOptions = {}) {
    this.model = options.model || 'Xenova/whisper-tiny.en'
    this.language = options.language || 'english'
    this.onTranscription = options.onTranscription
    this.onStatus = options.onStatus
    this.onError = options.onError
  }

  /**
   * Load the Whisper model (call once at startup or lazily)
   */
  async loadModel(): Promise<boolean> {
    if (this.isModelLoaded) return true
    if (this.isModelLoading) return false

    this.isModelLoading = true
    this.onStatus?.('Loading speech model...')

    try {
      console.log(`Loading Whisper model: ${this.model}`)

      this.transcriber = await pipeline(
        'automatic-speech-recognition',
        this.model,
        {
          progress_callback: (progress: { status: string; progress?: number }) => {
            if (progress.progress) {
              this.onStatus?.(`Loading model: ${Math.round(progress.progress)}%`)
            }
          }
        }
      )

      this.isModelLoaded = true
      this.isModelLoading = false
      this.onStatus?.('Model loaded')
      console.log('Whisper model loaded successfully')
      return true
    } catch (error) {
      this.isModelLoading = false
      const errorMsg = error instanceof Error ? error.message : 'Failed to load model'
      console.error('Failed to load Whisper model:', error)
      this.onError?.(errorMsg)
      return false
    }
  }

  /**
   * Check if the model is ready
   */
  isReady(): boolean {
    return this.isModelLoaded && this.transcriber !== null
  }

  /**
   * Check if currently recording
   */
  isCurrentlyRecording(): boolean {
    return this.isRecording
  }

  /**
   * Start recording audio
   */
  async startRecording(): Promise<boolean> {
    if (this.isRecording) {
      console.warn('Already recording')
      return false
    }

    // Ensure model is loaded
    if (!this.isReady()) {
      const loaded = await this.loadModel()
      if (!loaded) {
        this.onError?.('Model not ready')
        return false
      }
    }

    try {
      this.onStatus?.('Requesting microphone...')

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
        }
      })

      this.audioChunks = []

      // Use webm for better compatibility
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4'

      this.mediaRecorder = new MediaRecorder(stream, { mimeType })

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data)
        }
      }

      this.mediaRecorder.onstop = async () => {
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())

        // Process the recorded audio
        await this.processAudio()
      }

      this.mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error:', event)
        this.onError?.('Recording error')
        this.isRecording = false
      }

      this.mediaRecorder.start(100) // Collect data every 100ms
      this.isRecording = true
      this.onStatus?.('Listening...')
      console.log('Recording started')
      return true
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Microphone access failed'
      console.error('Failed to start recording:', error)
      this.onError?.(errorMsg)
      return false
    }
  }

  /**
   * Stop recording and transcribe
   */
  stopRecording(): void {
    if (!this.isRecording || !this.mediaRecorder) {
      console.warn('Not recording')
      return
    }

    console.log('Stopping recording...')
    this.onStatus?.('Processing...')
    this.isRecording = false
    this.mediaRecorder.stop()
  }

  /**
   * Process recorded audio with Whisper
   */
  private async processAudio(): Promise<void> {
    if (this.audioChunks.length === 0) {
      this.onError?.('No audio recorded')
      return
    }

    if (!this.transcriber) {
      this.onError?.('Transcriber not initialized')
      return
    }

    try {
      this.onStatus?.('Transcribing...')

      // Combine audio chunks into a single blob
      const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' })

      // Convert blob to array buffer
      const arrayBuffer = await audioBlob.arrayBuffer()

      // Decode audio using Web Audio API
      const audioContext = new AudioContext({ sampleRate: 16000 })
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)

      // Get audio data as Float32Array
      const audioData = audioBuffer.getChannelData(0)

      await audioContext.close()

      console.log('Transcribing audio...', audioData.length, 'samples')

      // Run transcription
      const result = await this.transcriber(audioData, {
        language: this.language,
        task: 'transcribe',
      })

      const text = (result as { text: string }).text?.trim()

      if (text) {
        console.log('Transcription:', text)
        this.onTranscription?.(text)
        this.onStatus?.('Done')
      } else {
        console.log('No speech detected')
        this.onStatus?.('No speech detected')
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Transcription failed'
      console.error('Transcription error:', error)
      this.onError?.(errorMsg)
    }
  }

  /**
   * Cleanup resources
   */
  dispose(): void {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop()
    }
    this.mediaRecorder = null
    this.transcriber = null
    this.isModelLoaded = false
  }
}

// Singleton instance
let whisperInstance: WhisperService | null = null

export function getWhisperService(options?: WhisperServiceOptions): WhisperService {
  if (!whisperInstance) {
    whisperInstance = new WhisperService(options)
  }
  return whisperInstance
}

export function createWhisperService(options?: WhisperServiceOptions): WhisperService {
  return new WhisperService(options)
}

export { WhisperService }
export default WhisperService
