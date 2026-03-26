# Meeting Bingo — Implementation Plan

**Version**: 1.0
**Date**: 2026-03-26
**Based on**: PRD v1.0 + Architecture v1.0
**Target**: 90-minute MVP build

---

## Overview

Pure client-side React app. No backend, no auth, no database. All state lives in `useState`/Context and optionally survives refresh via `localStorage`. Audio never leaves the device.

**Build order follows strict dependency layering:**
```
Types → Data → Pure Logic → Hooks → UI Components → App Wiring
```

---

## Phase 1 — Foundation (0–15 min)

### Step 1: Scaffold

```bash
npm create vite@latest meeting-bingo -- --template react-ts
cd meeting-bingo
npm install
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
npm install canvas-confetti
npm install -D @types/canvas-confetti
```

**`tailwind.config.js`** — set `content: ["./index.html", "./src/**/*.{ts,tsx}"]`
**`src/index.css`** — add the three Tailwind directives (`@tailwind base/components/utilities`)

**Verify**: `npm run dev` loads a blank page with no console errors.

---

### Step 2: Types (`src/types/index.ts`)

Define all interfaces before writing any logic. Key types from the architecture:

```
CategoryId         'agile' | 'corporate' | 'tech'
Category           id, name, description, icon, words[]
BingoSquare        id, word, isFilled, isAutoFilled, isFreeSpace, filledAt, row, col
BingoCard          squares[][], words[]
GameStatus         'idle' | 'setup' | 'playing' | 'won'
WinningLine        type, index, squares[]
GameState          status, category, card, isListening, startedAt, completedAt, winningLine, winningWord, filledCount
SpeechRecognitionState   isSupported, isListening, transcript, interimTranscript, error
Toast              id, message, type, duration
```

---

### Step 3: Buzzword Data (`src/data/categories.ts`)

Export `CATEGORIES: Category[]` with all 3 packs. Each needs ≥ 40 words.

| Pack | ID | Sample words |
|------|----|-------------|
| Agile & Scrum | `agile` | sprint, backlog, standup, velocity, story points, epic, retrospective |
| Corporate Speak | `corporate` | synergy, leverage, circle back, bandwidth, low-hanging fruit, pivot |
| Tech & Engineering | `tech` | API, microservices, serverless, kubernetes, CI/CD, observability |

**Critical**: words must be chosen to be detectable by Web Speech API (avoid homophones and obscure acronyms as primary words).

---

## Phase 2 — Core Logic (15–35 min)

### Step 4: Card Generator (`src/lib/cardGenerator.ts`)

- Fisher-Yates shuffle on the category word list
- Pick first 24 shuffled words
- Build 5×5 `BingoSquare[][]` grid
- Center square `[2][2]` = free space (`isFilled: true`, `isFreeSpace: true`)
- Return `{ squares, words }` — `words` is the flat list used for fast detection

```
generateCard(categoryId: CategoryId): BingoCard
getCardWords(card: BingoCard): string[]
```

---

### Step 5: Bingo Checker (`src/lib/bingoChecker.ts`)

Check all 12 winning lines after every square fill:
- 5 rows
- 5 columns
- 2 diagonals

```
checkForBingo(card: BingoCard): WinningLine | null   // Returns first found line
countFilled(card: BingoCard): number
getClosestToWin(card: BingoCard): { needed: number; line: string } | null
```

**Key**: free space (`[2][2]`) starts as `isFilled: true`, so it counts toward all lines it's part of automatically.

---

### Step 6: Word Detector (`src/lib/wordDetector.ts`)

Two-pass detection:
1. **Single words** — regex word-boundary match (`\bword\b`) case-insensitive
2. **Multi-word phrases** — direct substring match (e.g., "circle back", "story points")
3. **Aliases** — map acronyms to spoken forms (`CI/CD` → `ci cd`, `ROI` → `return on investment`)

```
detectWords(transcript, cardWords, alreadyFilled: Set<string>): string[]
detectWordsWithAliases(transcript, cardWords, alreadyFilled): string[]
```

`alreadyFilled` is a `Set<string>` of lowercased words so already-matched squares are skipped.

---

### Step 7: Share Utils (`src/lib/shareUtils.ts`)

```
buildShareText(game: GameState): string
copyToClipboard(text: string): Promise<boolean>
nativeShare(text: string): Promise<boolean>   // Uses navigator.share if available
```

Share text format:
```
🎯 Meeting Bingo - BINGO! 🎉
Category: Agile & Scrum
Time to BINGO: 18 minutes
Squares filled: 12/24
Winning word: "Blocker"

Play at: meetingbingo.vercel.app
```

---

## Phase 3 — State & Hooks (35–55 min)

### Step 8: `useLocalStorage` hook (`src/hooks/useLocalStorage.ts`)

Generic hook wrapping `localStorage` with JSON serialization. Used by `useGame` to persist game state across refreshes.

```typescript
function useLocalStorage<T>(key: string, initial: T): [T, (val: T) => void]
```

---

### Step 9: `useGame` hook (`src/hooks/useGame.ts`)

Central game state machine. This is the most important hook.

**State**: `GameState` (persisted via `useLocalStorage`)

**Actions**:
```
startNewGame()                              → status: 'idle' → 'setup'
selectCategory(id: CategoryId)             → generates card, status: 'setup' → 'playing', startedAt = now
toggleSquare(row, col)                     → flips isFilled, checks for bingo
autoFillWord(word: string)                 → marks isAutoFilled: true, checks for bingo
regenerateCard()                           → new card, same category
resetGame()                                → clears all state
```

**Internal**: after every fill, call `checkForBingo()` → if found, set `status: 'won'`, `winningLine`, `completedAt`.

---

### Step 10: `useSpeechRecognition` hook (`src/hooks/useSpeechRecognition.ts`)

Wraps the browser Web Speech API.

**Behaviour**:
- Detect support: `window.SpeechRecognition || window.webkitSpeechRecognition`
- `continuous: true`, `interimResults: true`, `lang: 'en-US'`
- On `onend`: auto-restart if `isListening` is still `true` (handles Chrome's 60s timeout)
- Expose `onResult` callback — called with each final transcript chunk
- On error `not-allowed`: set error state, set `isListening: false`

```
{ isSupported, isListening, transcript, interimTranscript, error, startListening, stopListening, setOnResult }
```

**Firefox note**: `isSupported` will be `false` — app degrades gracefully to manual-only mode.

---

### Step 11: `useBingoDetection` hook (`src/hooks/useBingoDetection.ts`)

Bridges speech recognition → game state. Called from `GameBoard`.

```typescript
useBingoDetection(
  card: BingoCard | null,
  onWordDetected: (word: string) => void
): { detectedWords: string[] }
```

Maintains a `Set<string>` of already-filled words. On each final transcript chunk from `useSpeechRecognition`, runs `detectWordsWithAliases()` and calls `onWordDetected` for each new match.

---

### Step 12: `GameContext` (`src/context/GameContext.tsx`)

Thin context wrapper that provides `useGame()` return values to the whole tree. Avoids prop-drilling through `App → GameBoard → BingoCard → BingoSquare`.

```typescript
const GameContext = createContext<ReturnType<typeof useGame> | null>(null)

// Provider wraps App
// useGameContext() = convenience hook with null guard
```

---

## Phase 4 — UI Components (55–80 min)

Build bottom-up: primitives first, screens last.

### Step 13: Primitives (`src/components/ui/`)

**`Button.tsx`** — variant prop: `primary | secondary | ghost`. Handles hover/focus/disabled states with Tailwind.

**`Card.tsx`** — simple white card with rounded corners and shadow. Accepts `className` for extension.

**`Toast.tsx`** — fixed bottom-right notification. Auto-dismisses after `duration` ms. Shows detected buzzwords: "✨ Detected: sprint".

---

### Step 14: `BingoSquare.tsx`

```typescript
interface BingoSquareProps {
  word: string
  isFilled: boolean
  isAutoFilled: boolean
  isFreeSpace: boolean
  isWinningSquare: boolean
  onClick: () => void
}
```

**Visual states** (Tailwind classes):
| State | Background | Text |
|-------|-----------|------|
| Default | white | gray-800 |
| Hover | blue-50 | gray-800 |
| Filled (manual) | blue-500 | white |
| Filled (auto) | blue-600 | white + ✨ |
| Free space | yellow-100 | yellow-800 |
| Winning | green-400 | white |

Animation on fill: `transition-all duration-300 scale-105`.

---

### Step 15: `BingoCard.tsx`

Renders the 5×5 grid from `card.squares`.

```typescript
interface BingoCardProps {
  card: BingoCard
  winningLine: WinningLine | null
  onSquareClick: (row: number, col: number) => void
}
```

Determines `isWinningSquare` by checking if square ID is in `winningLine.squares`.

---

### Step 16: `TranscriptPanel.tsx`

```typescript
interface TranscriptPanelProps {
  transcript: string
  interimTranscript: string
  detectedWords: string[]
  isListening: boolean
}
```

Shows:
- Pulsing mic indicator when listening
- Last ~100 chars of transcript (truncate from left)
- Detected words as blue badges

---

### Step 17: `GameControls.tsx`

```typescript
interface GameControlsProps {
  isListening: boolean
  isSupported: boolean
  onToggleListening: () => void
  onNewCard: () => void
}
```

- **"🎤 Start Listening" / "⏹️ Stop Listening"** toggle
- **"🔄 New Card"** button (regenerates card, resets fills)
- If `!isSupported`: show "Manual mode — speech not available in this browser"

---

### Step 18: `GameHeader.tsx`

Fixed top bar:
- Logo/title
- Status indicator: green dot + "Listening..." or grey dot + "Paused"
- Progress counter: "8 / 24 filled"

---

### Step 19: `GameBoard.tsx`

Main game screen. Composes:
- `GameHeader`
- `BingoCard`
- `TranscriptPanel`
- `GameControls`

Connects `useSpeechRecognition` + `useBingoDetection` + `useGameContext`.

When `status === 'won'`, renders `WinScreen` instead.

---

### Step 20: `CategorySelect.tsx`

3-column grid of category cards:
- Icon + name + description + sample words
- "Select" button per card
- "← Back" link to landing

On select: calls `selectCategory(id)` from context → navigates to game.

---

### Step 21: `LandingPage.tsx`

- Hero with title and tagline
- "🎮 NEW GAME" button → navigates to category select
- Privacy badge
- "How It Works" 4-step explainer

---

### Step 22: `WinScreen.tsx`

Shown when `status === 'won'`.

- Confetti on mount: `confetti({ particleCount: 150, spread: 70 })`
- Frozen `BingoCard` with winning line highlighted
- Stats: time elapsed, winning word, squares filled, category
- "📤 Share Result" button → `copyToClipboard` or `nativeShare`
- "🔄 Play Again" button → `resetGame()`

---

### Step 23: App Router (`src/App.tsx`)

No external router — use `GameStatus` from context as the route:

```
idle     → <LandingPage />
setup    → <CategorySelect />
playing  → <GameBoard />
won      → <WinScreen />
```

Wrap with `<GameContext.Provider>`.

---

## Phase 5 — Polish (80–90 min)

### Step 24: localStorage persistence

`useGame` persists `GameState` to `localStorage` key `meeting-bingo-state`. On mount, rehydrate from storage (with version check — clear if schema changed).

**Important**: `isListening` is always reset to `false` on rehydration (mic doesn't auto-restart).

---

### Step 25: Mobile responsive layout

- Bingo card: `text-xs` on mobile, `text-sm` on desktop; squares use `aspect-square`
- Game header: hide long labels on small screens
- Transcript panel: collapsible on mobile
- Win screen: stacked layout on mobile

Test breakpoints: 375px (iPhone SE), 768px (iPad), 1280px (desktop).

---

### Step 26: Browser compatibility guard

At app load, check `window.SpeechRecognition || window.webkitSpeechRecognition`.

- **Chrome/Edge/Safari**: full auto-fill mode
- **Firefox**: show banner "Speech recognition not supported — tap squares manually"
- App must be fully functional in manual-only mode

---

## File Creation Order (strict)

```
src/types/index.ts
src/data/categories.ts
src/lib/cardGenerator.ts
src/lib/bingoChecker.ts
src/lib/wordDetector.ts
src/lib/shareUtils.ts
src/hooks/useLocalStorage.ts
src/hooks/useGame.ts
src/hooks/useSpeechRecognition.ts
src/hooks/useBingoDetection.ts
src/context/GameContext.tsx
src/components/ui/Button.tsx
src/components/ui/Card.tsx
src/components/ui/Toast.tsx
src/components/BingoSquare.tsx
src/components/BingoCard.tsx
src/components/TranscriptPanel.tsx
src/components/GameControls.tsx
src/components/GameHeader.tsx
src/components/GameBoard.tsx
src/components/CategorySelect.tsx
src/components/LandingPage.tsx
src/components/WinScreen.tsx
src/App.tsx
src/main.tsx
```

---

## Key Constraints & Gotchas

| Area | Risk | Mitigation |
|------|------|------------|
| Web Speech API | Chrome auto-stops after ~60s of silence | `onend` handler restarts if `isListening === true` |
| Word detection | Acronyms spoken as letters (C-I-C-D) | `WORD_ALIASES` map covers common cases |
| Free space | Must count in win-check from game start | Initialize `isFilled: true` in `generateCard` |
| localStorage | Stale schema on deploy | Store schema version key; clear on mismatch |
| Mobile audio | Meeting audio through speakers may not be captured | Show tip: "Hold phone near speaker" |
| Firefox | Speech API behind flag, unavailable by default | Graceful degradation to manual-only |

---

## Testing Checklist (from PRD)

### Functional
- [ ] Card has exactly 24 unique words + 1 free space
- [ ] Free space is at position [2][2]
- [ ] All 3 categories produce distinct cards
- [ ] Tap toggles fill state; tap again unfills
- [ ] BINGO detected for all 12 lines (5 rows, 5 cols, 2 diagonals)
- [ ] Win screen shows correct time, word, and count
- [ ] Share copies correct text

### Speech
- [ ] Microphone permission prompt appears on first listen
- [ ] Transcription starts < 1s after permission granted
- [ ] Single words detected from clear speech
- [ ] Multi-word phrases ("circle back") detected
- [ ] Auto-fill doesn't re-trigger for already-filled word
- [ ] Graceful fallback if `navigator.mediaDevices` denied

### Edge Cases
- [ ] Multiple words detected in single utterance → all fill simultaneously
- [ ] Page refresh mid-game → state restored from localStorage
- [ ] Tab switch and return → listening resumes correctly
- [ ] Mobile landscape → card remains usable

---

## Deployment

```bash
# Connect to Vercel
npm i -g vercel
vercel link   # or create new project
vercel        # preview deploy
vercel --prod # production deploy
```

No environment variables needed — entirely client-side, no API keys.

**`vercel.json`** (optional, for clean URLs):
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```
