# Wave 0 — Foundation

**Sequential** (Step 1 must complete before Step 2)
**Linear issues**: O21-5, O21-8
**Blocks**: Everything

---

## Step 1 of 2: Agent — Scaffold

**Issue**: O21-5
**Est. tokens**: ~20k

### Scope
Create the project from scratch. No existing files to read.

### Instructions
```
1. Run: npm create vite@latest meeting-bingo -- --template react-ts
2. cd meeting-bingo
3. Install dependencies:
   - npm install -D tailwindcss postcss autoprefixer
   - npx tailwindcss init -p
   - npm install canvas-confetti
   - npm install -D @types/canvas-confetti
4. Configure tailwind.config.js: content: ["./index.html", "./src/**/*.{ts,tsx}"]
5. Replace src/index.css with Tailwind directives (@tailwind base/components/utilities)
6. Delete src/App.css and boilerplate content from src/App.tsx (leave empty fragment)
7. Verify: npm run dev starts with zero console errors
8. Create vercel.json at repo root:
   {"rewrites": [{"source": "/(.*)", "destination": "/index.html"}]}
```

### Output files
- `package.json` (with all deps)
- `tailwind.config.js`
- `postcss.config.js`
- `vite.config.ts`
- `tsconfig.json`
- `src/index.css`
- `src/App.tsx` (empty fragment)
- `src/main.tsx`
- `vercel.json`

### Done when
- [ ] `npm run dev` starts without errors
- [ ] Tailwind classes resolve in browser
- [ ] `canvas-confetti` importable in TypeScript

---

## Step 2 of 2: Agent — Types

**Issue**: O21-8
**Est. tokens**: ~25k
**Reads first**: `package.json`, `tsconfig.json`

### Scope
Define every TypeScript interface the project will use. All other files import from here.

### Instructions
```
Create src/types/index.ts with these exact exports:

export type CategoryId = 'agile' | 'corporate' | 'tech'

export interface Category {
  id: CategoryId
  name: string
  description: string
  icon: string
  words: string[]
}

export interface BingoSquare {
  id: string           // "row-col" e.g. "2-3"
  word: string
  isFilled: boolean
  isAutoFilled: boolean
  isFreeSpace: boolean
  filledAt: number | null
  row: number
  col: number
}

export interface BingoCard {
  squares: BingoSquare[][]
  words: string[]        // flat list of 24 words (no free space)
}

export type GameStatus = 'idle' | 'setup' | 'playing' | 'won'

export interface WinningLine {
  type: 'row' | 'column' | 'diagonal'
  index: number
  squares: string[]     // square IDs in the winning line
}

export interface GameState {
  status: GameStatus
  category: CategoryId | null
  card: BingoCard | null
  isListening: boolean
  startedAt: number | null
  completedAt: number | null
  winningLine: WinningLine | null
  winningWord: string | null
  filledCount: number
}

export interface SpeechRecognitionState {
  isSupported: boolean
  isListening: boolean
  transcript: string
  interimTranscript: string
  error: string | null
}

export interface Toast {
  id: string
  message: string
  type: 'success' | 'info' | 'warning'
  duration?: number
}
```

### Output files
- `src/types/index.ts`

### Done when
- [ ] All types exported
- [ ] Zero `any` used
- [ ] `npx tsc --noEmit` passes
