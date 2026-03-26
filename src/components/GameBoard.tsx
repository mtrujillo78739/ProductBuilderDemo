import { useState, useCallback } from 'react'
import { CATEGORIES } from '../data/categories'
import { Toast as ToastType } from '../types'
import { useGameContext } from '../context/GameContext'
import { useBingoDetection } from '../hooks/useBingoDetection'
import { BingoCard } from './BingoCard'
import { TranscriptPanel } from './TranscriptPanel'
import { GameControls } from './GameControls'
import { GameHeader } from './GameHeader'
import { Toast } from './ui'

export function GameBoard() {
  const { game, toggleSquare, autoFillWord, regenerateCard } = useGameContext()
  const [isListening, setIsListening] = useState(false)
  const [toasts, setToasts] = useState<ToastType[]>([])

  const handleWordDetected = useCallback(
    (word: string) => {
      autoFillWord(word)
      const id = crypto.randomUUID()
      setToasts(prev => [
        ...prev,
        { id, message: `✨ Detected: ${word}`, type: 'success', duration: 2000 },
      ])
    },
    [autoFillWord],
  )

  const { detectedWords, transcript, interimTranscript, isSupported, error, startListening, stopListening } =
    useBingoDetection(game.card, handleWordDetected)

  const handleToggleListening = () => {
    if (isListening) {
      stopListening()
      setIsListening(false)
    } else {
      startListening()
      setIsListening(true)
    }
  }

  const dismissToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id))

  const categoryName = CATEGORIES.find(c => c.id === game.category)?.name ?? ''

  if (!game.card) return null

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <GameHeader
        isListening={isListening}
        filledCount={game.filledCount}
        categoryName={categoryName}
      />

      <main className="flex-1 flex flex-col items-center px-4 py-4 gap-4 max-w-lg mx-auto w-full">
        <BingoCard
          card={game.card}
          winningLine={game.winningLine}
          onSquareClick={(row, col) => toggleSquare(row, col)}
        />
        <TranscriptPanel
          transcript={transcript}
          interimTranscript={interimTranscript}
          detectedWords={detectedWords}
          isListening={isListening}
          isSupported={isSupported}
        />
        <GameControls
          isListening={isListening}
          isSupported={isSupported}
          speechError={error}
          onToggleListening={handleToggleListening}
          onNewCard={regenerateCard}
        />
      </main>

      <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-50">
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            duration={toast.duration}
            onDismiss={() => dismissToast(toast.id)}
          />
        ))}
      </div>
    </div>
  )
}
