import { useCallback, useMemo } from 'react'
import { useSRSStore } from '@/store/srsStore'
import type { Card } from '@/store/srsStore'
import { playAudio as playAudioImpl, stopAudioPlayback } from '@/lib/playAudio'

/**
 * Hook wrapper: subscribes to `mediaFolderPath` and exposes {@link playAudioImpl} + stop.
 */
export function usePlayAudio() {
  const mediaFolderPath = useSRSStore((s) => s.settings.mediaFolderPath)

  const play = useCallback(
    (card: Card, speechText: string, onPlayingChange: (playing: boolean) => void) => {
      playAudioImpl({ card, mediaFolderPath, speechText, onPlayingChange })
    },
    [mediaFolderPath]
  )

  return useMemo(
    () => ({
      play,
      stop: stopAudioPlayback,
    }),
    [play]
  )
}
