# Wave 3 — State Wiring

**Parallel** — both agents run simultaneously after Wave 2 completes
**Blocks**: Wave 4 (UI needs context), Wave 5 (components need detection)

---

## Agent 3A — useBingoDetection

**Issue**: O21-16
**Est. tokens**: ~35k
**Reads first**:
```
src/types/index.ts
src/hooks/useSpeechRecognition.ts
src/lib/wordDetector.ts
```

### File: `src/hooks/useBingoDetection.ts`

```
export function useBingoDetection(
  card: BingoCard | null,
  onWordDetected: (word: string) => void
): { detectedWords: string[] }

State:
  detectedWords: string[] = []

Refs:
  alreadyFilledRef: useRef<Set<string>>(new Set())

const { setOnResult, startListening, stopListening, isListening, ... } = useSpeechRecognition()

useEffect — reset alreadyFilled when card changes:
  alreadyFilledRef.current = new Set()
  setDetectedWords([])
  dependency: [card]    // reset on new card

useEffect — wire up detection callback:
  setOnResult((transcript: string) => {
    if (!card) return
    const newWords = detectWordsWithAliases(
      transcript,
      card.words,
      alreadyFilledRef.current
    )
    for (const word of newWords) {
      alreadyFilledRef.current.add(word.toLowerCase())
      onWordDetected(word)
      setDetectedWords(prev => [...prev, word])
    }
  })
  dependency: [card, onWordDetected]

Return: { detectedWords, isListening, startListening, stopListening, isSupported, transcript, interimTranscript }
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read 3 context files | 10k |
| Write useBingoDetection.ts (~70 lines) | 10k |
| Handle alreadyFilled ref + card reset | 8k |
| Verify callback wiring + fix | 7k |
| **Total** | **35k** |

### Output files
- `src/hooks/useBingoDetection.ts`

### Done when
- [ ] `onWordDetected` called exactly once per unique word per card instance
- [ ] `alreadyFilled` resets when `card` changes
- [ ] Multiple words in one transcript chunk all trigger `onWordDetected`
- [ ] TypeScript compiles cleanly

---

## Agent 3B — GameContext

**Issue**: O21-17
**Est. tokens**: ~25k
**Reads first**:
```
src/types/index.ts
src/hooks/useGame.ts
```

### File: `src/context/GameContext.tsx`

```
import { createContext, useContext } from 'react'
import { useGame } from '../hooks/useGame'

type GameContextValue = ReturnType<typeof useGame>

const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ children }: { children: React.ReactNode }) {
  const game = useGame()
  return <GameContext.Provider value={game}>{children}</GameContext.Provider>
}

export function useGameContext(): GameContextValue {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGameContext must be used inside <GameProvider>')
  return ctx
}
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read 2 context files | 8k |
| Write GameContext.tsx (~30 lines) | 5k |
| Verify context value type + null guard | 12k |
| **Total** | **25k** |

### Output files
- `src/context/GameContext.tsx`

### Done when
- [ ] `useGameContext()` throws clear error outside provider
- [ ] All `useGame` return values accessible from context
- [ ] TypeScript compiles cleanly
