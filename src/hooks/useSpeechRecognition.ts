import { useState, useEffect, useRef, useCallback } from 'react'
import { SpeechRecognitionState } from '../types'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SpeechRecognitionAPI: any =
  typeof window !== 'undefined'
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    : null

const initialState: SpeechRecognitionState = {
  isSupported: !!SpeechRecognitionAPI,
  isListening: false,
  transcript: '',
  interimTranscript: '',
  error: null,
}

export function useSpeechRecognition() {
  const [state, setState] = useState<SpeechRecognitionState>(initialState)

  // Use ref inside callbacks to avoid stale closure over React state
  const isListeningRef = useRef(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null)
  const onResultCallbackRef = useRef<((text: string) => void) | null>(null)

  useEffect(() => {
    if (!SpeechRecognitionAPI) return

    const recognition = new SpeechRecognitionAPI()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: any) => {
      let finalText = ''
      let interimText = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalText += text
        } else {
          interimText += text
        }
      }
      setState(prev => ({
        ...prev,
        transcript: prev.transcript + finalText,
        interimTranscript: interimText,
      }))
      if (finalText && onResultCallbackRef.current) {
        onResultCallbackRef.current(finalText)
      }
    }

    recognition.onerror = (event: any) => {
      const notAllowed = event.error === 'not-allowed'
      if (notAllowed) {
        isListeningRef.current = false
      }
      setState(prev => ({
        ...prev,
        error: event.error,
        isListening: notAllowed ? false : prev.isListening,
      }))
    }

    recognition.onend = () => {
      // CRITICAL: use ref here — React state is stale inside this callback
      if (isListeningRef.current) {
        try {
          recognition.start()
        } catch {
          // already starting, ignore
        }
      }
    }

    recognitionRef.current = recognition

    return () => {
      recognition.stop()
    }
  }, [])

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return
    isListeningRef.current = true
    setState(prev => ({ ...prev, isListening: true, error: null }))
    try {
      recognitionRef.current.start()
    } catch {
      // already running, ignore
    }
  }, [])

  const stopListening = useCallback(() => {
    isListeningRef.current = false
    setState(prev => ({ ...prev, isListening: false }))
    recognitionRef.current?.stop()
  }, [])

  const setOnResult = useCallback((cb: (text: string) => void) => {
    onResultCallbackRef.current = cb
  }, [])

  const clearTranscript = useCallback(() => {
    setState(prev => ({ ...prev, transcript: '', interimTranscript: '' }))
  }, [])

  return {
    ...state,
    startListening,
    stopListening,
    setOnResult,
    clearTranscript,
  }
}
