import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { CATEGORIES } from '../data/categories'
import { useGameContext } from '../context/GameContext'
import { BingoCard } from './BingoCard'
import { Button } from './ui'
import { formatElapsed, shareResult } from '../lib/shareUtils'

export function WinScreen() {
  const { game, resetGame } = useGameContext()
  const [shareStatus, setShareStatus] = useState<string | null>(null)

  // Fire confetti on mount
  useEffect(() => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
    })
  }, [])

  const elapsedMs = (game.completedAt ?? 0) - (game.startedAt ?? 0)
  const categoryName = CATEGORIES.find(c => c.id === game.category)?.name ?? ''

  const handleShare = async () => {
    const result = await shareResult(game)
    if (result === 'failed') {
      setShareStatus('Could not share — try copying manually')
    } else if (result === 'native') {
      setShareStatus('Shared!')
    } else {
      setShareStatus('Copied to clipboard!')
    }
    setTimeout(() => setShareStatus(null), 3000)
  }

  if (!game.card) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex flex-col items-center justify-center px-4 py-8 gap-6">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-green-600 animate-bounce">BINGO!</h1>
        <p className="text-2xl mt-1">🎉 🎊 🎉</p>
      </div>

      {/* Frozen card — no interactions */}
      <div className="w-full max-w-sm pointer-events-none">
        <BingoCard
          card={game.card}
          winningLine={game.winningLine}
          onSquareClick={() => {}}
        />
      </div>

      {/* Stats */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 w-full max-w-sm space-y-2 text-sm">
        <p>⏱️ Time to BINGO: <strong>{formatElapsed(elapsedMs)}</strong></p>
        <p>🏆 Winning word: <strong>&ldquo;{game.winningWord}&rdquo;</strong></p>
        <p>📊 Squares filled: <strong>{game.filledCount - 1}/24</strong></p>
        <p>📦 Category: <strong>{categoryName}</strong></p>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
        <Button variant="primary" className="flex-1" onClick={handleShare}>
          📤 Share Result
        </Button>
        <Button variant="secondary" className="flex-1" onClick={resetGame}>
          🔄 Play Again
        </Button>
      </div>

      {shareStatus && (
        <p className="text-sm text-gray-500">{shareStatus}</p>
      )}
    </div>
  )
}
