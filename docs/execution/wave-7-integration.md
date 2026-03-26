# Wave 7 — Integration

**Parallel** — both agents run simultaneously after Wave 6 completes
**Blocks**: Wave 8 (polish requires a working integrated app)

---

## Agent 7A — App Router

**Issue**: O21-29
**Est. tokens**: ~30k
**Reads first**:
```
src/types/index.ts
src/context/GameContext.tsx
src/components/LandingPage.tsx
src/components/CategorySelect.tsx
src/components/GameBoard.tsx
src/components/WinScreen.tsx
src/main.tsx
```

### File: `src/App.tsx`

```tsx
import { GameProvider, useGameContext } from './context/GameContext'
import LandingPage from './components/LandingPage'
import CategorySelect from './components/CategorySelect'
import GameBoard from './components/GameBoard'
import WinScreen from './components/WinScreen'

function AppRouter() {
  const { game } = useGameContext()

  switch (game.status) {
    case 'idle':    return <LandingPage />
    case 'setup':   return <CategorySelect />
    case 'playing': return <GameBoard />
    case 'won':     return <WinScreen />
    default:
      // TypeScript exhaustive check
      const _: never = game.status
      return <LandingPage />
  }
}

export default function App() {
  return (
    <GameProvider>
      <AppRouter />
    </GameProvider>
  )
}
```

Also update `src/main.tsx` to ensure it renders `<App />` with `<React.StrictMode>`.

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read 7 context files | 18k |
| Write App.tsx (~30 lines) | 5k |
| Verify imports + exhaustive switch | 7k |
| **Total** | **30k** |

### Output files
- `src/App.tsx`
- `src/main.tsx` (minor update if needed)

### Done when
- [ ] All 4 screens render for their respective `GameStatus`
- [ ] `GameProvider` wraps `AppRouter`
- [ ] TypeScript exhaustive check on `game.status` — no unhandled cases
- [ ] `npm run dev` — full game flow works end-to-end
- [ ] TypeScript compiles cleanly

---

## Agent 7B — localStorage Schema Versioning

**Issue**: O21-28
**Est. tokens**: ~25k
**Reads first**:
```
src/hooks/useGame.ts
src/hooks/useLocalStorage.ts
src/types/index.ts
```

### Scope
Modify `useGame.ts` to add schema guard and rehydration safety checks.

### Changes to `src/hooks/useGame.ts`

```ts
// Add at top of useGame hook, before useLocalStorage call:
const SCHEMA_VERSION = '1'
const VERSION_KEY = 'meeting-bingo-schema-v'

useEffect(() => {
  if (localStorage.getItem(VERSION_KEY) !== SCHEMA_VERSION) {
    localStorage.removeItem('meeting-bingo-state')
    localStorage.setItem(VERSION_KEY, SCHEMA_VERSION)
  }
}, [])

// Modify initial state factory passed to useLocalStorage:
// After reading from storage, validate and sanitize:
const sanitize = (state: GameState): GameState => ({
  ...state,
  isListening: false,   // never restore listening state
  status:
    (state.status === 'playing' && !state.card) ? 'idle' :
    (state.status === 'won' && !state.winningLine) ? 'idle' :
    state.status,
})
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read 3 context files | 8k |
| Modify useGame.ts (add ~20 lines) | 8k |
| Verify schema guard + sanitize | 9k |
| **Total** | **25k** |

### Output files
- `src/hooks/useGame.ts` (modified)

### Done when
- [ ] Stale localStorage cleared when schema version bumped
- [ ] `isListening` always `false` on page load
- [ ] `status: 'playing'` with null card resets to `'idle'`
- [ ] Normal state (valid card + status) survives refresh unchanged
- [ ] TypeScript compiles cleanly
