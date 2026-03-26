import { Button } from './ui'

interface GameControlsProps {
  isListening: boolean
  isSupported: boolean
  speechError: string | null
  onToggleListening: () => void
  onNewCard: () => void
}

export function GameControls({
  isListening,
  isSupported,
  speechError,
  onToggleListening,
  onNewCard,
}: GameControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {isSupported ? (
        <Button
          variant={isListening ? 'secondary' : 'primary'}
          onClick={onToggleListening}
        >
          {isListening ? '⏹ Stop Listening' : '🎤 Start Listening'}
        </Button>
      ) : (
        <p className="text-sm text-gray-500">Manual mode — tap squares to fill</p>
      )}
      {speechError === 'not-allowed' && (
        <p className="text-sm text-red-500">Microphone access denied — tap squares manually</p>
      )}
      <Button variant="secondary" onClick={onNewCard}>
        🔄 New Card
      </Button>
    </div>
  )
}
