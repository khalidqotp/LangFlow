# LangFlow — Bilingual SRS

A high-performance Spaced Repetition System (SRS) optimized for Arabic and English learners. Features a hybrid two-phase learning algorithm, RTL/LTR adaptive UI, and rich animations.

## Key Technologies

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start (React 19 + Vite 7) |
| Routing | TanStack Router v1 (file-based) |
| State | Zustand with localStorage persistence |
| Styling | Tailwind CSS 4 (dark-first) |
| Animations | Framer Motion (3D flip, waveform, flame) |
| Charts | Recharts |
| i18n | i18next + react-i18next |
| Icons | Lucide React |
| Deployment | Netlify |

## Features

- **Hybrid SRS Algorithm** — Massed Practice (2h → 1d → 7d) for the first week, then FSRS with rating-based interval scaling (×1.0 / ×1.2 / ×2.5 / ×4.0)
- **Bilingual UI** — Full Arabic/English switching with automatic RTL/LTR direction
- **3D Card Flip** — Smooth Framer Motion card animations
- **Animated Audio Waveform** — Visual feedback during Web Speech API playback (auto-detects `ar-SA` vs `en-US`)
- **Pulsing Streak Flame** — Motivational streak counter with Framer Motion pulse
- **CSV Import** — Anki-style tab-separated files, strips `[sound:...]` tags
- **7-Day Analytics** — Recharts bar chart of daily study sessions
- **Browser Notifications** — Optional 2-hour study reminders
- **Persistent Storage** — All cards, streaks, and settings saved to localStorage via Zustand persist

## Running Locally

```bash
npm install
npm run dev       # starts dev server on http://localhost:3000
npm run build     # production build
```

## Project Structure

```
src/
  lib/
    fsrs.ts         # FSRS + Massed Practice algorithm
    i18n.ts         # i18next setup (en/ar translations)
    csvParser.ts    # Anki CSV parser
  store/
    srsStore.ts     # Zustand store (cards, streak, history, settings)
  components/
    FlashCard.tsx   # 3D flip card with ratings
    AudioWaveform.tsx  # Animated 5-bar waveform
    StreakFlame.tsx  # Pulsing streak counter
    StudyView.tsx   # Active study session
    QueueView.tsx   # Card queue overview
    StatsView.tsx   # Analytics dashboard
    ImportView.tsx  # CSV import with drag-drop
    SettingsView.tsx # Language/notification settings
  routes/
    __root.tsx      # HTML shell + head metadata
    index.tsx       # Main app with tab navigation
```
