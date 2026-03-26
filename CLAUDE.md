# Meeting Bingo — Claude Code Context

## Project

Browser-based bingo game that auto-detects corporate buzzwords via Web Speech API during live meetings. Pure client-side React app — no backend, no auth, no database.

## Structure

```
docs/
  planning/
    prd.md              Product requirements
    architecture.md     Technical architecture decisions
    implementation.md   Step-by-step implementation plan
    uxr.md              User research and personas
  execution/
    00-overview.md      Agent wave plan with dependency graph
    wave-0-*.md         Foundation (scaffold + types)
    wave-1-*.md         Core logic (pure functions)
    wave-2-*.md         Hooks (useGame, useSpeechRecognition)
    wave-3-*.md         State wiring (useBingoDetection, GameContext)
    wave-4-*.md         UI primitives + LandingPage
    wave-5-*.md         Core components
    wave-6-*.md         Complex screens (GameBoard, WinScreen)
    wave-7-*.md         Integration (App router)
    wave-8-*.md         Polish + deploy
src/                    Created during execution (see wave docs)
```

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Web Speech API (browser-native, no API keys)
- canvas-confetti
- Vercel (free tier, no env vars needed)

## Key Constraints

- Zero cost — no paid APIs or services
- Audio never leaves the device
- Must degrade gracefully on Firefox (no Web Speech API)
- Free space at grid position `[2][2]` starts filled

## Linear Project

https://linear.app/o21/project/meeting-bingo-de794d13e7b9

Issues O21-5 through O21-31. Start with O21-5 (scaffold) → O21-8 (types).

## Execution

Agents follow the wave plan in `docs/execution/`. Each wave doc specifies:
- Which Linear issues to execute
- Files to read first
- Exact implementation instructions
- Token budget
- Done criteria
