import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { AudioWaveform } from './AudioWaveform'
import type { Card } from '@/store/srsStore'
import type { Rating } from '@/lib/fsrs'
import { usePlayAudio } from '@/hooks/usePlayAudio'

interface FlashCardProps {
  card: Card
  onRate: (rating: Rating) => void
}

const RATINGS: { value: Rating; labelKey: string; color: string }[] = [
  { value: 1, labelKey: 'again', color: 'bg-red-700 hover:bg-red-600' },
  { value: 2, labelKey: 'hard', color: 'bg-orange-700 hover:bg-orange-600' },
  { value: 3, labelKey: 'good', color: 'bg-emerald-700 hover:bg-emerald-600' },
  { value: 4, labelKey: 'easy', color: 'bg-blue-700 hover:bg-blue-600' },
]

function detectLanguage(text: string): 'ar' | 'ja' | 'en' {
  if (/[؀-ۿ]/.test(text)) return 'ar'
  if (/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/.test(text)) return 'ja'
  return 'en'
}

export function FlashCard({ card, onRate }: FlashCardProps) {
  const { t } = useTranslation()
  const { play, stop } = usePlayAudio()
  const [flipped, setFlipped] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  const frontLang = detectLanguage(card.front)
  const backLang = detectLanguage(card.back)
  const currentText = flipped ? card.back : card.front

  const handleFlip = () => setFlipped((v) => !v)

  const handleRate = (rating: Rating) => {
    setFlipped(false)
    onRate(rating)
    stop()
    setIsPlaying(false)
  }

  const stopAudio = useCallback(() => {
    stop()
    setIsPlaying(false)
  }, [stop])

  const toggleAudio = useCallback(() => {
    if (isPlaying) {
      stopAudio()
      return
    }
    play(card, currentText, setIsPlaying)
  }, [isPlaying, card, currentText, play, stopAudio])

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-xl mx-auto">
      {/* 3D Card */}
      <div
        className="w-full cursor-pointer"
        style={{ perspective: '1200px' }}
        onClick={handleFlip}
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          style={{ transformStyle: 'preserve-3d', position: 'relative', minHeight: '220px' }}
        >
          {/* Front */}
          <div
            className="absolute inset-0 rounded-2xl bg-[#1a1a24] border border-white/10 p-8 flex flex-col items-center justify-center shadow-2xl"
            style={{ backfaceVisibility: 'hidden' }}
            dir={frontLang === 'ar' ? 'rtl' : 'ltr'}
            lang={frontLang === 'ja' ? 'ja' : frontLang === 'ar' ? 'ar' : 'en'}
          >
            <p className="text-xs uppercase tracking-widest text-gray-500 mb-4">{t('front')}</p>
            <p
              className={`text-center font-semibold text-white leading-relaxed ${
                frontLang === 'ar' ? 'text-3xl font-arabic' : frontLang === 'ja' ? 'text-2xl' : 'text-2xl'
              }`}
            >
              {card.front}
            </p>
            <p className="mt-6 text-xs text-gray-600 italic">{t('showAnswer')} ↓</p>
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 rounded-2xl bg-[#1f1a24] border border-[#e8533a]/25 p-8 flex flex-col items-center justify-center shadow-2xl"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            dir={backLang === 'ar' ? 'rtl' : 'ltr'}
            lang={backLang === 'ja' ? 'ja' : backLang === 'ar' ? 'ar' : 'en'}
          >
            <p className="text-xs uppercase tracking-widest text-[#e8533a]/70 mb-4">{t('back')}</p>
            <p
              className={`text-center font-semibold text-white leading-relaxed ${
                backLang === 'ar' ? 'text-3xl font-arabic' : backLang === 'ja' ? 'text-2xl' : 'text-2xl'
              }`}
            >
              {card.back}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Audio + Phase badge */}
      <div className="flex items-center gap-3">
        <AudioWaveform isPlaying={isPlaying} onToggle={toggleAudio} />
        <span className="text-xs px-2 py-1 rounded-full bg-[#1a1a24] border border-white/10 text-gray-400 max-w-[140px] truncate" title={card.deckName}>
          {card.deckName}
        </span>
        <span className="text-xs px-2 py-1 rounded-full bg-[#1a1a24] border border-white/10 text-gray-400">
          {card.phase === 'massed' ? t('massedPhase') : t('fsrsPhase')}
        </span>
      </div>

      {/* Rating buttons — only shown when flipped */}
      {flipped && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-4 gap-3 w-full"
        >
          {RATINGS.map((r) => (
            <button
              key={r.value}
              onClick={() => handleRate(r.value)}
              className={`${r.color} text-white font-semibold py-3 rounded-xl text-sm transition-all active:scale-95`}
            >
              {t(r.labelKey)}
            </button>
          ))}
        </motion.div>
      )}
    </div>
  )
}
