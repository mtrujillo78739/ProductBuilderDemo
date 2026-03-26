# Wave 4 — UI Primitives

**Parallel** — both agents run simultaneously after Wave 3 completes
**Blocks**: Wave 5 (all components depend on primitives)

---

## Agent 4A — UI Primitives (Button, Card, Toast)

**Issue**: O21-18
**Est. tokens**: ~45k
**Reads first**:
```
src/types/index.ts
tailwind.config.js
```

### File 1: `src/components/ui/Button.tsx`

```tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  onClick?: () => void
  children: React.ReactNode
  className?: string
  type?: 'button' | 'submit'
}

const variantClasses = {
  primary: 'bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white',
  secondary: 'bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-800',
  ghost: 'hover:bg-gray-100 active:bg-gray-200 text-gray-600',
}

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm min-h-[36px]',
  md: 'px-4 py-2 text-base min-h-[44px]',
  lg: 'px-6 py-3 text-lg min-h-[52px]',
}

Base classes: rounded-lg font-medium transition-colors duration-150
              focus:outline-none focus:ring-2 focus:ring-blue-400
              disabled:opacity-50 disabled:cursor-not-allowed
```

### File 2: `src/components/ui/Card.tsx`

```tsx
interface CardProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
}
// Base: bg-white rounded-xl shadow-sm border border-gray-100 p-4
// If onClick: cursor-pointer hover:shadow-md transition-shadow
```

### File 3: `src/components/ui/Toast.tsx`

```tsx
interface ToastProps {
  message: string
  type: 'success' | 'info' | 'warning'
  onDismiss: () => void
  duration?: number   // ms, default 3000
}

// Fixed position: fixed bottom-4 right-4 z-50
// Auto-dismiss: useEffect with setTimeout(onDismiss, duration)
// Colors:
//   success: bg-green-500 text-white
//   info:    bg-blue-500  text-white
//   warning: bg-yellow-500 text-gray-900
// Animation: transition-all, slide in from right on mount
```

Also create `src/components/ui/index.ts` that re-exports all three.

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read context files | 5k |
| Write Button.tsx (~50 lines) | 8k |
| Write Card.tsx (~25 lines) | 5k |
| Write Toast.tsx (~45 lines) | 8k |
| Write index.ts (3 lines) | 1k |
| Verify all states render correctly | 18k |
| **Total** | **45k** |

### Output files
- `src/components/ui/Button.tsx`
- `src/components/ui/Card.tsx`
- `src/components/ui/Toast.tsx`
- `src/components/ui/index.ts`

### Done when
- [ ] All 3 button variants have correct Tailwind classes
- [ ] All buttons meet 44px min touch target (size `md`)
- [ ] Toast auto-dismisses after `duration` ms
- [ ] TypeScript compiles cleanly

---

## Agent 4B — Landing Page

**Issue**: O21-7
**Est. tokens**: ~35k
**Reads first**:
```
src/types/index.ts
src/context/GameContext.tsx
src/components/ui/Button.tsx
```

### File: `src/components/LandingPage.tsx`

```tsx
Layout (full viewport, centered):
  <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex flex-col items-center justify-center px-4">

Hero section:
  <h1>🎯 Meeting Bingo</h1>
  <p>Turn any meeting into a game.<br/>Auto-detects buzzwords using speech recognition!</p>
  <Button variant="primary" size="lg" onClick={game.startNewGame} className="w-full sm:w-auto">
    🎮 New Game
  </Button>
  <p>🔒 Audio processed locally. Never recorded.</p>

How it works (4 steps):
  1️⃣ Pick a buzzword category
  2️⃣ Enable microphone for auto-detection
  3️⃣ Join your meeting and listen
  4️⃣ Watch squares fill automatically!

Calls game.startNewGame() from useGameContext() on button click.
```

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read 3 context files | 8k |
| Write LandingPage.tsx (~80 lines) | 12k |
| Verify responsive layout | 15k |
| **Total** | **35k** |

### Output files
- `src/components/LandingPage.tsx`

### Done when
- [ ] "New Game" calls `game.startNewGame()`
- [ ] Privacy message visible above fold
- [ ] Responsive: full-width button on mobile, auto width on sm+
- [ ] TypeScript compiles cleanly
