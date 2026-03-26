import { useEffect } from 'react'
import { GameState, CategoryId, BingoCard } from '../types'
import { useLocalStorage } from './useLocalStorage'
import { generateCard } from '../lib/cardGenerator'
import { checkForBingo, countFilled } from '../lib/bingoChecker'

const STORAGE_KEY = 'meeting-bingo-state'
const VERSION_KEY = 'meeting-bingo-schema-version'
const SCHEMA_VERSION = 1

const initialState: GameState = {
  status: 'idle',
  category: null,
  card: null,
  isListening: false,
  startedAt: null,
  completedAt: null,
  winningLine: null,
  winningWord: null,
  filledCount: 0,
}

function sanitizeRehydrated(state: GameState): GameState {
  // Always reset listening state on reload
  let sanitized = { ...state, isListening: false }

  // Guard against partial/corrupted state
  if (sanitized.card === null && sanitized.status === 'playing') {
    sanitized = { ...initialState }
  }
  if (sanitized.status === 'won' && sanitized.winningLine === null) {
    sanitized = { ...initialState }
  }

  return sanitized
}

export function useGame() {
  const [game, setGameRaw] = useLocalStorage<GameState>(STORAGE_KEY, initialState)

  // Schema version guard — clears stale state on version bump
  useEffect(() => {
    const stored = localStorage.getItem(VERSION_KEY)
    if (stored !== String(SCHEMA_VERSION)) {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.setItem(VERSION_KEY, String(SCHEMA_VERSION))
      setGameRaw(initialState)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sanitize rehydrated state once on mount
  useEffect(() => {
    const sanitized = sanitizeRehydrated(game)
    if (
      sanitized.isListening !== game.isListening ||
      sanitized.status !== game.status
    ) {
      setGameRaw(sanitized)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function setGame(update: Partial<GameState>) {
    setGameRaw({ ...game, ...update })
  }

  function checkAfterFill(word: string, updatedCard: BingoCard) {
    const winningLine = checkForBingo(updatedCard)
    const filledCount = countFilled(updatedCard)
    if (winningLine) {
      setGameRaw({
        ...game,
        card: updatedCard,
        status: 'won',
        winningLine,
        winningWord: word,
        completedAt: Date.now(),
        filledCount,
      })
    } else {
      setGameRaw({ ...game, card: updatedCard, filledCount })
    }
  }

  function startNewGame() {
    setGameRaw({ ...initialState, status: 'setup' })
  }

  function selectCategory(id: CategoryId) {
    const card = generateCard(id)
    setGameRaw({
      ...initialState,
      status: 'playing',
      category: id,
      card,
      startedAt: Date.now(),
      filledCount: countFilled(card),
    })
  }

  function toggleSquare(row: number, col: number) {
    if (game.status !== 'playing' || game.card === null) return
    const square = game.card.squares[row][col]
    if (square.isFreeSpace) return

    const updatedSquares = game.card.squares.map((r, ri) =>
      r.map((sq, ci) => {
        if (ri === row && ci === col) {
          return { ...sq, isFilled: !sq.isFilled, filledAt: !sq.isFilled ? Date.now() : null }
        }
        return sq
      }),
    )
    const updatedCard: BingoCard = { ...game.card, squares: updatedSquares }
    const word = square.word
    checkAfterFill(word, updatedCard)
  }

  function autoFillWord(word: string) {
    if (game.status !== 'playing' || game.card === null) return

    let found = false
    const updatedSquares = game.card.squares.map(row =>
      row.map(sq => {
        if (!found && sq.word.toLowerCase() === word.toLowerCase() && !sq.isFilled) {
          found = true
          return { ...sq, isFilled: true, isAutoFilled: true, filledAt: Date.now() }
        }
        return sq
      }),
    )

    if (!found) return

    const updatedCard: BingoCard = { ...game.card, squares: updatedSquares }
    checkAfterFill(word, updatedCard)
  }

  function regenerateCard() {
    if (game.category === null) return
    const card = generateCard(game.category)
    setGame({
      card,
      filledCount: countFilled(card),
      winningLine: null,
      winningWord: null,
    })
  }

  function resetGame() {
    localStorage.removeItem(STORAGE_KEY)
    setGameRaw(initialState)
  }

  return {
    game,
    startNewGame,
    selectCategory,
    toggleSquare,
    autoFillWord,
    regenerateCard,
    resetGame,
  }
}
