import { useState, useEffect, useRef, useCallback } from 'react'
import { BingoCard } from '../types'
import { useSpeechRecognition } from './useSpeechRecognition'
import { detectWordsWithAliases } from '../lib/wordDetector'

export function useBingoDetection(
  card: BingoCard | null,
  onWordDetected: (word: string) => void,
) {
  const [detectedWords, setDetectedWords] = useState<string[]>([])
  const alreadyFilledRef = useRef<Set<string>>(new Set())

  const {
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    setOnResult,
  } = useSpeechRecognition()

  // Reset alreadyFilled tracking when a new card is generated
  useEffect(() => {
    alreadyFilledRef.current = new Set()
    setDetectedWords([])
  }, [card])

  // Wire up the speech-to-detection callback
  const onWordDetectedRef = useRef(onWordDetected)
  useEffect(() => {
    onWordDetectedRef.current = onWordDetected
  })

  useEffect(() => {
    setOnResult((chunk: string) => {
      if (!card) return
      const newWords = detectWordsWithAliases(chunk, card.words, alreadyFilledRef.current)
      for (const word of newWords) {
        alreadyFilledRef.current.add(word.toLowerCase())
        onWordDetectedRef.current(word)
        setDetectedWords(prev => [...prev, word])
      }
    })
  }, [card, setOnResult])

  const reset = useCallback(() => {
    alreadyFilledRef.current = new Set()
    setDetectedWords([])
  }, [])

  return {
    detectedWords,
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    reset,
  }
}
