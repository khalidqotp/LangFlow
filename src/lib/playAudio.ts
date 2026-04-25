import { convertFileSrc, isTauri } from '@tauri-apps/api/core'
import type { Card } from '@/store/srsStore'

let htmlAudio: HTMLAudioElement | null = null

/** Join collection.media folder path with a filename (Windows or POSIX). */
export function joinMediaPath(folder: string, filename: string): string {
  const f = folder.trim().replace(/[/\\]+$/, '')
  const name = filename.trim().replace(/^[/\\]+/, '')
  if (!f) return name
  const winStyle = /^[a-zA-Z]:[\\/]/.test(f) || (f.includes('\\') && !f.startsWith('//'))
  if (winStyle) {
    return `${f.replace(/\\+$/, '')}\\${name}`.replace(/\\\\+/g, '\\')
  }
  return `${f.replace(/\/+$/, '')}/${name}`
}

/** BCP-47 for speech: Japanese, Arabic, else English (per product + Tauri prep spec). */
export function speechLocaleForText(text: string): string {
  if (/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/.test(text)) return 'ja-JP'
  if (/[؀-ۿ]/.test(text)) return 'ar-SA'
  return 'en-US'
}

export function stopAudioPlayback(): void {
  if (htmlAudio) {
    htmlAudio.pause()
    htmlAudio.removeAttribute('src')
    htmlAudio.load()
    htmlAudio = null
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel()
  }
}

export type PlayAudioOptions = {
  card: Card
  mediaFolderPath: string
  /** Text for Web Speech when file playback is skipped or fails. */
  speechText: string
  onPlayingChange: (playing: boolean) => void
}

/**
 * Prefer local file (Tauri + convertFileSrc, or HTML5 Audio when URL is loadable).
 * Falls back to Web Speech API using {@link speechLocaleForText}.
 */
export function playAudio({ card, mediaFolderPath, speechText, onPlayingChange }: PlayAudioOptions): void {
  stopAudioPlayback()

  const trimmedText = speechText.trim()
  if (!trimmedText) {
    onPlayingChange(false)
    return
  }

  onPlayingChange(true)

  const rawName = card.audioFilename ?? (card as Card & { audioFile?: string }).audioFile
  const filename = rawName?.trim()
  const folder = mediaFolderPath.trim()

  const speakFallback = () => {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
    if (!synth) {
      onPlayingChange(false)
      return
    }
    const utter = new SpeechSynthesisUtterance(trimmedText)
    utter.lang = speechLocaleForText(trimmedText)
    utter.onend = () => onPlayingChange(false)
    utter.onerror = () => onPlayingChange(false)
    synth.speak(utter)
  }

  if (!filename || !folder) {
    speakFallback()
    return
  }

  const absPath = joinMediaPath(folder, filename)

  if (isTauri()) {
    try {
      const src = convertFileSrc(absPath)
      const audio = new Audio(src)
      htmlAudio = audio
      audio.onended = () => {
        htmlAudio = null
        onPlayingChange(false)
      }
      audio.onerror = () => {
        htmlAudio = null
        speakFallback()
      }
      void audio.play().catch(() => {
        htmlAudio = null
        speakFallback()
      })
      return
    } catch {
      speakFallback()
      return
    }
  }

  // Browser: local paths are blocked from http(s) pages — use speech unless a http(s) base URL was pasted.
  if (/^https?:\/\//i.test(folder)) {
    const base = folder.endsWith('/') ? folder : `${folder}/`
    let url: string
    try {
      url = new URL(filename, base).href
    } catch {
      speakFallback()
      return
    }
    const audio = new Audio(url)
    htmlAudio = audio
    audio.onended = () => {
      htmlAudio = null
      onPlayingChange(false)
    }
    audio.onerror = () => {
      htmlAudio = null
      speakFallback()
    }
    void audio.play().catch(() => {
      htmlAudio = null
      speakFallback()
    })
    return
  }

  speakFallback()
}
