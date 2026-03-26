# Wave 2 — Core Hooks

**Parallel** — both agents run simultaneously after Wave 1 completes
**Blocks**: Wave 3

---

## Agent 2A — useGame (Central State Machine)

**Issue**: O21-14
**Est. tokens**: ~70k
**Reads first**:
```
src/types/index.ts
src/hooks/useLocalStorage.ts
src/lib/cardGenerator.ts
src/lib/bingoChecker.ts
src/data/categories.ts
```

### Scope
The most important hook in the project. All game state flows through here.

### File: `src/hooks/useGame.ts`

```
STORAGE_KEY = 'meeting-bingo-state'
SCHEMA_VERSION = 1
VERSION_KEY = 'meeting-bingo-schema-version'

Initial state:
{
  status: 'idle',
  category: null,
  card: null,
  isListening: false,
  startedAt: null,
  completedAt: null,
  winningLine: null,
  winningWord: null,
  filledCount: 0,
}

On mount (schema guard):
  if (localStorage.getItem(VERSION_KEY) !== String(SCHEMA_VERSION)):
    localStorage.removeItem(STORAGE_KEY)
    localStorage.setItem(VERSION_KEY, String(SCHEMA_VERSION))

On rehydration, always reset:
  isListening → false
  If card is null but status is 'playing' → reset to 'idle'
  If status is 'won' but winningLine is null → reset to 'idle'

Actions:

startNewGame():
  setGame(prev => ({ ...initialState, status: 'setup' }))

selectCategory(id: CategoryId):
  const card = generateCard(id)
  setGame({
    status: 'playing',
    category: id,
    card,
    startedAt: Date.now(),
    filledCount: countFilled(card),   // starts at 1 (free space)
    isListening: false,
    completedAt: null,
    winningLine: null,
    winningWord: null,
  })

toggleSquare(row: number, col: number):
  If status !== 'playing' or card is null: return
  If square is free space: return
  Flip square's isFilled
  Run checkAfterFill(word, updatedCard)

autoFillWord(word: string):
  If status !== 'playing' or card is null: return
  Find square where square.word.toLowerCase() === word.toLowerCase()
  If not found or already filled: return
  Set isFilled: true, isAutoFilled: true, filledAt: Date.now()
  Run checkAfterFill(word, updatedCard)

checkAfterFill(word: string, card: BingoCard):
  const winningLine = checkForBingo(card)
  const filledCount = countFilled(card)
  if (winningLine):
    setGame({ status: 'won', winningLine, winningWord: word, completedAt: Date.now(), filledCount })
  else:
    setGame({ filledCount })

regenerateCard():
  If category is null: return
  const card = generateCard(category)
  setGame({ card, filledCount: countFilled(card), winningLine: null, winningWord: null })

resetGame():
  localStorage.removeItem(STORAGE_KEY)
  setGame(initialState)

Return: { game, startNewGame, selectCategory, toggleSquare, autoFillWord, regenerateCard, resetGame }
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read 5 context files | 15k |
| Write useGame.ts (~160 lines) | 20k |
| Handle edge cases (rehydration, schema guard) | 15k |
| Verify state transitions + fix | 20k |
| **Total** | **70k** |

### Output files
- `src/hooks/useGame.ts`

### Done when
- [ ] `selectCategory` generates card with free space filled
- [ ] `toggleSquare` detects BINGO immediately on qualifying fill
- [ ] `autoFillWord` does not double-fill the same word
- [ ] Schema guard clears stale localStorage on version bump
- [ ] `isListening` always false on rehydration
- [ ] TypeScript compiles cleanly

---

## Agent 2B — useSpeechRecognition

**Issue**: O21-15
**Est. tokens**: ~55k
**Reads first**:
```
src/types/index.ts
```

### File: `src/hooks/useSpeechRecognition.ts`

```
// Get constructor (handles webkit prefix)
const SpeechRecognitionAPI =
  (window as any).SpeechRecognition ||
  (window as any).webkitSpeechRecognition

State:
{
  isSupported: boolean    // !!SpeechRecognitionAPI
  isListening: boolean
  transcript: string
  interimTranscript: string
  error: string | null
}

Refs:
  recognitionRef: useRef<any>(null)
  onResultCallbackRef: useRef<((text: string) => void) | null>(null)
  isListeningRef: useRef<boolean>(false)   // for use inside callbacks

Init (useEffect, run once):
  if (!SpeechRecognitionAPI) return
  const recognition = new SpeechRecognitionAPI()
  recognition.continuous = true
  recognition.interimResults = true
  recognition.lang = 'en-US'

  recognition.onresult = (event) => {
    let final = ''
    let interim = ''
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (event.results[i].isFinal) final += event.results[i][0].transcript
      else interim += event.results[i][0].transcript
    }
    setState(prev => ({
      ...prev,
      transcript: prev.transcript + final,
      interimTranscript: interim,
    }))
    if (final && onResultCallbackRef.current) {
      onResultCallbackRef.current(final)
    }
  }

  recognition.onerror = (event) => {
    setState(prev => ({
      ...prev,
      error: event.error,
      isListening: event.error === 'not-allowed' ? false : prev.isListening,
    }))
    if (event.error === 'not-allowed') isListeningRef.current = false
  }

  recognition.onend = () => {
    // CRITICAL: auto-restart if still supposed to be listening
    if (isListeningRef.current) {
      try { recognition.start() } catch { /* already starting */ }
    }
  }

  recognitionRef.current = recognition
  return () => { recognition.stop() }   // cleanup

startListening():
  if (!recognitionRef.current) return
  setState(prev => ({ ...prev, isListening: true, error: null }))
  isListeningRef.current = true
  try { recognitionRef.current.start() } catch { /* already running */ }

stopListening():
  isListeningRef.current = false
  setState(prev => ({ ...prev, isListening: false }))
  recognitionRef.current?.stop()

setOnResult(cb):
  onResultCallbackRef.current = cb

Return all state + startListening + stopListening + setOnResult
```

### Critical note
The `isListeningRef` (not state) must be used inside the `onend` callback — React state is stale inside event handlers.

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read types file | 3k |
| Write useSpeechRecognition.ts (~140 lines) | 18k |
| Handle stale closure problem (isListeningRef) | 12k |
| Verify auto-restart logic + fix | 22k |
| **Total** | **55k** |

### Output files
- `src/hooks/useSpeechRecognition.ts`

### Done when
- [ ] `isSupported: false` when Web Speech API absent
- [ ] `onend` restarts if `isListeningRef.current === true`
- [ ] `onerror 'not-allowed'` sets `isListening: false`
- [ ] Cleanup stops recognition on unmount
- [ ] TypeScript compiles cleanly (use `any` for the Web Speech API types — no official TS types)
