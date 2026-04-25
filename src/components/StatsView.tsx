import { useTranslation } from 'react-i18next'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useSRSStore } from '@/store/srsStore'
import { format, subDays } from 'date-fns'
import { StreakFlame } from './StreakFlame'

export function StatsView() {
  const { t } = useTranslation()
  const { studyHistory, streak, cards, todayCount } = useSRSStore()

  // Build 7-day chart data
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i)
    const key = format(d, 'yyyy-MM-dd')
    const entry = studyHistory.find((h) => h.date === key)
    return {
      day: format(d, 'EEE'),
      count: entry?.count ?? 0,
      isToday: i === 6,
    }
  })

  const fsrsCount = cards.filter((c) => c.phase === 'fsrs').length
  const massedCount = cards.filter((c) => c.phase === 'massed').length

  return (
    <div className="flex flex-col gap-6">
      {/* Top stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label={t('streak')} value={<StreakFlame streak={streak} />} />
        <StatCard label={t('studied')} value={<span className="text-[#e8533a] font-bold text-2xl">{todayCount}</span>} />
        <StatCard label={t('totalCards')} value={<span className="text-blue-400 font-bold text-2xl">{cards.length}</span>} />
        <StatCard label={t('fsrsPhase')} value={<span className="text-emerald-400 font-bold text-2xl">{fsrsCount}</span>} />
      </div>

      {/* 7-day bar chart */}
      <div className="bg-[#1a1a24] rounded-2xl border border-white/5 p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-4">{t('studyProgress')}</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} barSize={28}>
            <XAxis
              dataKey="day"
              stroke="#444"
              tick={{ fill: '#666', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{ background: '#0f0f14', border: '1px solid #333', borderRadius: 8, color: '#fff' }}
              cursor={{ fill: 'rgba(232,83,58,0.07)' }}
              labelFormatter={(l) => l}
              formatter={(v) => [typeof v === 'number' ? v : 0, t('cardsStudied')]}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.isToday ? '#e8533a' : '#2a2a38'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Phase breakdown */}
      <div className="bg-[#1a1a24] rounded-2xl border border-white/5 p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-4">Phase Breakdown</h3>
        <div className="flex gap-4">
          <div className="flex-1 flex items-center gap-3 p-3 rounded-xl bg-[#0f0f14]">
            <div className="w-3 h-3 rounded-full bg-amber-400" />
            <div>
              <p className="text-white font-bold">{massedCount}</p>
              <p className="text-xs text-gray-500">{t('massedPhase')}</p>
            </div>
          </div>
          <div className="flex-1 flex items-center gap-3 p-3 rounded-xl bg-[#0f0f14]">
            <div className="w-3 h-3 rounded-full bg-emerald-400" />
            <div>
              <p className="text-white font-bold">{fsrsCount}</p>
              <p className="text-xs text-gray-500">{t('fsrsPhase')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-[#1a1a24] rounded-xl border border-white/5 p-4 flex flex-col items-center gap-2">
      <div>{value}</div>
      <p className="text-xs text-gray-500 text-center">{label}</p>
    </div>
  )
}
