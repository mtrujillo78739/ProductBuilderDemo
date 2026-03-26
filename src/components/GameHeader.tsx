interface GameHeaderProps {
  isListening: boolean
  filledCount: number
  categoryName: string
}

export function GameHeader({ isListening, filledCount }: GameHeaderProps) {
  return (
    <header className="flex justify-between items-center px-4 py-3 border-b border-gray-100 bg-white">
      <div>
        <span className="font-bold text-gray-900 hidden sm:block">🎯 Meeting Bingo</span>
        <span className="sm:hidden text-lg">🎯</span>
      </div>

      <div className="flex items-center gap-2">
        <span
          className={`w-2 h-2 rounded-full transition-colors ${
            isListening ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
          }`}
        />
        <span className="text-xs sm:text-sm text-gray-600">{isListening ? 'Listening...' : 'Paused'}</span>
      </div>

      <span className="text-xs sm:text-sm font-medium text-gray-700">{filledCount - 1} / 24 filled</span>
    </header>
  )
}
