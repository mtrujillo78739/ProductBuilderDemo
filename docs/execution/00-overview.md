# Meeting Bingo — Agent Execution Plan

**Version**: 1.0
**Date**: 2026-03-26
**Linear Project**: [Meeting Bingo](https://linear.app/o21/project/meeting-bingo-de794d13e7b9)

---

## Principles

- Each agent receives exactly one wave's worth of issues
- Token estimates cover **total agent consumption**: context loading + reading existing files + code generation + self-verification
- No agent exceeds **120k tokens** (leaving 30k headroom below the 150k limit)
- Agents within the same wave are **fully independent** — they can run in parallel
- Each agent must read its Linear issue(s) before writing any code
- Each agent must verify TypeScript compiles with zero errors before finishing

---

## Dependency Graph

```
Wave 0 ─── O21-5 (scaffold) ──► O21-8 (types)
                                      │
              ┌───────────────┬───────┴──────┬──────────────┐
Wave 1        │               │              │              │
           O21-6           O21-9+10       O21-11+12      O21-13
           (data)       (card+checker)  (detector+share) (localStorage)
              │               │              │              │
              └───────────────┴──────────────┴──────┬───────┘
Wave 2                                              │
                                          O21-14 (useGame)
                                          O21-15 (useSpeech)  [parallel]
                                                    │
Wave 3                              O21-16 (useBingoDetection)
                                    O21-17 (GameContext)       [parallel]
                                                    │
Wave 4                    O21-18 (UI primitives)   O21-7 (LandingPage) [parallel]
                                    │
Wave 5         O21-19+20        O21-21+22+23      O21-25 (CategorySelect) [parallel]
           (Square+Card)    (Transcript+Controls+Header)
                                    │
Wave 6                   O21-26 (WinScreen)  O21-24 (GameBoard) [parallel]
                                    │
Wave 7                   O21-29 (App router)  O21-28 (localStorage versioning)
                                    │
Wave 8             O21-30 (mobile)  O21-31 (browser compat)  O21-27 (deploy)
```

---

## Wave Summary

| Wave | Issues | Agents | Est. Tokens | Can Parallelize |
|------|--------|--------|-------------|-----------------|
| 0 | O21-5, O21-8 | 1 (sequential) | 45k | No |
| 1 | O21-6, O21-9+10, O21-11+12, O21-13 | 4 | 25–45k each | Yes |
| 2 | O21-14, O21-15 | 2 | 70k, 60k | Yes |
| 3 | O21-16, O21-17 | 2 | 35k, 25k | Yes |
| 4 | O21-18, O21-7 | 2 | 45k, 35k | Yes |
| 5 | O21-19+20, O21-21+22+23, O21-25 | 3 | 55k, 50k, 40k | Yes |
| 6 | O21-26, O21-24 | 2 | 55k, 90k | Yes |
| 7 | O21-29, O21-28 | 2 | 30k, 25k | Yes |
| 8 | O21-30, O21-31, O21-27 | 3 | 50k, 30k, 20k | Yes |

**Total waves**: 9
**Total agents**: 21 (17 parallel + 4 sequential constraints)
**Estimated total token consumption**: ~700k tokens

---

## File Map (for agent context loading)

Every agent must load these files at start:
```
src/types/index.ts          (after Wave 0)
src/data/categories.ts      (after Wave 1)
```

Agents in Wave 4+ must also load:
```
src/lib/cardGenerator.ts
src/lib/bingoChecker.ts
src/lib/wordDetector.ts
src/lib/shareUtils.ts
src/hooks/useLocalStorage.ts
src/hooks/useGame.ts
src/hooks/useSpeechRecognition.ts
src/hooks/useBingoDetection.ts
src/context/GameContext.tsx
```
