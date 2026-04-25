import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { CheckCircle } from 'lucide-react'
import { FlashCard } from './FlashCard'
import { DailyNewCardsLimitControl } from './DailyNewCardsLimitControl'
import { DeckFilterSelect } from './DeckControls'
import { useSRSStore } from '@/store/srsStore'
import type { Rating } from '@/lib/fsrs'

export function StudyView() {
  const { t } = useTranslation()
  const getDueCards = useSRSStore((s) => s.getDueCards)
  const getStartedTodayCount = useSRSStore((s) => s.getStartedTodayCount)
  const reviewCard = useSRSStore((s) => s.reviewCard)
  const todayCount = useSRSStore((s) => s.todayCount)
  const cards = useSRSStore((s) => s.cards)
  const settings = useSRSStore((s) => s.settings)
  const [deckFilter, setDeckFilter] = useState<'all' | string>('all')
  const rawDue = getDueCards()
  const dueCards = useMemo(
    () => (deckFilter === 'all' ? rawDue : rawDue.filter((c) => c.deckId === deckFilter)),
    [rawDue, deckFilter]
  )
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(1)

  useEffect(() => {
    setCurrentIndex(0)
  }, [deckFilter])

  useEffect(() => {
    setCurrentIndex((i) => {
      if (dueCards.length === 0) return 0
      return Math.min(i, dueCards.length - 1)
    })
  }, [dueCards.length])

  const newInSession = useMemo(
    () => useSRSStore.getState().getNewCardsInCurrentSession(),
    [cards, settings]
  )
  const startedToday = useMemo(
    () => getStartedTodayCount(),
    [cards, settings, getStartedTodayCount]
  )
  const dailyLimit = settings.dailyNewCardsLimit ?? 20
  const dailyProgressPct = dailyLimit > 0 ? Math.min(100, (startedToday / dailyLimit) * 100) : 0

  const current = dueCards[currentIndex]

  const handleRate = (rating: Rating) => {
    reviewCard(current.id, rating)
    setDirection(1)
    // Re-check due cards — current card may be rescheduled out
    const nextDue = getDueCards()
      .filter((c) => deckFilter === 'all' || c.deckId === deckFilter)
      .filter((c) => c.id !== current.id)
    if (nextDue.length === 0) {
      setCurrentIndex(0)
    }
  }

  if (dueCards.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <DeckFilterSelect value={deckFilter} onChange={setDeckFilter} />
        <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.6 }}
        >
          <CheckCircle className="w-16 h-16 text-emerald-500" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white">
          {deckFilter === 'all' ? t('noCardsdue') : t('noCardsInDeck')}
        </h2>
        <p className="text-gray-400 max-w-sm">
          {deckFilter === 'all' ? t('noCardsDueDesc') : t('noCardsDueDesc')}
        </p>
        <div className="mt-2 px-4 py-2 rounded-lg bg-[#1a1a24] border border-white/10 text-sm text-gray-300">
          {t('studied')}: <span className="text-[#e8533a] font-bold">{todayCount}</span>
        </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <DeckFilterSelect value={deckFilter} onChange={setDeckFilter} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 rounded-xl bg-[#0f0f14] border border-white/[0.06]">
        <div className="flex flex-col gap-1 min-w-0">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{t('dailyGoal')}</p>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-bold text-white tabular-nums">
              {startedToday} / {dailyLimit}
            </span>
            <span className="text-xs text-gray-500">· {t('newCardsInSession')}: {newInSession}</span>
          </div>
        </div>
        <DailyNewCardsLimitControl compact />
      </div>

      {/* Progress bar — daily new-card target */}
      <div className="flex items-center gap-3 text-sm text-gray-400">
        <div className="flex-1 h-1.5 rounded-full bg-[#1a1a24] overflow-hidden">
          <motion.div
            className="h-full bg-[#e8533a] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${dailyProgressPct}%` }}
            transition={{ duration: 0.4 }}
            key={dailyLimit}
          />
        </div>
        <span className="shrink-0 text-xs">
          {dueCards.length} {t('cardsInQueue')}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, x: direction * 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -direction * 60 }}
          transition={{ duration: 0.3 }}
        >
          <FlashCard card={current} onRate={handleRate} />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
