import { motion } from 'framer-motion'
import { Flame } from 'lucide-react'

interface StreakFlameProps {
  streak: number
}

export function StreakFlame({ streak }: StreakFlameProps) {
  const isActive = streak > 0

  return (
    <div className="flex items-center gap-1.5">
      <motion.div
        animate={
          isActive
            ? {
                scale: [1, 1.15, 1, 1.1, 1],
                rotate: [-3, 3, -3, 3, 0],
              }
            : { scale: 1 }
        }
        transition={
          isActive
            ? { duration: 2, repeat: Infinity, ease: 'easeInOut' }
            : {}
        }
      >
        <Flame
          className={`w-5 h-5 transition-colors ${
            isActive ? 'text-[#e8533a] drop-shadow-[0_0_6px_#e8533a]' : 'text-gray-600'
          }`}
        />
      </motion.div>
      <span className={`font-bold text-sm ${isActive ? 'text-[#e8533a]' : 'text-gray-500'}`}>
        {streak}
      </span>
    </div>
  )
}
