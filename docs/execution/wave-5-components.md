# Wave 5 — Core UI Components

**Parallel** — all 3 agents run simultaneously after Wave 4 completes
**Blocks**: Wave 6 (GameBoard and WinScreen compose these)

---

## Agent 5A — BingoSquare + BingoCard

**Issues**: O21-19, O21-20
**Est. tokens**: ~55k
**Reads first**:
```
src/types/index.ts
src/components/ui/Button.tsx   (for Tailwind class patterns)
```

### File 1: `src/components/BingoSquare.tsx`

```tsx
interface BingoSquareProps {
  word: string
  isFilled: boolean
  isAutoFilled: boolean
  isFreeSpace: boolean
  isWinningSquare: boolean
  onClick: () => void
}

Visual state classes (mutually exclusive, applied in priority order):
  isWinningSquare: 'bg-green-400 text-white ring-2 ring-green-600'
  isFreeSpace:     'bg-yellow-100 text-yellow-800 cursor-default'
  isFilled (auto): 'bg-blue-600 text-white'
  isFilled (manual):'bg-blue-500 text-white'
  default:         'bg-white text-gray-800 hover:bg-blue-50 cursor-pointer'

Base classes: aspect-square flex flex-col items-center justify-center
              rounded border border-gray-200 p-1 transition-all duration-200
              text-center select-none

Word text: text-xs sm:text-sm font-medium leading-tight
           line-clamp-2 break-words max-w-full

Auto-filled indicator: small ✨ in top-right corner when isAutoFilled
Free space: ⭐ icon instead of word text

Fill animation: when isFilled transitions from false→true,
  briefly add scale-110 then remove (use useEffect watching isFilled)
```

### File 2: `src/components/BingoCard.tsx`

```tsx
interface BingoCardProps {
  card: BingoCard
  winningLine: WinningLine | null
  onSquareClick: (row: number, col: number) => void
}

const winningSquareIds = new Set(winningLine?.squares ?? [])

Layout:
  <div>
    {/* B I N G O header */}
    <div className="grid grid-cols-5 mb-1">
      {['B','I','N','G','O'].map(letter => (
        <div className="text-center font-bold text-blue-600 text-sm sm:text-base">{letter}</div>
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
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read context files | 6k |
| Write BingoSquare.tsx (~90 lines) | 14k |
| Write BingoCard.tsx (~55 lines) | 8k |
| Verify visual states + fill animation | 27k |
| **Total** | **55k** |

### Output files
- `src/components/BingoSquare.tsx`
- `src/components/BingoCard.tsx`

### Done when
- [ ] All 6 visual states render with correct classes
- [ ] Winning squares show green highlight
- [ ] Free space shows ⭐, not clickable
- [ ] `BINGO` header letters above columns
- [ ] TypeScript compiles cleanly

---

## Agent 5B — TranscriptPanel + GameControls + GameHeader

**Issues**: O21-21, O21-22, O21-23
**Est. tokens**: ~50k
**Reads first**:
```
src/types/index.ts
src/components/ui/Button.tsx
```

### File 1: `src/components/TranscriptPanel.tsx`

```tsx
interface TranscriptPanelProps {
  transcript: string
  interimTranscript: string
  detectedWords: string[]
  isListening: boolean
}

// Show last 120 chars of transcript
const displayTranscript = transcript.slice(-120)
const truncated = transcript.length > 120

Layout:
  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
    {isListening ? (
      <>
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs text-gray-500">Listening...</span>
        </div>
        <p className="text-sm text-gray-700 min-h-[2rem]">
          {truncated && '…'}{displayTranscript}
          <span className="text-gray-400 italic">{interimTranscript}</span>
        </p>
        {detectedWords.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {detectedWords.map(word => (
              <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                {word}
              </span>
            ))}
          </div>
        )}
      </>
    ) : (
      <p className="text-sm text-gray-400">
        Tap "Start Listening" to enable auto-detection
      </p>
    )}
  </div>
```

### File 2: `src/components/GameControls.tsx`

```tsx
interface GameControlsProps {
  isListening: boolean
  isSupported: boolean
  speechError: string | null
  onToggleListening: () => void
  onNewCard: () => void
}

Layout (flex gap-3):
  {isSupported ? (
    <Button variant={isListening ? 'secondary' : 'primary'} onClick={onToggleListening}>
      {isListening ? '⏹ Stop Listening' : '🎤 Start Listening'}
    </Button>
  ) : (
    <p className="text-sm text-gray-500">Manual mode — tap squares to fill</p>
  )}
  {speechError === 'not-allowed' && (
    <p className="text-sm text-red-500">Microphone access denied — tap squares manually</p>
  )}
  <Button variant="secondary" onClick={onNewCard}>🔄 New Card</Button>
```

### File 3: `src/components/GameHeader.tsx`

```tsx
interface GameHeaderProps {
  isListening: boolean
  filledCount: number    // includes free space (starts at 1)
  categoryName: string
}

Layout (flex justify-between items-center px-4 py-3 border-b):
  Left: <span className="font-bold text-gray-900 hidden sm:block">🎯 Meeting Bingo</span>
        <span className="sm:hidden">🎯</span>

  Center: <div className="flex items-center gap-2">
    <span className={`w-2 h-2 rounded-full ${isListening ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
    <span className="text-sm text-gray-600">{isListening ? 'Listening...' : 'Paused'}</span>
  </div>

  Right: <span className="text-sm font-medium text-gray-700">
    {filledCount - 1} / 24 filled
  </span>
  (filledCount - 1 because free space doesn't count in user-visible progress)
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read context files | 5k |
| Write TranscriptPanel.tsx (~70 lines) | 10k |
| Write GameControls.tsx (~50 lines) | 7k |
| Write GameHeader.tsx (~40 lines) | 6k |
| Verify all states render + fix | 22k |
| **Total** | **50k** |

### Output files
- `src/components/TranscriptPanel.tsx`
- `src/components/GameControls.tsx`
- `src/components/GameHeader.tsx`

### Done when
- [ ] Pulsing dot when listening
- [ ] Detected word badges appear
- [ ] Interim transcript shown in grey italic
- [ ] Speech button hidden when `!isSupported`
- [ ] Header progress counter shows `filledCount - 1`
- [ ] TypeScript compiles cleanly

---

## Agent 5C — CategorySelect

**Issue**: O21-25
**Est. tokens**: ~40k
**Reads first**:
```
src/types/index.ts
src/data/categories.ts
src/context/GameContext.tsx
src/components/ui/Button.tsx
src/components/ui/Card.tsx
```

### File: `src/components/CategorySelect.tsx`

```tsx
const { game, selectCategory, resetGame } = useGameContext()

Layout:
  <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-8">
    <h2>Choose Your Buzzword Pack</h2>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl">
      {CATEGORIES.map(category => (
        <Card key={category.id} className="flex flex-col gap-3">
          <div className="text-4xl text-center">{category.icon}</div>
          <h3 className="font-bold text-center">{category.name}</h3>
          <p className="text-sm text-gray-500 text-center">{category.description}</p>
          <div className="text-xs text-gray-400 text-center">
            {category.words.slice(0, 4).join(', ')}...
          </div>
          <Button variant="primary" className="w-full mt-auto"
            onClick={() => selectCategory(category.id)}>
            Select
          </Button>
        </Card>
      ))}
    </div>

    <button onClick={resetGame} className="mt-6 text-sm text-gray-400 hover:text-gray-600">
      ← Back to Home
    </button>
  </div>
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read 5 context files | 12k |
| Write CategorySelect.tsx (~75 lines) | 10k |
| Verify responsive grid + fix | 18k |
| **Total** | **40k** |

### Output files
- `src/components/CategorySelect.tsx`

### Done when
- [ ] All 3 categories displayed with icon, name, description, sample words
- [ ] Select calls `selectCategory(id)` → transitions to `'playing'`
- [ ] Back button calls `resetGame()`
- [ ] Stacks to 1 column on mobile
- [ ] TypeScript compiles cleanly
