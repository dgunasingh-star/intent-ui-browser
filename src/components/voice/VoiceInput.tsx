/**
 * VoiceInput Component
 *
 * Speech-to-text input using Web Speech API.
 * Provides real-time transcript and visual feedback.
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { VoiceIndicator, VoiceState } from './VoiceIndicator'

// TypeScript declarations for Web Speech API
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
  resultIndex: number
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
  message?: string
}

interface SpeechRecognitionResultList {
  length: number
  item(index: number): SpeechRecognitionResult
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionResult {
  length: number
  item(index: number): SpeechRecognitionAlternative
  [index: number]: SpeechRecognitionAlternative
  isFinal: boolean
}

interface SpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
  onaudiostart: (() => void) | null
  onspeechstart: (() => void) | null
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition
    webkitSpeechRecognition: new () => SpeechRecognition
  }
}

export interface VoiceInputProps {
  onResult: (text: string) => void
  onInterim?: (text: string) => void
  onStateChange?: (state: VoiceState) => void
  onError?: (error: string) => void
  language?: string
  continuous?: boolean
  showTranscript?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function VoiceInput({
  onResult,
  onInterim,
  onStateChange,
  onError,
  language = 'en-US',
  continuous = false,
  showTranscript = true,
  size = 'md',
  className = '',
}: VoiceInputProps) {
  const [state, setState] = useState<VoiceState>('idle')
  const [transcript, setTranscript] = useState('')
  const [isSupported, setIsSupported] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const isListeningRef = useRef(false)

  // Use refs for callbacks to avoid recreating recognition on every render
  const onResultRef = useRef(onResult)
  const onInterimRef = useRef(onInterim)
  const onStateChangeRef = useRef(onStateChange)
  const onErrorRef = useRef(onError)

  // Update refs when callbacks change
  useEffect(() => {
    onResultRef.current = onResult
    onInterimRef.current = onInterim
    onStateChangeRef.current = onStateChange
    onErrorRef.current = onError
  }, [onResult, onInterim, onStateChange, onError])

  // Initialize speech recognition once
  useEffect(() => {
    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognitionClass) {
      console.warn('Web Speech API not supported')
      setIsSupported(false)
      return
    }

    console.log('Initializing speech recognition...')
    const recognition = new SpeechRecognitionClass()
    recognition.continuous = continuous
    recognition.interimResults = true
    recognition.lang = language

    recognition.onaudiostart = () => {
      console.log('Audio capture started')
    }

    recognition.onspeechstart = () => {
      console.log('Speech detected')
    }

    recognition.onstart = () => {
      console.log('Recognition started')
      isListeningRef.current = true
      setErrorMsg(null)
      setState('listening')
      onStateChangeRef.current?.('listening')
    }

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = ''
      let interimTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          finalTranscript += result[0].transcript
        } else {
          interimTranscript += result[0].transcript
        }
      }

      if (interimTranscript) {
        console.log('Interim:', interimTranscript)
        setTranscript(interimTranscript)
        onInterimRef.current?.(interimTranscript)
      }

      if (finalTranscript) {
        console.log('Final:', finalTranscript)
        setTranscript(finalTranscript)
        setState('processing')
        onStateChangeRef.current?.('processing')

        // Small delay to show processing state
        setTimeout(() => {
          onResultRef.current(finalTranscript.trim())
          setTranscript('')
          setState('idle')
          onStateChangeRef.current?.('idle')
          isListeningRef.current = false
        }, 300)
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      const errorType = event.error || 'unknown'
      let errorMessage = 'Speech recognition error'

      console.error('Speech recognition error:', errorType, event)

      switch (errorType) {
        case 'not-allowed':
          errorMessage = 'Microphone access denied. Click the mic icon in the address bar to allow.'
          break
        case 'no-speech':
          errorMessage = 'No speech detected. Try speaking louder or closer to the mic.'
          break
        case 'audio-capture':
          errorMessage = 'No microphone found. Please connect a microphone.'
          break
        case 'network':
          errorMessage = 'Network error. Speech recognition requires internet.'
          break
        case 'aborted':
          // Don't show error for intentional abort
          errorMessage = ''
          break
        case 'service-not-allowed':
          errorMessage = 'Speech service not available. Try restarting the app.'
          break
        default:
          errorMessage = `Speech error: ${errorType}`
      }

      if (errorMessage) {
        setErrorMsg(errorMessage)
        onErrorRef.current?.(errorMessage)
      }

      setState('idle')
      onStateChangeRef.current?.('idle')
      setTranscript('')
      isListeningRef.current = false
    }

    recognition.onend = () => {
      console.log('Recognition ended, was listening:', isListeningRef.current)
      // Only reset if we were actively listening (not a natural end after result)
      if (isListeningRef.current && !continuous) {
        setState('idle')
        onStateChangeRef.current?.('idle')
        isListeningRef.current = false
      }
    }

    recognitionRef.current = recognition
    console.log('Speech recognition initialized successfully')

    return () => {
      console.log('Cleaning up speech recognition')
      recognition.abort()
    }
  }, [language, continuous])

  // Request microphone permission explicitly
  const requestMicPermission = useCallback(async (): Promise<boolean> => {
    try {
      console.log('Requesting microphone permission...')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      // Stop the stream immediately - we just needed to get permission
      stream.getTracks().forEach(track => track.stop())
      console.log('Microphone permission granted')
      return true
    } catch (err) {
      console.error('Microphone permission denied:', err)
      setErrorMsg('Microphone access denied. Please allow microphone in your browser settings.')
      onErrorRef.current?.('Microphone access denied')
      return false
    }
  }, [])

  const toggleListening = useCallback(async () => {
    if (!recognitionRef.current) {
      console.error('Recognition not initialized')
      setErrorMsg('Speech recognition not available')
      return
    }

    if (state === 'listening') {
      console.log('Stopping recognition...')
      recognitionRef.current.stop()
      setState('idle')
      onStateChangeRef.current?.('idle')
      setTranscript('')
      isListeningRef.current = false
    } else if (state === 'idle') {
      console.log('Starting recognition...')
      setErrorMsg(null)

      // First, ensure we have microphone permission
      const hasPermission = await requestMicPermission()
      if (!hasPermission) {
        return
      }

      try {
        recognitionRef.current.start()
      } catch (e) {
        console.error('Failed to start recognition:', e)
        // If already running, stop and restart
        if ((e as Error).message?.includes('already started')) {
          recognitionRef.current.stop()
          setTimeout(() => {
            try {
              recognitionRef.current?.start()
            } catch (e2) {
              console.error('Retry failed:', e2)
              setErrorMsg('Could not start microphone. Please try again.')
            }
          }, 100)
        } else {
          setErrorMsg('Could not start microphone. Please try again.')
        }
      }
    }
  }, [state, requestMicPermission])

  if (!isSupported) {
    return (
      <div className={`text-center ${className}`}>
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-2"
          style={{ backgroundColor: 'var(--color-surface-glass)' }}
        >
          <svg
            className="w-6 h-6"
            style={{ color: 'var(--color-text-muted)' }}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
          </svg>
        </div>
        <p
          className="text-sm"
          style={{ color: 'var(--color-text-muted)' }}
        >
          Voice input not supported in this browser
        </p>
      </div>
    )
  }

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <button
        onClick={toggleListening}
        disabled={state === 'processing'}
        className="focus:outline-none disabled:cursor-not-allowed"
        aria-label={state === 'listening' ? 'Stop listening' : 'Start voice input'}
      >
        <VoiceIndicator state={state} size={size} />
      </button>

      {/* Status text */}
      <div className="h-6 flex items-center justify-center">
        {errorMsg && state === 'idle' && (
          <span
            className="text-xs cursor-pointer max-w-[200px] text-center"
            style={{ color: 'var(--color-danger)' }}
            onClick={() => setErrorMsg(null)}
            title="Click to dismiss"
          >
            {errorMsg}
          </span>
        )}
        {!errorMsg && state === 'idle' && (
          <span
            className="text-sm"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Click to speak
          </span>
        )}
        {state === 'listening' && (
          <span
            className="text-sm font-medium"
            style={{ color: 'var(--color-accent)' }}
          >
            Listening...
          </span>
        )}
        {state === 'processing' && (
          <span
            className="text-sm"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Processing...
          </span>
        )}
      </div>

      {/* Transcript display */}
      {showTranscript && transcript && state === 'listening' && (
        <div
          className="max-w-md px-4 py-2 rounded-lg"
          style={{
            backgroundColor: 'var(--color-surface-glass)',
            border: '1px solid var(--color-surface-border)',
          }}
        >
          <p
            className="text-sm italic"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            "{transcript}"
          </p>
        </div>
      )}
    </div>
  )
}

export default VoiceInput
