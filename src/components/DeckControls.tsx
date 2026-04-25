import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { useSRSStore } from '@/store/srsStore'

const CREATE_VALUE = '__create_new__'

type DeckPickerProps = {
  value: string
  onChange: (deckId: string) => void
  disabled?: boolean
}

/** Deck select + inline “create new deck” for import / add-card flows. */
export function DeckPickerWithCreate({ value, onChange, disabled }: DeckPickerProps) {
  const { t } = useTranslation()
  const decks = useSRSStore((s) => s.decks)
  const addDeck = useSRSStore((s) => s.addDeck)
  const [newName, setNewName] = useState('')
  const [showCreate, setShowCreate] = useState(false)

  const handleSelect = (v: string) => {
    if (v === CREATE_VALUE) {
      setShowCreate(true)
      return
    }
    setShowCreate(false)
    onChange(v)
  }

  const handleCreate = () => {
    const id = addDeck(newName || t('untitledDeck'))
    setNewName('')
    setShowCreate(false)
    onChange(id)
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
        {t('deckForCards')}
      </label>
      <select
        disabled={disabled}
        value={showCreate ? CREATE_VALUE : value}
        onChange={(e) => handleSelect(e.target.value)}
        className="w-full bg-[#0f0f14] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white"
      >
        {decks.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
        <option value={CREATE_VALUE}>{t('createNewDeck')}</option>
      </select>
      {showCreate && (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2 items-center">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t('newDeckNamePlaceholder')}
              className="flex-1 min-w-0 bg-[#0f0f14] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-gray-600"
            />
            <button
              type="button"
              onClick={handleCreate}
              className="shrink-0 flex items-center gap-1 px-3 py-2 rounded-lg bg-[#e8533a] text-white text-sm font-medium hover:bg-[#d44530]"
            >
              <Plus className="w-4 h-4" />
              {t('createDeck')}
            </button>
          </div>
          <button
            type="button"
            className="text-xs text-gray-500 hover:text-gray-300 self-start"
            onClick={() => {
              setShowCreate(false)
              setNewName('')
            }}
          >
            {t('cancel')}
          </button>
        </div>
      )}
    </div>
  )
}

type DeckFilterProps = {
  value: 'all' | string
  onChange: (deckId: 'all' | string) => void
}

export function DeckFilterSelect({ value, onChange }: DeckFilterProps) {
  const { t } = useTranslation()
  const decks = useSRSStore((s) => s.decks)

  return (
    <div className="flex flex-col gap-1 min-w-0">
      <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
        {t('filterByDeck')}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value === 'all' ? 'all' : e.target.value)}
        className="w-full max-w-xs bg-[#0f0f14] border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
      >
        <option value="all">{t('allDecks')}</option>
        {decks.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>
    </div>
  )
}
