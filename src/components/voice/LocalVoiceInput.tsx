/**
 * LocalVoiceInput Component
 *
 * Speech-to-text using local Whisper model (works offline).
 * Uses transformers.js to run Whisper in the browser.
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { VoiceIndicator, VoiceState } from './VoiceIndicator'
import { createWhisperService, WhisperService } from '@/services/WhisperService'

export interface LocalVoiceInputProps {
  onResult: (text: string) => void
  onStateChange?: (state: VoiceState) => void
  onError?: (error: string) => void
  onStatusChange?: (status: string) => void
  size?: 'sm' | 'md' | 'lg'
  className?: string
  autoLoadModel?: boolean
}

export function LocalVoiceInput({
  onResult,
  onStateChange,
  onError,
  onStatusChange,
  size = 'md',
  className = '',
  autoLoadModel = true,
}: LocalVoiceInputProps) {
  const [state, setState] = useState<VoiceState>('idle')
  const [statusText, setStatusText] = useState('Click to speak')
  const [isModelLoaded, setIsModelLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const whisperRef = useRef<WhisperService | null>(null)
  const onResultRef = useRef(onResult)
  const onStateChangeRef = useRef(onStateChange)
  const onErrorRef = useRef(onError)
  const onStatusChangeRef = useRef(onStatusChange)

  // Update refs
  useEffect(() => {
    onResultRef.current = onResult
    onStateChangeRef.current = onStateChange
    onErrorRef.current = onError
    onStatusChangeRef.current = onStatusChange
  }, [onResult, onStateChange, onError, onStatusChange])

  // Initialize Whisper service
  useEffect(() => {
    const whisper = createWhisperService({
      model: 'Xenova/whisper-tiny.en', // Small model for faster loading
      onTranscription: (text) => {
        console.log('Got transcription:', text)
        onResultRef.current(text)
        setState('idle')
        onStateChangeRef.current?.('idle')
        setStatusText('Click to speak')
      },
      onStatus: (status) => {
        console.log('Whisper status:', status)
        setStatusText(status)
        onStatusChangeRef.current?.(status)

        if (status === 'Model loaded') {
          setIsModelLoaded(true)
          setIsLoading(false)
          setStatusText('Click to speak')
        }
      },
      onError: (error) => {
        console.error('Whisper error:', error)
        onErrorRef.current?.(error)
        setState('idle')
        onStateChangeRef.current?.('idle')
        setStatusText(error)
        setIsLoading(false)
      }
    })

    whisperRef.current = whisper

    // Auto-load model on mount
    if (autoLoadModel) {
      setIsLoading(true)
      setStatusText('Loading speech model...')
      whisper.loadModel().then((loaded) => {
        if (!loaded) {
          setStatusText('Click to load model')
        }
      })
    }

    return () => {
      whisper.dispose()
    }
  }, [autoLoadModel])

  const handleClick = useCallback(async () => {
    const whisper = whisperRef.current
    if (!whisper) return

    // If model not loaded, load it first
    if (!whisper.isReady() && !isLoading) {
      setIsLoading(true)
      setStatusText('Loading speech model...')
      const loaded = await whisper.loadModel()
      if (!loaded) {
        setIsLoading(false)
        return
      }
    }

    // If currently recording, stop
    if (whisper.isCurrentlyRecording()) {
      whisper.stopRecording()
      setState('processing')
      onStateChangeRef.current?.('processing')
      return
    }

    // Start recording
    const started = await whisper.startRecording()
    if (started) {
      setState('listening')
      onStateChangeRef.current?.('listening')
    }
  }, [isLoading])

  const getDisplayStatus = () => {
    if (isLoading && !isModelLoaded) {
      return statusText
    }
    if (state === 'listening') {
      return 'Listening... (click to stop)'
    }
    if (state === 'processing') {
      return 'Processing...'
    }
    if (!isModelLoaded && !isLoading) {
      return 'Click to load speech model'
    }
    return statusText
  }

  const isError = statusText.toLowerCase().includes('error') ||
                  statusText.toLowerCase().includes('failed') ||
                  statusText.toLowerCase().includes('denied')

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <button
        onClick={handleClick}
        disabled={state === 'processing'}
        className="focus:outline-none disabled:cursor-not-allowed relative"
        aria-label={state === 'listening' ? 'Stop listening' : 'Start voice input'}
      >
        <VoiceIndicator state={state} size={size} />
        {isLoading && !isModelLoaded && (
          <div
            className="absolute inset-0 flex items-center justify-center rounded-full"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          >
            <div
              className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: 'var(--color-accent)', borderTopColor: 'transparent' }}
            />
          </div>
        )}
      </button>

      {/* Status text */}
      <div className="h-6 flex items-center justify-center">
        <span
          className={`text-xs text-center max-w-[200px] ${isError ? 'cursor-pointer' : ''}`}
          style={{
            color: isError
              ? 'var(--color-danger)'
              : state === 'listening'
              ? 'var(--color-accent)'
              : 'var(--color-text-muted)'
          }}
          onClick={isError ? () => setStatusText('Click to speak') : undefined}
        >
          {getDisplayStatus()}
        </span>
      </div>
    </div>
  )
}

export default LocalVoiceInput
