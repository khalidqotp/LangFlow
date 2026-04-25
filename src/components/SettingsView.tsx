import { useTranslation } from 'react-i18next'
import i18n from '@/lib/i18n'
import { useSRSStore } from '@/store/srsStore'
import { Bell, BellOff, FolderOpen, Globe, Languages, SlidersHorizontal } from 'lucide-react'
import { DailyNewCardsLimitControl } from './DailyNewCardsLimitControl'

export function SettingsView() {
  const { t } = useTranslation()
  const { settings, updateSettings } = useSRSStore()

  const handleLanguage = (lang: 'en' | 'ar') => {
    updateSettings({ uiLanguage: lang })
    i18n.changeLanguage(lang)
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = lang
  }

  const handleNotifications = async () => {
    if (settings.notificationsEnabled) {
      updateSettings({ notificationsEnabled: false })
      return
    }
    if (!('Notification' in window)) return
    const perm = await Notification.requestPermission()
    if (perm === 'granted') {
      updateSettings({ notificationsEnabled: true })
      scheduleReminder()
    }
  }

  const scheduleReminder = () => {
    setTimeout(() => {
      if (Notification.permission === 'granted') {
        new Notification('LangFlow', {
          body: 'Time for your 2-hour review! 🔥',
          icon: '/favicon.ico',
        })
      }
    }, 2 * 60 * 60 * 1000)
  }

  return (
    <div className="flex flex-col gap-5 max-w-md mx-auto">
      <h2 className="text-xl font-bold text-white">{t('settingsTitle')}</h2>

      {/* UI Language */}
      <Section icon={<Globe className="w-4 h-4" />} label={t('language')}>
        <div className="flex gap-2">
          {(['en', 'ar'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => handleLanguage(lang)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                settings.uiLanguage === lang
                  ? 'bg-[#e8533a] text-white'
                  : 'bg-[#0f0f14] text-gray-400 hover:bg-[#1a1a24]'
              }`}
            >
              {lang === 'en' ? '🇺🇸 English' : '🇸🇦 العربية'}
            </button>
          ))}
        </div>
      </Section>

      {/* Default card language */}
      <Section icon={<Languages className="w-4 h-4" />} label={t('cardLanguage')}>
        <div className="flex gap-2">
          {(['en', 'ar'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => updateSettings({ defaultCardLanguage: lang })}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                settings.defaultCardLanguage === lang
                  ? 'bg-blue-700 text-white'
                  : 'bg-[#0f0f14] text-gray-400 hover:bg-[#1a1a24]'
              }`}
            >
              {lang === 'en' ? t('english') : t('arabic')}
            </button>
          ))}
        </div>
      </Section>

      <Section icon={<SlidersHorizontal className="w-4 h-4" />} label={t('dailyNewCardsLimit')}>
        <DailyNewCardsLimitControl />
      </Section>

      <Section icon={<FolderOpen className="w-4 h-4" />} label={t('mediaFolderPath')}>
        <p className="text-xs text-gray-500">{t('mediaFolderPathDesc')}</p>
        <textarea
          value={settings.mediaFolderPath ?? ''}
          onChange={(e) => updateSettings({ mediaFolderPath: e.target.value })}
          rows={3}
          spellCheck={false}
          placeholder={t('mediaFolderPathPlaceholder')}
          className="w-full bg-[#0f0f14] border border-white/10 rounded-lg px-3 py-2 text-sm text-white font-mono placeholder:text-gray-600 resize-y min-h-[4.5rem]"
        />
      </Section>

      {/* Notifications */}
      <Section
        icon={settings.notificationsEnabled ? <Bell className="w-4 h-4 text-[#e8533a]" /> : <BellOff className="w-4 h-4" />}
        label={t('notifications')}
      >
        <button
          onClick={handleNotifications}
          className={`w-full py-2.5 rounded-lg text-sm font-medium transition-all ${
            settings.notificationsEnabled
              ? 'bg-[#e8533a]/20 border border-[#e8533a]/40 text-[#e8533a]'
              : 'bg-[#0f0f14] border border-white/10 text-gray-400 hover:border-white/20'
          }`}
        >
          {settings.notificationsEnabled ? t('notificationsEnabled') : t('enableNotifications')}
        </button>
      </Section>
    </div>
  )
}

function Section({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-[#1a1a24] rounded-xl border border-white/5 p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2 text-gray-300 text-sm font-semibold">
        <span className="text-gray-500">{icon}</span>
        {label}
      </div>
      {children}
    </div>
  )
}
