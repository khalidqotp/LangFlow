import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { nanoid } from 'nanoid'
import { addDays, addHours, isBefore, isToday, parseISO } from 'date-fns'
import type { Rating } from '@/lib/fsrs'
import type { ParsedCard } from '@/lib/csvParser'
import type { Deck } from '@/types/srs'

export type { Deck } from '@/types/srs'

export const DEFAULT_DECK_ID = 'deck_default'
export const DEFAULT_DECK_NAME = 'Default'

export interface Card {
  id: string
  front: string
  back: string
  language: 'en' | 'ar'
  phase: 'massed' | 'fsrs'
  sessionIndex: 1 | 2 | 3 | 4
  sessionRepetitions: number
  startedAt?: string
  dueDate: string
  intervalDays: number
  reviews: number
  /** From Anki `[sound:…]` import or legacy `audioFile`. */
  audioFilename?: string
  createdAt: string
  deckId: string
  deckName: string
}

export interface StudySession {
  date: string
  count: number
}

export interface Settings {
  uiLanguage: 'en' | 'ar'
  defaultCardLanguage: 'en' | 'ar'
  notificationsEnabled: boolean
  /** Max new (session 1) cards that may start per calendar day. */
  dailyNewCardsLimit: number
  /** @deprecated Migrated to `dailyNewCardsLimit` — may exist in persisted data only */
  maxNewCardsPerDay?: number
  /** Absolute folder path to Anki `collection.media` (Tauri / local). */
  mediaFolderPath: string
}

interface SRSStore {
  cards: Card[]
  decks: Deck[]
  streak: number
  lastStudyDate: string
  studyHistory: StudySession[]
  settings: Settings
  todayCount: number

  addCards: (parsed: ParsedCard[], deckId: string, language?: 'en' | 'ar') => void
  addDeck: (name: string) => string
  deleteDeck: (deckId: string) => void
  reviewCard: (id: string, rating?: Rating) => void
  updateSettings: (s: Partial<Settings>) => void
  getDueCards: () => Card[]
  getAllCards: () => Card[]
  getQueueBreakdown: () => { new: number; learning: number; review: number }
  getStartedTodayCount: () => number
  getNewCardsInCurrentSession: () => number
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

const MASSED_SESSION_REPETITIONS: Record<1 | 2 | 3 | 4, number> = {
  1: 5,
  2: 2,
  3: 2,
  4: 3,
}

const FSRS_MULTIPLIERS: Record<Rating, number> = {
  1: 1.0,
  2: 1.2,
  3: 2.5,
  4: 4.0,
}

function normalizeCard(card: Card): Card {
  // Backward compatibility for previously persisted store format.
  const legacyCard = card as Card & {
    massedSession?: number
    sessionRepetitions?: number
    intervalDays?: number
    stability?: number
    deckId?: string
    deckName?: string
    audioFile?: string
  }

  const sessionIndex = legacyCard.sessionIndex ?? Math.min((legacyCard.massedSession ?? 0) + 1, 4)
  const intervalDays = legacyCard.intervalDays ?? legacyCard.stability ?? 1
  const deckId = legacyCard.deckId ?? DEFAULT_DECK_ID
  const deckName = legacyCard.deckName ?? DEFAULT_DECK_NAME
  const audioFilename = legacyCard.audioFilename ?? legacyCard.audioFile

  const next: Card = {
    ...card,
    sessionIndex: Math.max(1, Math.min(sessionIndex, 4)) as 1 | 2 | 3 | 4,
    sessionRepetitions: Math.max(0, legacyCard.sessionRepetitions ?? 0),
    intervalDays: Math.max(1, intervalDays),
    deckId,
    deckName,
    ...(audioFilename ? { audioFilename } : {}),
  }
  delete (next as { audioFile?: string }).audioFile
  return next
}

function isDue(dueDate: string): boolean {
  const due = parseISO(dueDate)
  return isBefore(due, new Date()) || due.getTime() <= Date.now()
}

function isNewCard(card: Card): boolean {
  return card.phase === 'massed' && card.sessionIndex === 1 && card.sessionRepetitions === 0 && !card.startedAt
}

function resolveDailyNewCardsLimit(settings: Settings): number {
  const s = settings as Settings & { maxNewCardsPerDay?: number; dailyNewCardsLimit?: number }
  const n = s.dailyNewCardsLimit ?? s.maxNewCardsPerDay ?? 20
  return Math.max(0, Math.min(500, n))
}

function updateStreak(currentStreak: number, lastStudyDate: string): number {
  const today = getTodayKey()
  if (lastStudyDate === today) return currentStreak
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yKey = yesterday.toISOString().slice(0, 10)
  if (lastStudyDate === yKey) return currentStreak + 1
  return 1
}

export const useSRSStore = create<SRSStore>()(
  persist(
    (set, get) => ({
      cards: [],
      decks: [
        {
          id: DEFAULT_DECK_ID,
          name: DEFAULT_DECK_NAME,
          createdAt: Date.now(),
        },
      ],
      streak: 0,
      lastStudyDate: '',
      studyHistory: [],
      settings: {
        uiLanguage: 'en',
        defaultCardLanguage: 'en',
        notificationsEnabled: false,
        dailyNewCardsLimit: 20,
        mediaFolderPath: '',
      },
      todayCount: 0,

      addDeck: (name) => {
        const id = nanoid()
        const deck: Deck = {
          id,
          name: name.trim() || 'Untitled',
          createdAt: Date.now(),
        }
        set((s) => ({ decks: [...s.decks, deck] }))
        return id
      },

      deleteDeck: (deckId) => {
        set((s) => {
          if (s.decks.length <= 1) return s
          if (!s.decks.some((d) => d.id === deckId)) return s
          return {
            decks: s.decks.filter((d) => d.id !== deckId),
            cards: s.cards.filter((c) => c.deckId !== deckId),
          }
        })
      },

      addCards: (parsed, deckId, language) => {
        const lang = language ?? get().settings.defaultCardLanguage
        const { decks } = get()
        const deck = decks.find((d) => d.id === deckId) ?? decks[0]
        if (!deck) return
        const now = new Date()
        const newCards: Card[] = parsed.map((p) => ({
          id: nanoid(),
          front: p.front,
          back: p.back,
          language: lang,
          phase: 'massed',
          sessionIndex: 1,
          sessionRepetitions: 0,
          dueDate: now.toISOString(),
          intervalDays: 1,
          reviews: 0,
          ...(p.audioFilename ? { audioFilename: p.audioFilename } : {}),
          createdAt: now.toISOString(),
          deckId: deck.id,
          deckName: deck.name,
        }))
        set((s) => ({ cards: [...s.cards, ...newCards] }))
      },

      reviewCard: (id, rating) => {
        const today = getTodayKey()
        set((s) => {
          const cards = s.cards.map((rawCard) => {
            const c = normalizeCard(rawCard)
            if (c.id !== id) return c

            if (c.phase === 'massed') {
              const requiredRepetitions = MASSED_SESSION_REPETITIONS[c.sessionIndex]
              const nextRepetition = c.sessionRepetitions + 1
              const now = new Date()
              const startedAt = c.startedAt ?? now.toISOString()

              if (nextRepetition < requiredRepetitions) {
                // Stay in current massed session until required repetitions are completed.
                return {
                  ...c,
                  startedAt,
                  sessionRepetitions: nextRepetition,
                  dueDate: now.toISOString(),
                  reviews: c.reviews + 1,
                }
              }

              if (c.sessionIndex === 1) {
                return {
                  ...c,
                  startedAt,
                  sessionIndex: 2,
                  sessionRepetitions: 0,
                  dueDate: addHours(now, 2).toISOString(),
                  reviews: c.reviews + 1,
                }
              }

              if (c.sessionIndex === 2) {
                return {
                  ...c,
                  startedAt,
                  sessionIndex: 3,
                  sessionRepetitions: 0,
                  dueDate: addDays(now, 1).toISOString(),
                  reviews: c.reviews + 1,
                }
              }

              if (c.sessionIndex === 3) {
                return {
                  ...c,
                  startedAt,
                  sessionIndex: 4,
                  sessionRepetitions: 0,
                  dueDate: addDays(now, 7).toISOString(),
                  reviews: c.reviews + 1,
                }
              }

              // Session 4 completed: transition card to FSRS phase.
              return {
                ...c,
                startedAt,
                phase: 'fsrs',
                sessionRepetitions: 0,
                intervalDays: 7,
                dueDate: addDays(now, 7).toISOString(),
                reviews: c.reviews + 1,
              }
            }

            const effectiveRating: Rating = rating ?? 3
            const multiplier = FSRS_MULTIPLIERS[effectiveRating]
            const nextInterval = Math.max(1, Math.round(c.intervalDays * multiplier))
            const now = new Date()

            return {
              ...c,
              intervalDays: nextInterval,
              dueDate: addDays(now, nextInterval).toISOString(),
              reviews: c.reviews + 1,
            }
          }) as Card[]

          // Update streak
          const newStreak = updateStreak(s.streak, s.lastStudyDate)

          // Update history
          const existingIdx = s.studyHistory.findIndex((h) => h.date === today)
          const studyHistory = [...s.studyHistory]
          if (existingIdx >= 0) {
            studyHistory[existingIdx] = { date: today, count: studyHistory[existingIdx].count + 1 }
          } else {
            studyHistory.push({ date: today, count: 1 })
          }
          // Keep last 30 days
          const trimmed = studyHistory.slice(-30)

          const todayCount = s.lastStudyDate === today ? s.todayCount + 1 : 1

          return { cards, streak: newStreak, lastStudyDate: today, studyHistory: trimmed, todayCount }
        })
      },

      updateSettings: (s) =>
        set((state) => {
          const next = { ...state.settings, ...s } as Settings
          return {
            settings: {
              ...next,
              dailyNewCardsLimit: resolveDailyNewCardsLimit(next),
              mediaFolderPath: typeof next.mediaFolderPath === 'string' ? next.mediaFolderPath : '',
            },
          }
        }),

      getDueCards: () => {
        const { cards, settings } = get()
        const normalized = cards.map(normalizeCard)
        const dueCards = normalized.filter((c) => isDue(c.dueDate))

        const limit = resolveDailyNewCardsLimit(settings)
        const startedTodayCount = normalized.filter((c) => c.startedAt && isToday(parseISO(c.startedAt))).length
        const remainingNewSlots = Math.max(0, limit - startedTodayCount)

        const dueNonNew = dueCards.filter((c) => !isNewCard(c))
        const dueNew = dueCards.filter(isNewCard).slice(0, remainingNewSlots)
        return [...dueNonNew, ...dueNew]
      },
      getAllCards: () => get().cards.map(normalizeCard),
      getQueueBreakdown: () => {
        const normalized = get().cards.map(normalizeCard)
        return {
          new: normalized.filter(isNewCard).length,
          learning: normalized.filter((c) => c.phase === 'massed' && !isNewCard(c)).length,
          review: normalized.filter((c) => c.phase === 'fsrs').length,
        }
      },
      getStartedTodayCount: () =>
        get()
          .cards.map(normalizeCard)
          .filter((c) => c.startedAt && isToday(parseISO(c.startedAt))).length,
      getNewCardsInCurrentSession: () => {
        const due = get().getDueCards()
        return due.filter(isNewCard).length
      },
    }),
    {
      name: 'langflow-srs-store',
      merge: (persistedState, currentState) => {
        const c = currentState as SRSStore
        const p = (persistedState || {}) as Partial<SRSStore>
        const st = p.settings

        let decks = (p.decks && p.decks.length > 0 ? p.decks : c.decks) as Deck[]
        if (!decks || decks.length === 0) {
          decks = [{ id: DEFAULT_DECK_ID, name: DEFAULT_DECK_NAME, createdAt: Date.now() }]
        }
        const deckById = new Map(decks.map((d) => [d.id, d]))

        const rawCards = (p.cards ?? c.cards) as Card[]
        const cards = rawCards.map((raw) => {
          const n = normalizeCard(raw)
          const rawDeckId = (raw as Card & { deckId?: string }).deckId
          let did = rawDeckId
          if (!did || !deckById.has(did)) {
            did = decks[0].id
          }
          const dname = deckById.get(did)?.name ?? decks[0].name
          return { ...n, deckId: did, deckName: dname }
        })

        if (!st) {
          return { ...c, ...p, decks, cards, settings: c.settings } as SRSStore
        }
        const mergedSettings: Settings = {
          ...c.settings,
          ...st,
          dailyNewCardsLimit: resolveDailyNewCardsLimit({
            ...c.settings,
            ...st,
            dailyNewCardsLimit: st.dailyNewCardsLimit ?? st.maxNewCardsPerDay,
          } as Settings),
          mediaFolderPath: typeof st.mediaFolderPath === 'string' ? st.mediaFolderPath : c.settings.mediaFolderPath ?? '',
        }
        return { ...c, ...p, decks, cards, settings: mergedSettings } as SRSStore
      },
    }
  )
)
