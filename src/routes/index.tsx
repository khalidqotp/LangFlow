import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BookOpen, List, BarChart2, Download, Settings, LayoutGrid } from 'lucide-react'
import { motion } from 'framer-motion'
import '@/lib/i18n'
import { StudyView } from '@/components/StudyView'
import { QueueView } from '@/components/QueueView'
import { StatsView } from '@/components/StatsView'
import { ImportView } from '@/components/ImportView'
import { SettingsView } from '@/components/SettingsView'
import { DecksView } from '@/components/DecksView'
import { StreakFlame } from '@/components/StreakFlame'
import { useSRSStore } from '@/store/srsStore'

export const Route = createFileRoute('/')({
  component: App,
})

type Tab = 'study' | 'queue' | 'stats' | 'decks' | 'import' | 'settings'

const TABS: { id: Tab; labelKey: string; Icon: React.ElementType }[] = [
  { id: 'study', labelKey: 'study', Icon: BookOpen },
  { id: 'queue', labelKey: 'queue', Icon: List },
  { id: 'stats', labelKey: 'stats', Icon: BarChart2 },
  { id: 'decks', labelKey: 'decks', Icon: LayoutGrid },
  { id: 'import', labelKey: 'import', Icon: Download },
  { id: 'settings', labelKey: 'settings', Icon: Settings },
]

function App() {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<Tab>('study')
  const { streak, getDueCards, settings } = useSRSStore()
  const dueCount = getDueCards().length
  const dir = settings.uiLanguage === 'ar' ? 'rtl' : 'ltr'

  return (
    <div dir={dir} className="min-h-screen bg-[#0f0f14] text-white flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-[#0f0f14]/90 backdrop-blur border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-black text-xl tracking-tight text-white">
            Lang<span className="text-[#e8533a]">Flow</span>
          </span>
        </div>
        <StreakFlame streak={streak} />
      </header>

      {/* Main content */}
      <main className="flex-1 px-4 py-6 max-w-2xl mx-auto w-full">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'study' && <StudyView />}
          {activeTab === 'queue' && <QueueView />}
          {activeTab === 'stats' && <StatsView />}
          {activeTab === 'decks' && <DecksView />}
          {activeTab === 'import' && <ImportView />}
          {activeTab === 'settings' && <SettingsView />}
        </motion.div>
      </main>

      {/* Bottom nav */}
      <nav className="sticky bottom-0 z-20 bg-[#0f0f14]/95 backdrop-blur border-t border-white/5 px-2 py-2 safe-b">
        <div className="flex justify-between gap-0.5 overflow-x-auto max-w-2xl mx-auto pb-1">
          {TABS.map(({ id, labelKey, Icon }) => {
            const isActive = activeTab === id
            const showBadge = id === 'study' && dueCount > 0
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`relative flex flex-col items-center gap-1 px-2 sm:px-3 py-2 rounded-xl transition-all shrink-0 min-w-[3.25rem] ${
                  isActive ? 'text-[#e8533a]' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="tab-bg"
                    className="absolute inset-0 rounded-xl bg-[#e8533a]/10"
                    transition={{ type: 'spring', duration: 0.35 }}
                  />
                )}
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {showBadge && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#e8533a] text-white text-[9px] flex items-center justify-center font-bold">
                      {dueCount > 9 ? '9+' : dueCount}
                    </span>
                  )}
                </div>
                <span className="text-[9px] sm:text-[10px] font-medium relative text-center leading-tight max-w-[4.5rem] truncate">
                  {t(labelKey)}
                </span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
