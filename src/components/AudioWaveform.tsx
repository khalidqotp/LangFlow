import { motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'

interface AudioWaveformProps {
  isPlaying: boolean
  onToggle: () => void
}

export function AudioWaveform({ isPlaying, onToggle }: AudioWaveformProps) {
  const bars = [0.6, 1.0, 0.75, 0.9, 0.5]

  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#1a1a24] border border-[#e8533a]/30 hover:border-[#e8533a] transition-colors"
      aria-label={isPlaying ? 'Stop audio' : 'Play audio'}
    >
      {isPlaying ? (
        <VolumeX className="w-4 h-4 text-[#e8533a]" />
      ) : (
        <Volume2 className="w-4 h-4 text-[#e8533a]" />
      )}
      <div className="flex items-end gap-[2px] h-5">
        {bars.map((height, i) => (
          <motion.div
            key={i}
            className="w-[3px] rounded-full bg-[#e8533a]"
            style={{ height: isPlaying ? undefined : `${height * 10}px` }}
            animate={
              isPlaying
                ? {
                    scaleY: [height, 1.5, 0.3, 1.2, height],
                    height: undefined,
                  }
                : { scaleY: 1 }
            }
            initial={{ height: `${height * 10}px` }}
            transition={
              isPlaying
                ? {
                    duration: 0.6 + i * 0.08,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: i * 0.07,
                  }
                : { duration: 0.2 }
            }
          />
        ))}
      </div>
    </button>
  )
}
