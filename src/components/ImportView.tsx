import { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Upload, CheckCircle, AlertCircle } from 'lucide-react'
import { useSRSStore } from '@/store/srsStore'
import { parseCSV } from '@/lib/csvParser'
import { DeckPickerWithCreate } from './DeckControls'

export function ImportView() {
  const { t } = useTranslation()
  const addCards = useSRSStore((s) => s.addCards)
  const decks = useSRSStore((s) => s.decks)
  const settings = useSRSStore((s) => s.settings)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [deckId, setDeckId] = useState(() => decks[0]?.id ?? '')
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')

  useEffect(() => {
    if (deckId && decks.some((d) => d.id === deckId)) return
    if (decks[0]) setDeckId(decks[0].id)
  }, [decks, deckId])

  const processFile = useCallback(
    (file: File) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string
          const cards = parseCSV(text)
          if (cards.length === 0) {
            setStatus({ type: 'error', message: t('importError') })
            return
          }
          if (!deckId) {
            setStatus({ type: 'error', message: t('importError') })
            return
          }
          addCards(cards, deckId, settings.defaultCardLanguage)
          setStatus({ type: 'success', message: `${cards.length} ${t('importSuccess')}` })
        } catch {
          setStatus({ type: 'error', message: t('importError') })
        }
      }
      reader.readAsText(file, 'utf-8')
    },
    [addCards, deckId, settings.defaultCardLanguage, t]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) processFile(file)
    },
    [processFile]
  )

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
    e.target.value = ''
  }

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault()
    const f = front.trim()
    const b = back.trim()
    if (!f || !b || !deckId) return
    addCards([{ front: f, back: b }], deckId, settings.defaultCardLanguage)
    setFront('')
    setBack('')
    setStatus({ type: 'success', message: `1 ${t('importSuccess')}` })
  }

  return (
    <div className="flex flex-col gap-8 max-w-lg mx-auto">
      <div>
        <h2 className="text-xl font-bold text-white">{t('importTitle')}</h2>
        <p className="text-sm text-gray-400 mt-1">{t('importDesc')}</p>
      </div>

      <DeckPickerWithCreate value={deckId} onChange={setDeckId} />

      {/* Add single card */}
      <div className="bg-[#1a1a24] rounded-2xl border border-white/5 p-4 flex flex-col gap-3">
        <h3 className="text-sm font-bold text-white">{t('addCardTitle')}</h3>
        <p className="text-xs text-gray-500">{t('addCardDesc')}</p>
        <form onSubmit={handleAddCard} className="flex flex-col gap-2">
          <input
            value={front}
            onChange={(e) => setFront(e.target.value)}
            placeholder={t('front')}
            className="w-full bg-[#0f0f14] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-gray-600"
          />
          <input
            value={back}
            onChange={(e) => setBack(e.target.value)}
            placeholder={t('back')}
            className="w-full bg-[#0f0f14] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-gray-600"
          />
          <button
            type="submit"
            disabled={!deckId || !front.trim() || !back.trim()}
            className="mt-1 py-2.5 rounded-lg bg-[#e8533a] text-white text-sm font-semibold disabled:opacity-40 disabled:pointer-events-none hover:bg-[#d44530]"
          >
            {t('addCardBtn')}
          </button>
        </form>
      </div>

      {/* Drop zone */}
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-12 cursor-pointer transition-all ${
          dragging
            ? 'border-[#e8533a] bg-[#e8533a]/10'
            : 'border-white/15 bg-[#1a1a24] hover:border-[#e8533a]/50'
        }`}
      >
        <input type="file" accept=".csv,.txt,.tsv" className="sr-only" onChange={handleFileInput} />
        <motion.div
          animate={dragging ? { scale: 1.1 } : { scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <Upload className={`w-10 h-10 ${dragging ? 'text-[#e8533a]' : 'text-gray-500'}`} />
        </motion.div>
        <p className="text-sm text-gray-400 text-center">{t('dragDrop')}</p>
        <span className="px-4 py-2 rounded-lg bg-[#e8533a] text-white text-sm font-medium hover:bg-[#d44530] transition-colors">
          {t('importBtn')}
        </span>
      </label>

      {/* Status message */}
      {status && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-3 p-4 rounded-xl ${
            status.type === 'success'
              ? 'bg-emerald-950/60 border border-emerald-700/40 text-emerald-300'
              : 'bg-red-950/60 border border-red-700/40 text-red-300'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <p className="text-sm">{status.message}</p>
        </motion.div>
      )}

      {/* Format hint */}
      <div className="bg-[#1a1a24] rounded-xl p-4 border border-white/5">
        <p className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Format Example</p>
        <pre className="text-xs text-gray-500 font-mono whitespace-pre-wrap">
{`hello\tمرحبا
cat\tقطة [sound:cat.mp3]
apple\tتفاحة`}
        </pre>
      </div>
    </div>
  )
}
