import { useEffect, useState } from 'react'

interface BingoSquareProps {
  word: string
  isFilled: boolean
  isAutoFilled: boolean
  isFreeSpace: boolean
  isWinningSquare: boolean
  onClick: () => void
}

function getStateClasses(props: BingoSquareProps): string {
  if (props.isWinningSquare) return 'bg-green-400 text-white ring-2 ring-green-600'
  if (props.isFreeSpace) return 'bg-yellow-100 text-yellow-800 cursor-default'
  if (props.isFilled && props.isAutoFilled) return 'bg-blue-600 text-white'
  if (props.isFilled) return 'bg-blue-500 text-white'
  return 'bg-white text-gray-800 hover:bg-blue-50 cursor-pointer'
}

export function BingoSquare(props: BingoSquareProps) {
  const { word, isFilled, isAutoFilled, isFreeSpace, onClick } = props
  const [animating, setAnimating] = useState(false)

  // Brief scale pop when a square gets filled
  useEffect(() => {
    if (isFilled) {
      setAnimating(true)
      const t = setTimeout(() => setAnimating(false), 200)
      return () => clearTimeout(t)
    }
  }, [isFilled])

  return (
    <button
      onClick={isFreeSpace ? undefined : onClick}
      disabled={isFreeSpace}
      aria-label={isFreeSpace ? 'Free space' : word}
      className={[
        'aspect-square flex flex-col items-center justify-center relative',
        'rounded border border-gray-200 p-1 transition-all duration-200',
        'text-center select-none w-full',
        animating ? 'scale-110' : 'scale-100',
        getStateClasses(props),
      ].join(' ')}
    >
      {isFreeSpace ? (
        <span className="text-xl sm:text-2xl">⭐</span>
      ) : (
        <>
          {isAutoFilled && (
            <span className="absolute top-0.5 right-0.5 text-[10px] leading-none">✨</span>
          )}
          <span className="text-[10px] sm:text-xs font-medium leading-tight line-clamp-3 break-words max-w-full">
            {word}
          </span>
        </>
      )}
    </button>
  )
}
