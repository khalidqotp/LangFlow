import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { useSRSStore, DEFAULT_DECK_ID } from '@/store/srsStore'

export function DecksView() {
  const { t } = useTranslation()
  const decks = useSRSStore((s) => s.decks)
  const cards = useSRSStore((s) => s.cards)
  const deleteDeck = useSRSStore((s) => s.deleteDeck)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const countFor = (deckId: string) => cards.filter((c) => c.deckId === deckId).length
  const canDelete = decks.length > 1

  return (
    <div className="flex flex-col gap-5 max-w-2xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-white">{t('decksTitle')}</h2>
        <p className="text-sm text-gray-400 mt-1">{t('decksDesc')}</p>
      </div>

      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <AnimatePresence mode="popLayout">
          {decks.map((deck) => {
            const n = countFor(deck.id)
            return (
              <motion.article
                key={deck.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.2 } }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                className="relative flex flex-col rounded-2xl border border-white/[0.08] bg-[#1a1a24] p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-white truncate">{deck.name}</h3>
                    <p className="text-xs text-gray-500 mt-1 tabular-nums">
                      {n} {t('queueCards')}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canDelete}
                    onClick={() => setConfirmId(deck.id)}
                    className="shrink-0 p-2 rounded-lg border border-white/10 text-gray-400 hover:text-red-400 hover:border-red-500/30 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    aria-label={t('deleteDeck')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {deck.id === DEFAULT_DECK_ID && (
                  <p className="text-[10px] text-gray-600 mt-2">{t('defaultDeckHint')}</p>
                )}
              </motion.article>
            )
          })}
        </AnimatePresence>
      </motion.div>

      {!canDelete && (
        <p className="text-xs text-gray-500 text-center">{t('minOneDeck')}</p>
      )}

      <AnimatePresence>
        {confirmId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
            role="dialog"
            aria-modal
            onClick={() => setConfirmId(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', duration: 0.35 }}
              className="max-w-sm w-full rounded-2xl border border-white/10 bg-[#1a1a24] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-sm text-gray-200 leading-relaxed text-center">
                {t('deleteDeckConfirm')}
              </p>
              <div className="flex gap-2 mt-5">
                <button
                  type="button"
                  className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-300 text-sm font-medium hover:bg-white/5"
                  onClick={() => setConfirmId(null)}
                >
                  {t('cancel')}
                </button>
                <button
                  type="button"
                  className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-500"
                  onClick={() => {
                    if (confirmId) deleteDeck(confirmId)
                    setConfirmId(null)
                  }}
                >
                  {t('delete')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
