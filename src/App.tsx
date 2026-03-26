import { GameProvider, useGameContext } from './context/GameContext'
import { LandingPage } from './components/LandingPage'
import { CategorySelect } from './components/CategorySelect'
import { GameBoard } from './components/GameBoard'
import { WinScreen } from './components/WinScreen'

function AppRouter() {
  const { game } = useGameContext()

  switch (game.status) {
    case 'idle':
      return <LandingPage />
    case 'setup':
      return <CategorySelect />
    case 'playing':
      return <GameBoard />
    case 'won':
      return <WinScreen />
    default: {
      const _exhaustive: never = game.status
      void _exhaustive
      return <LandingPage />
    }
  }
}

export default function App() {
  return (
    <GameProvider>
      <AppRouter />
    </GameProvider>
  )
}
