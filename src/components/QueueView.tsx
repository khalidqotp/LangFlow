import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { addHours, formatDistanceToNow, isBefore, parseISO } from 'date-fns'
import { arSA, enUS } from 'date-fns/locale'
import { useSRSStore, type Card } from '@/store/srsStore'
import { DeckFilterSelect } from './DeckControls'

function isNewCard(c: Card): boolean {
  return c.phase === 'massed' && c.sessionIndex === 1 && c.sessionRepetitions === 0 && !c.startedAt
}

function isDue(due: string): boolean {
  const d = parseISO(due)
  return isBefore(d, new Date()) || d.getTime() <= Date.now()
}

function formatCountdownTo(dueIso: string, locale: Locale) {
  const d = parseISO(dueIso)
  return formatDistanceToNow(d, { locale, addSuffix: true })
}

type Locale = typeof enUS

type SectionKey = 'new' | 'immediate' | 'short' | 'future'

function useQueueBuckets(all: Card[], now: Date, in24h: Date) {
  return useMemo(() => {
    const newCards = all.filter((c) => isNewCard(c)).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    const immediate = all
      .filter((c) => isDue(c.dueDate) && !isNewCard(c))
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    const short = all
      .filter((c) => {
        if (isNewCard(c) || isDue(c.dueDate)) return false
        const d = parseISO(c.dueDate)
        return d > now && d <= in24h
      })
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    const future = all
      .filter((c) => {
        if (isNewCard(c) || isDue(c.dueDate)) return false
        const d = parseISO(c.dueDate)
        return d > in24h
      })
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())

    return { new: newCards, immediate, short, future }
  }, [all, now, in24h])
}

function CardPreviewLine({ c, hint }: { c: Card; hint?: string }) {
  return (
    <li className="text-xs text-gray-300 truncate border-b border-white/[0.04] last:border-0 py-1.5">
      <p className="font-medium text-white/90 truncate">{c.front}</p>
      {hint != null && hint !== '' && (
        <p className="text-[10px] text-gray-500 mt-0.5 tabular-nums">{hint}</p>
      )}
    </li>
  )
}

const sectionConfig: { key: SectionKey; labelKey: string; accent: string }[] = [
  { key: 'new', labelKey: 'queueNew', accent: 'text-blue-300/90' },
  { key: 'immediate', labelKey: 'queueImmediate', accent: 'text-[#e8533a]' },
  { key: 'short', labelKey: 'queueShortTerm', accent: 'text-amber-200/80' },
  { key: 'future', labelKey: 'queueFuture', accent: 'text-slate-300/80' },
]

export function QueueView() {
  const { t, i18n } = useTranslation()
  const getAllCards = useSRSStore((s) => s.getAllCards)
  const [tick, setTick] = useState(0)
  const [deckFilter, setDeckFilter] = useState<'all' | string>('all')

  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 15_000)
    return () => clearInterval(id)
  }, [])

  const now = useMemo(() => new Date(), [tick])
  const in24h = useMemo(() => addHours(now, 24), [now])

  const allRaw = getAllCards()
  const all = useMemo(
    () => (deckFilter === 'all' ? allRaw : allRaw.filter((c) => c.deckId === deckFilter)),
    [allRaw, deckFilter]
  )
  const locale: Locale = i18n.language === 'ar' ? arSA : enUS
  const buckets = useQueueBuckets(all, now, in24h)

  const renderPreviews = (key: SectionKey) => {
    const list = buckets[key]
    return list.slice(0, 3).map((c) => {
      let hint: string | undefined
      if (key === 'short' || key === 'future') {
        hint = formatCountdownTo(c.dueDate, locale)
      } else if (key === 'immediate') {
        hint = t('dueNow')
      }
      return <CardPreviewLine key={c.id} c={c} hint={hint} />
    })
  }

  if (allRaw.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <DeckFilterSelect value={deckFilter} onChange={setDeckFilter} />
        <p className="text-center text-gray-500 py-12">{t('noCardsdue')}</p>
      </div>
    )
  }

  if (all.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <DeckFilterSelect value={deckFilter} onChange={setDeckFilter} />
        <p className="text-center text-gray-500 py-12">{t('noCardsInDeck')}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <DeckFilterSelect value={deckFilter} onChange={setDeckFilter} />
      <motion.div
        layout
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <AnimatePresence initial={false}>
          {sectionConfig.map(({ key, labelKey, accent }, i) => {
            const list = buckets[key]
            const count = list.length
            return (
              <motion.section
                key={key}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, delay: i * 0.04 }}
                className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#0f0f14] p-4 min-h-[200px] shadow-sm"
              >
                <div className="flex items-baseline justify-between gap-2 border-b border-white/[0.06] pb-3 mb-1">
                  <h3 className={`text-sm font-bold tracking-tight ${accent}`}>
                    {t(labelKey)}
                  </h3>
                  <span className="text-xs text-gray-500 tabular-nums">
                    {count} {t('queueCards')}
                  </span>
                </div>
                <ul className="flex-1 list-none p-0 m-0 min-h-[120px]">
                  {list.length === 0 ? (
                    <li className="text-xs text-gray-600 py-6 text-center">—</li>
                  ) : (
                    renderPreviews(key)
                  )}
                </ul>
              </motion.section>
            )
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
