import { useGameContext } from '../context/GameContext'
import { Button } from './ui'

export function LandingPage() {
  const { startNewGame } = useGameContext()

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center space-y-8">
        {/* Hero */}
        <div className="space-y-4">
          <div className="text-6xl">🎯</div>
          <h1 className="text-4xl font-bold text-gray-900">Meeting Bingo</h1>
          <p className="text-lg text-gray-600">
            Turn any meeting into a game.
            <br />
            Auto-detects buzzwords using speech recognition!
          </p>
        </div>

        {/* CTA */}
        <div className="space-y-3">
          <Button
            variant="primary"
            size="lg"
            onClick={startNewGame}
            className="w-full sm:w-auto"
          >
            🎮 New Game
          </Button>
          <p className="text-sm text-gray-500">🔒 Audio processed locally. Never recorded.</p>
        </div>

        {/* How it works */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-left space-y-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
            How it works
          </h2>
          {[
            ['1️⃣', 'Pick a buzzword category'],
            ['2️⃣', 'Enable microphone for auto-detection'],
            ['3️⃣', 'Join your meeting and listen'],
            ['4️⃣', 'Watch squares fill automatically!'],
          ].map(([emoji, text]) => (
            <div key={text} className="flex items-center gap-3">
              <span className="text-xl">{emoji}</span>
              <span className="text-gray-700">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
