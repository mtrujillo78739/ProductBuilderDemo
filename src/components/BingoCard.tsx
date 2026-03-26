import { BingoCard as BingoCardType, WinningLine } from '../types'
import { BingoSquare } from './BingoSquare'

interface BingoCardProps {
  card: BingoCardType
  winningLine: WinningLine | null
  onSquareClick: (row: number, col: number) => void
}

export function BingoCard({ card, winningLine, onSquareClick }: BingoCardProps) {
  const winningSquareIds = new Set(winningLine?.squares ?? [])

  return (
    <div className="w-full">
      {/* BINGO header */}
      <div className="grid grid-cols-5 mb-1">
        {['B', 'I', 'N', 'G', 'O'].map(letter => (
          <div key={letter} className="text-center font-bold text-blue-600 text-sm sm:text-base py-1">
            {letter}
          </div>
        ))}
      </div>
      {/* 5×5 grid */}
      <div className="grid grid-cols-5 gap-0.5 sm:gap-1">
        {card.squares.flat().map(square => (
          <BingoSquare
            key={square.id}
            word={square.word}
            isFilled={square.isFilled}
            isAutoFilled={square.isAutoFilled}
            isFreeSpace={square.isFreeSpace}
            isWinningSquare={winningSquareIds.has(square.id)}
            onClick={() => onSquareClick(square.row, square.col)}
          />
        ))}
      </div>
    </div>
  )
}
