# Wave 1 — Core Logic

**Parallel** — all 4 agents run simultaneously after Wave 0 completes
**Blocks**: Wave 2 (useGame needs all logic libs)

---

## Agent 1A — Buzzword Data

**Issue**: O21-6
**Est. tokens**: ~30k
**Reads first**: `src/types/index.ts`

### Scope
`src/data/categories.ts` — the complete word list for all 3 buzzword packs.

### Instructions
```
Create src/data/categories.ts

Import Category, CategoryId from '../types'
Export: CATEGORIES: Category[]

Each category must have at minimum 40 unique words.
Use exactly the word lists defined in the PRD (meeting-bingo-prd.md section 4.2).

Also export a helper:
export function getCategoryById(id: CategoryId): Category
  → finds and returns the category, throws if not found
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read types file | 3k |
| Read PRD word lists | 8k |
| Write categories.ts (~180 lines) | 12k |
| Verify + fix | 7k |
| **Total** | **30k** |

### Output files
- `src/data/categories.ts`

### Done when
- [ ] All 3 categories exported in `CATEGORIES` array
- [ ] Each has ≥ 40 words
- [ ] `getCategoryById` throws on unknown ID
- [ ] TypeScript compiles cleanly

---

## Agent 1B — Card Generator + Bingo Checker

**Issues**: O21-9, O21-10
**Est. tokens**: ~40k
**Reads first**: `src/types/index.ts`

### Scope
Two pure logic files. No UI, no React, no side effects.

### File 1: `src/lib/cardGenerator.ts`

```
Functions to implement:

function shuffle<T>(array: T[]): T[]
  Fisher-Yates algorithm. Does NOT mutate input.

export function generateCard(categoryId: CategoryId): BingoCard
  - Gets category from CATEGORIES
  - Shuffles words, picks first 24
  - Builds 5×5 BingoSquare[][] grid
  - Position [2][2] = free space:
      word: 'FREE', isFilled: true, isFreeSpace: true, filledAt: Date.now()
  - All other squares: isFilled: false, isAutoFilled: false, filledAt: null
  - Square IDs: `${row}-${col}` strings
  - BingoCard.words = flat 24-word array (no 'FREE')

export function getCardWords(card: BingoCard): string[]
  Returns card.words
```

### File 2: `src/lib/bingoChecker.ts`

```
Functions to implement:

export function checkForBingo(card: BingoCard): WinningLine | null
  Check in order:
  1. Rows 0-4: squares[row].every(sq => sq.isFilled)
  2. Cols 0-4: squares.every(row => row[col].isFilled)
  3. Diagonal ↘: [0,0],[1,1],[2,2],[3,3],[4,4] all filled
  4. Diagonal ↙: [0,4],[1,3],[2,2],[3,1],[4,0] all filled
  Return first winning line found, or null.
  WinningLine.squares = array of square ID strings.

export function countFilled(card: BingoCard): number
  card.squares.flat().filter(sq => sq.isFilled).length
  (Free space counts — starts at 1)

export function getClosestToWin(card: BingoCard): { needed: number; line: string } | null
  Check all 12 lines, return the one with fewest unfilled squares.
  Return null if no line has < 5 unfilled.
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read types file | 3k |
| Write cardGenerator.ts (~90 lines) | 10k |
| Write bingoChecker.ts (~80 lines) | 10k |
| Verify logic correctness + fix | 17k |
| **Total** | **40k** |

### Output files
- `src/lib/cardGenerator.ts`
- `src/lib/bingoChecker.ts`

### Done when
- [ ] `generateCard` returns 24 unique words + free space at [2][2]
- [ ] `checkForBingo` returns null when no winner
- [ ] All 12 lines checked
- [ ] `countFilled` starts at 1 (free space)
- [ ] TypeScript compiles cleanly

---

## Agent 1C — Word Detector + Share Utils

**Issues**: O21-11, O21-12
**Est. tokens**: ~35k
**Reads first**: `src/types/index.ts`

### File 1: `src/lib/wordDetector.ts`

```
function escapeRegex(string: string): string
  Escapes: . * + ? ^ $ { } ( ) | [ ] \

function normalizeText(text: string): string
  .toLowerCase()
  .replace(/['']/g, "'")
  .replace(/[""]/g, '"')
  .trim()

export function detectWords(
  transcript: string,
  cardWords: string[],
  alreadyFilled: Set<string>
): string[]
  For each word in cardWords:
  - Skip if alreadyFilled.has(word.toLowerCase())
  - Multi-word phrases (includes ' '): normalizedTranscript.includes(normalizedWord)
  - Single words: /\bword\b/i regex test
  Returns array of matched words (original casing from cardWords)

export const WORD_ALIASES: Record<string, string[]> = {
  'ci/cd': ['ci cd', 'cicd', 'continuous integration'],
  'mvp': ['minimum viable product', 'm.v.p.'],
  'roi': ['return on investment', 'r.o.i.'],
  'api': ['a.p.i.'],
  'devops': ['dev ops', 'dev-ops'],
}

export function detectWordsWithAliases(
  transcript: string,
  cardWords: string[],
  alreadyFilled: Set<string>
): string[]
  Run detectWords first, then for unmatched words check WORD_ALIASES.
  Return combined unique results.
```

### File 2: `src/lib/shareUtils.ts`

```
function formatElapsed(ms: number): string
  < 60000: "${s} seconds"
  ≥ 60000: "${m} minutes" or "${m}m ${s}s"

export function buildShareText(game: GameState): string
  Format:
  🎯 Meeting Bingo - BINGO! 🎉
  Category: {category name}
  Time to BINGO: {formatElapsed(completedAt - startedAt)}
  Squares filled: {filledCount - 1}/24
  Winning word: "{winningWord}"

  Play at: https://meetingbingo.vercel.app

export async function copyToClipboard(text: string): Promise<boolean>
  navigator.clipboard.writeText(text), return true on success, false on error

export async function shareResult(
  game: GameState,
  categoryName: string
): Promise<'native' | 'clipboard' | 'failed'>
  If navigator.share available: use it, return 'native'
  Else: copyToClipboard, return 'clipboard' or 'failed'
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read types file | 3k |
| Write wordDetector.ts (~100 lines) | 12k |
| Write shareUtils.ts (~60 lines) | 8k |
| Verify + fix | 12k |
| **Total** | **35k** |

### Output files
- `src/lib/wordDetector.ts`
- `src/lib/shareUtils.ts`

### Done when
- [ ] Single words detected with word boundaries
- [ ] Multi-word phrases detected with substring match
- [ ] Alias "ci cd" maps to "CI/CD"
- [ ] `alreadyFilled` words skipped
- [ ] `buildShareText` produces correct format
- [ ] TypeScript compiles cleanly

---

## Agent 1D — useLocalStorage Hook

**Issue**: O21-13
**Est. tokens**: ~20k
**Reads first**: `src/types/index.ts`

### Scope
Small generic hook. Straightforward implementation.

### File: `src/hooks/useLocalStorage.ts`

```
import { useState, useEffect } from 'react'

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? (JSON.parse(item) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = (value: T) => {
    try {
      setStoredValue(value)
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // ignore write errors
    }
  }

  return [storedValue, setValue]
}
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read types file | 3k |
| Write hook (~30 lines) | 5k |
| Verify generics work for GameState | 12k |
| **Total** | **20k** |

### Output files
- `src/hooks/useLocalStorage.ts`

### Done when
- [ ] Generic `<T>` works correctly with `GameState`
- [ ] Falls back to `initialValue` on parse error
- [ ] Persists value across simulated refresh (set → read)
- [ ] TypeScript compiles cleanly
