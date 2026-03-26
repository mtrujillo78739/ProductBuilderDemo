import { GameState } from '../types'
import { getCategoryById } from '../data/categories'

export function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  if (minutes === 0) return `${seconds} seconds`
  if (seconds === 0) return `${minutes} minutes`
  return `${minutes}m ${seconds}s`
}

export function buildShareText(game: GameState): string {
  const categoryName = game.category
    ? getCategoryById(game.category).name
    : 'Unknown'
  const elapsed = game.startedAt && game.completedAt
    ? formatElapsed(game.completedAt - game.startedAt)
    : '?'
  const filled = Math.max(0, game.filledCount - 1) // exclude free space

  return [
    '🎯 Meeting Bingo - BINGO! 🎉',
    `Category: ${categoryName}`,
    `Time to BINGO: ${elapsed}`,
    `Squares filled: ${filled}/24`,
    `Winning word: "${game.winningWord ?? '?'}"`,
    '',
    'Play at: https://meetingbingo.vercel.app',
  ].join('\n')
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export async function shareResult(
  game: GameState,
): Promise<'native' | 'clipboard' | 'failed'> {
  const text = buildShareText(game)

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ text })
      return 'native'
    } catch {
      // User cancelled or share failed — fall through to clipboard
    }
  }

  const copied = await copyToClipboard(text)
  return copied ? 'clipboard' : 'failed'
}
