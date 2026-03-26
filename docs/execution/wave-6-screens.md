# Wave 6 — Complex Screens

**Parallel** — both agents run simultaneously after Wave 5 completes
**Blocks**: Wave 7 (App router needs all screens)

> Note: GameBoard is the most complex file in the project (~90k tokens).
> WinScreen is moderately complex. Both are independent of each other.

---

## Agent 6A — WinScreen

**Issue**: O21-26
**Est. tokens**: ~55k
**Reads first**:
```
src/types/index.ts
src/context/GameContext.tsx
src/components/BingoCard.tsx
src/components/ui/Button.tsx
src/lib/shareUtils.ts
```

### File: `src/components/WinScreen.tsx`

```tsx
import confetti from 'canvas-confetti'

const { game, resetGame } = useGameContext()
const [shareStatus, setShareStatus] = useState<string | null>(null)

// Fire confetti on mount
useEffect(() => {
  confetti({
    particleCount: 150,
    spread: 70,
    origin: { y: 0.6 },
  })
}, [])

// Compute stats
const elapsedMs = (game.completedAt ?? 0) - (game.startedAt ?? 0)
const categoryName = CATEGORIES.find(c => c.id === game.category)?.name ?? ''

// Share handler
const handleShare = async () => {
  const result = await shareResult(game, categoryName)
  setShareStatus(result === 'failed'
    ? 'Could not share — try copying manually'
    : result === 'native' ? 'Shared!' : 'Copied to clipboard!')
  setTimeout(() => setShareStatus(null), 3000)
}

Layout:
  <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex flex-col items-center justify-center px-4 py-8 gap-6">

    <div className="text-center">
      <h1 className="text-5xl font-bold text-green-600 animate-bounce">BINGO!</h1>
      <p className="text-2xl mt-1">🎉 🎊 🎉</p>
    </div>

    {/* Frozen card - no clicks */}
    <div className="w-full max-w-sm pointer-events-none">
      <BingoCard
        card={game.card!}
        winningLine={game.winningLine}
        onSquareClick={() => {}}
      />
    </div>

    {/* Stats */}
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 w-full max-w-sm space-y-2">
      <p>⏱️ Time to BINGO: <strong>{formatElapsed(elapsedMs)}</strong></p>
      <p>🏆 Winning word: <strong>"{game.winningWord}"</strong></p>
      <p>📊 Squares filled: <strong>{game.filledCount - 1}/24</strong></p>
      <p>📦 Category: <strong>{categoryName}</strong></p>
    </div>

    {/* Actions */}
    <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
      <Button variant="primary" className="flex-1" onClick={handleShare}>
        📤 Share Result
      </Button>
      <Button variant="secondary" className="flex-1" onClick={resetGame}>
        🔄 Play Again
      </Button>
    </div>

    {shareStatus && <p className="text-sm text-gray-500">{shareStatus}</p>}
  </div>
```

Note: import `formatElapsed` from `../lib/shareUtils` as a named export (add it if not already exported).

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read 5 context files | 14k |
| Write WinScreen.tsx (~100 lines) | 14k |
| Handle confetti, share, stats | 12k |
| Verify layout + mobile stack | 15k |
| **Total** | **55k** |

### Output files
- `src/components/WinScreen.tsx`

### Done when
- [ ] Confetti fires on mount (no sound)
- [ ] Correct stats displayed
- [ ] Winning line highlighted on frozen card
- [ ] Share result works (copies text or native share)
- [ ] Play Again calls `resetGame()`
- [ ] Buttons stack vertically on mobile
- [ ] TypeScript compiles cleanly

---

## Agent 6B — GameBoard (Main Game Screen)

**Issue**: O21-24
**Est. tokens**: ~90k
**Reads first**:
```
src/types/index.ts
src/context/GameContext.tsx
src/hooks/useBingoDetection.ts
src/components/BingoCard.tsx
src/components/TranscriptPanel.tsx
src/components/GameControls.tsx
src/components/GameHeader.tsx
src/components/ui/Toast.tsx
```

### File: `src/components/GameBoard.tsx`

```tsx
const { game, toggleSquare, autoFillWord, regenerateCard } = useGameContext()

// Local state
const [isListening, setIsListening] = useState(false)
const [toasts, setToasts] = useState<Toast[]>([])

// Word detected callback
const handleWordDetected = useCallback((word: string) => {
  autoFillWord(word)
  const id = crypto.randomUUID()
  setToasts(prev => [...prev, {
    id,
    message: `✨ Detected: ${word}`,
    type: 'success',
    duration: 2000,
  }])
}, [autoFillWord])

// Detection hook
const { detectedWords, transcript, interimTranscript, isSupported, error,
        startListening, stopListening } = useBingoDetection(game.card, handleWordDetected)

// Toggle listening
const handleToggleListening = () => {
  if (isListening) {
    stopListening()
    setIsListening(false)
  } else {
    startListening()
    setIsListening(true)
  }
}

// Dismiss toast
const dismissToast = (id: string) =>
  setToasts(prev => prev.filter(t => t.id !== id))

// Get category name for header
const categoryName = CATEGORIES.find(c => c.id === game.category)?.name ?? ''

Layout:
  <div className="min-h-screen bg-gray-50 flex flex-col">

    <GameHeader
      isListening={isListening}
      filledCount={game.filledCount}
      categoryName={categoryName}
    />

    <main className="flex-1 flex flex-col items-center px-4 py-4 gap-4 max-w-lg mx-auto w-full">
      <BingoCard
        card={game.card!}
        winningLine={game.winningLine}
        onSquareClick={(row, col) => toggleSquare(row, col)}
      />
      <TranscriptPanel
        transcript={transcript}
        interimTranscript={interimTranscript}
        detectedWords={detectedWords}
        isListening={isListening}
      />
      <GameControls
        isListening={isListening}
        isSupported={isSupported}
        speechError={error}
        onToggleListening={handleToggleListening}
        onNewCard={regenerateCard}
      />
    </main>

    {/* Toast container */}
    <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-50">
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          duration={toast.duration}
          onDismiss={() => dismissToast(toast.id)}
        />
      ))}
    </div>
  </div>
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read 8 context files | 25k |
| Write GameBoard.tsx (~130 lines) | 20k |
| Wire useBingoDetection → autoFillWord | 15k |
| Handle toast lifecycle + fix | 15k |
| Verify full game flow | 15k |
| **Total** | **90k** |

### Output files
- `src/components/GameBoard.tsx`

### Done when
- [ ] Auto-detected words fill squares + show toast
- [ ] Manual square clicks work
- [ ] Listening toggle starts/stops speech
- [ ] Toast dismisses after 2s
- [ ] All child components receive correct props
- [ ] TypeScript compiles cleanly
