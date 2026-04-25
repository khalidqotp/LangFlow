export interface ParsedCard {
  front: string
  back: string
  /** Extracted from `[sound:file.mp3]` on import. */
  audioFilename?: string
}

const SOUND_TAG_RE = /\[sound:(.*?)\]/g

function stripSoundTags(text: string): string {
  return text.replace(SOUND_TAG_RE, '').trim()
}

/** First `[sound:...]` match in the string. */
function extractSoundFilename(text: string): string | undefined {
  SOUND_TAG_RE.lastIndex = 0
  const m = SOUND_TAG_RE.exec(text)
  return m?.[1]?.trim() || undefined
}

export function parseCSV(content: string): ParsedCard[] {
  const lines = content.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'))
  const cards: ParsedCard[] = []

  for (const line of lines) {
    const parts = line.split('\t')
    if (parts.length < 2) {
      const commaParts = line.split(',')
      if (commaParts.length >= 2) {
        const rawFront = commaParts[0].trim()
        const rawBack = commaParts.slice(1).join(',').trim()
        const audioFilename = extractSoundFilename(rawFront) || extractSoundFilename(rawBack)
        cards.push({
          front: stripSoundTags(rawFront),
          back: stripSoundTags(rawBack),
          ...(audioFilename ? { audioFilename } : {}),
        })
      }
      continue
    }

    const rawFront = parts[0].trim()
    const rawBack = parts[1].trim()
    const audioFilename =
      extractSoundFilename(rawFront) || extractSoundFilename(rawBack)

    cards.push({
      front: stripSoundTags(rawFront),
      back: stripSoundTags(rawBack),
      ...(audioFilename ? { audioFilename } : {}),
    })
  }

  return cards
}
