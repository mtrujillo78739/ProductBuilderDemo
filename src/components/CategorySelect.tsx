import { CATEGORIES } from '../data/categories'
import { CategoryId } from '../types'
import { useGameContext } from '../context/GameContext'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

export function CategorySelect() {
  const { selectCategory, resetGame } = useGameContext()

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-3xl space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Choose Your Buzzword Pack</h2>
          <p className="text-gray-500 mt-1">Pick the category that matches your meeting vibe</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CATEGORIES.map(category => (
            <Card key={category.id} className="flex flex-col gap-3">
              <div className="text-4xl text-center">{category.icon}</div>
              <h3 className="font-bold text-center text-gray-900">{category.name}</h3>
              <p className="text-sm text-gray-500 text-center">{category.description}</p>
              <div className="text-xs text-gray-400 text-center">
                {category.words.slice(0, 4).join(', ')}...
              </div>
              <Button
                variant="primary"
                className="w-full mt-auto"
                onClick={() => selectCategory(category.id as CategoryId)}
              >
                Select
              </Button>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <button
            onClick={resetGame}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}
