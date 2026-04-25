import { useTranslation } from 'react-i18next'
import { SlidersHorizontal } from 'lucide-react'
import { useSRSStore } from '@/store/srsStore'

type Props = {
  /** Compact layout for Study header */
  compact?: boolean
}

export function DailyNewCardsLimitControl({ compact }: Props) {
  const { t } = useTranslation()
  const settings = useSRSStore((s) => s.settings)
  const updateSettings = useSRSStore((s) => s.updateSettings)

  const value = settings.dailyNewCardsLimit

  const setLimit = (n: number) => {
    const v = Math.max(0, Math.min(500, Math.round(n)))
    updateSettings({ dailyNewCardsLimit: v })
  }

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-3 min-w-0">
        <div className="flex items-center gap-1.5 text-gray-500 shrink-0" title={t('dailyNewCardsLimitDesc')}>
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="text-xs font-medium uppercase tracking-wider text-gray-500 hidden sm:inline">
            {t('dailyNewCardsLimitShort')}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={500}
          step={1}
          value={value}
          onChange={(e) => setLimit(Number(e.target.value))}
          className="w-24 sm:w-32 accent-[#e8533a] h-1.5"
          aria-label={t('dailyNewCardsLimit')}
        />
        <input
          type="number"
          min={0}
          max={500}
          value={value}
          onChange={(e) => setLimit(Number(e.target.value))}
          className="w-12 sm:w-14 bg-[#0f0f14] border border-white/10 rounded-md px-1.5 py-0.5 text-xs text-white text-center"
          aria-label={t('dailyNewCardsLimit')}
        />
      </div>
    )
  }

  return (
    <div className="bg-[#1a1a24] rounded-xl border border-white/5 p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-gray-200">{t('dailyNewCardsLimit')}</p>
          <p className="text-xs text-gray-500 mt-0.5">{t('dailyNewCardsLimitDesc')}</p>
        </div>
        <input
          type="number"
          min={0}
          max={500}
          value={value}
          onChange={(e) => setLimit(Number(e.target.value))}
          className="w-16 bg-[#0f0f14] border border-white/10 rounded-lg px-2 py-1.5 text-sm text-white text-center font-mono"
        />
      </div>
      <input
        type="range"
        min={0}
        max={500}
        step={1}
        value={value}
        onChange={(e) => setLimit(Number(e.target.value))}
        className="w-full accent-[#e8533a] h-2"
        aria-label={t('dailyNewCardsLimit')}
      />
    </div>
  )
}
