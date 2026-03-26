# Wave 8 — Polish & Deploy

**Parallel** — all 3 agents run simultaneously after Wave 7 completes
**These are the final tasks. No further waves.**

---

## Agent 8A — Mobile Responsive Layout

**Issue**: O21-30
**Est. tokens**: ~50k
**Reads first**:
```
src/components/BingoSquare.tsx
src/components/BingoCard.tsx
src/components/GameHeader.tsx
src/components/CategorySelect.tsx
src/components/TranscriptPanel.tsx
src/components/WinScreen.tsx
src/components/LandingPage.tsx
```

### Scope
Review and fix mobile responsiveness across all components. Test mentally against 375px viewport.

### Changes per component

**BingoSquare.tsx**
- Word text: `text-[10px] sm:text-xs` (smaller on very small screens)
- Confirm `aspect-square` is present
- Minimum touch area via `min-h-0` — the grid handles sizing

**BingoCard.tsx**
- Grid gap: `gap-0.5 sm:gap-1`
- BINGO header letters: `text-xs sm:text-sm`

**GameHeader.tsx**
- Title: `hidden sm:block` for text, `sm:hidden` for icon-only version
- Progress text: `text-xs sm:text-sm`
- Confirm no horizontal overflow at 375px

**CategorySelect.tsx**
- Grid: already `grid-cols-1 md:grid-cols-3` — verify cards don't overflow on 375px
- Cards: `max-w-sm mx-auto` on mobile

**TranscriptPanel.tsx**
- Add a collapse toggle on mobile: `<details>` or a show/hide button
- When collapsed: show only "🎤 X words detected" summary line

**WinScreen.tsx**
- Action buttons: `flex-col sm:flex-row` — confirm already set
- Stats block: `text-sm` on mobile

**LandingPage.tsx**
- CTA button: `w-full sm:w-auto`
- "How it works" list: increase tap target spacing

### Verification checklist
For each component, mentally trace: "Does this render without horizontal scroll at 375px?"

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read 7 component files | 20k |
| Apply fixes across all components | 18k |
| Verify layout at breakpoints | 12k |
| **Total** | **50k** |

### Output files
- Modified versions of the 7 components above (only where changes needed)

### Done when
- [ ] No horizontal scroll at 375px on any screen
- [ ] All interactive elements ≥ 44px touch target
- [ ] CategorySelect stacks to 1 column on mobile
- [ ] TranscriptPanel collapsible on mobile
- [ ] TypeScript compiles cleanly

---

## Agent 8B — Browser Compatibility Guard

**Issue**: O21-31
**Est. tokens**: ~30k
**Reads first**:
```
src/hooks/useSpeechRecognition.ts
src/hooks/useBingoDetection.ts
src/components/GameControls.tsx
src/components/TranscriptPanel.tsx
src/components/GameBoard.tsx
```

### Scope
Ensure `isSupported: false` propagates correctly to all UI. Verify no JS errors when Web Speech API is absent.

### Changes

**useSpeechRecognition.ts** — verify `isSupported` is set at init:
```ts
const isSupported = typeof window !== 'undefined' &&
  !!(window.SpeechRecognition || (window as any).webkitSpeechRecognition)
```

**useBingoDetection.ts** — re-export `isSupported` from `useSpeechRecognition`:
```ts
return { detectedWords, isSupported, isListening, ... }
```

**GameBoard.tsx** — pass `isSupported` and `error` to `GameControls`:
Verify these props are already threaded through.

**GameControls.tsx** — when `!isSupported`:
- Speech toggle button replaced with text message
- `TranscriptPanel` hidden (add `isSupported` prop or wrap in GameBoard)

**TranscriptPanel.tsx** — accept optional `isSupported` prop, return null if false.

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read 5 files | 15k |
| Apply compatibility fixes | 8k |
| Verify zero errors without speech API | 7k |
| **Total** | **30k** |

### Output files
- Modified: `useSpeechRecognition.ts`, `useBingoDetection.ts`, `GameBoard.tsx`, `GameControls.tsx`, `TranscriptPanel.tsx`

### Done when
- [ ] `isSupported: false` hides all speech UI
- [ ] Manual square toggle works without speech API
- [ ] BINGO detection works without speech API
- [ ] Zero JS errors when `window.SpeechRecognition` is undefined
- [ ] TypeScript compiles cleanly

---

## Agent 8C — Vercel Deployment

**Issue**: O21-27
**Est. tokens**: ~20k
**Reads first**:
```
package.json
vite.config.ts
vercel.json
```

### Scope
Deploy to Vercel and verify production works. Primarily a shell-command + verification task.

### Steps
```bash
# 1. Ensure vercel.json exists at repo root:
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }

# 2. Build locally to verify no errors:
npm run build

# 3. Link to Vercel project (if not already linked):
npx vercel link

# 4. Deploy to production:
npx vercel --prod

# 5. Note the production URL from deploy output
```

### Post-deploy verification
1. Open production URL in Chrome
2. Verify landing page loads
3. Click "New Game" → category screen renders
4. Select a category → bingo card renders
5. Click "Start Listening" → browser prompts for mic permission
6. Manually click a few squares → BINGO detection works
7. Complete a row/column manually → win screen + confetti appears
8. Share button → copies text or triggers native share

### Update share URL
After getting the production URL, update `src/lib/shareUtils.ts`:
```ts
// Replace placeholder with real URL:
Play at: https://{actual-production-url}
```
Then redeploy.

### Token budget breakdown
| Task | Tokens |
|------|--------|
| Read 3 config files | 5k |
| Run build + fix any errors | 8k |
| Deploy + verify | 7k |
| **Total** | **20k** |

### Output files
- `vercel.json` (verify/create)
- `src/lib/shareUtils.ts` (update production URL)

### Done when
- [ ] `npm run build` completes with zero errors
- [ ] App live at Vercel production URL
- [ ] HTTPS active
- [ ] Mic permission prompt works on production domain
- [ ] GitHub push to main triggers auto-redeploy
