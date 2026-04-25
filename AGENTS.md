# AGENTS.md — LangFlow SRS

This document is for AI agents and developers working on this codebase.

## Project Overview

LangFlow is a bilingual Spaced Repetition System (SRS) for Arabic/English vocabulary learning. It is a single-page React app built on TanStack Start, deployed on Netlify.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start (React 19 + Vite 7) |
| Routing | TanStack Router v1 (file-based) |
| State | Zustand with localStorage persistence |
| Styling | Tailwind CSS 4 (dark-first) |
| Animations | Framer Motion |
| Charts | Recharts |
| i18n | i18next + react-i18next |
| Icons | Lucide React |
| Deployment | Netlify |

## Directory Structure

```
src/
  lib/
    fsrs.ts           # SRS algorithm (Massed + FSRS phases)
    i18n.ts           # i18next initialization with en/ar translations
    csvParser.ts      # Anki-style CSV parser with [sound:] tag handling
  store/
    srsStore.ts       # Zustand store: cards, streak, history, settings
  components/
    FlashCard.tsx     # 3D flip card + rating buttons
    AudioWaveform.tsx # Animated 5-bar waveform for TTS playback
    StreakFlame.tsx   # Pulsing Framer Motion flame icon
    StudyView.tsx     # Active study session (due cards flow)
    QueueView.tsx     # Card queue list with due times
    StatsView.tsx     # 7-day Recharts bar chart + phase breakdown
    ImportView.tsx    # Drag-drop CSV import
    SettingsView.tsx  # Language and notification settings
  routes/
    __root.tsx        # HTML shell with head metadata
    index.tsx         # Main app with bottom tab navigation
  styles.css          # Tailwind import + dark theme base styles
```

## Architecture Decisions

### State Management
Zustand store with `persist` middleware writes to `localStorage` (`langflow-srs-store`). It is the single source of truth. `getDueCards()` is a selector (not state), always computed fresh — do not cache its result.

### SRS Algorithm
Two-phase hybrid in `src/lib/fsrs.ts`:
1. **Massed Phase** (sessions 0–2): fixed intervals 2h → 24h → 168h
2. **FSRS Phase** (after 3 massed reviews): `stability × multiplier` where multipliers are 1.0/1.2/2.5/4.0 for ratings 1–4

### Routing
Only one TanStack Router route: `/`. All tab navigation (`study`, `queue`, `stats`, `import`, `settings`) is local React state in `index.tsx`. Do NOT add new routes for tabs.

### i18n + RTL
Language switching is in `SettingsView.tsx` — it calls `i18n.changeLanguage()` AND sets `document.documentElement.dir`. Both must happen together.

### Arabic Text Detection
`FlashCard.tsx` auto-detects Arabic script with `/[؀-ۿ]/` regex to apply RTL direction and Arabic font class per-face, independent of the stored `card.language` field.

### 3D Card Flip
Uses inline `style={{ transformStyle: 'preserve-3d' }}` because Tailwind v4 JIT may not reliably emit this utility in production builds.

## Conventions

- **TypeScript strict mode** — all files are `.tsx`/`.ts`
- **Path alias** — `@/` → `src/`
- **No CSS modules** — Tailwind utility classes only
- **Design tokens**: bg `#0f0f14`, surface `#1a1a24`, accent `#e8533a`
- **Framer Motion** for all complex animations
- **Client-only** — no server functions, no Netlify Functions; all data persists in localStorage

## Development Commands

```bash
npm run dev      # Start dev server on port 3000
npm run build    # Production build
```
