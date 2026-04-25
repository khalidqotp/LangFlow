/**
 * Deck (مجموعة) — persisted in Zustand (`useSRSStore`).
 * Each `Card` in the store carries `deckId` + `deckName` (see `@/store/srsStore`).
 */
export interface Deck {
  id: string
  name: string
  createdAt: number
}
