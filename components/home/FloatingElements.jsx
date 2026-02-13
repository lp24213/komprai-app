"use client"

import { motion } from "framer-motion"
import { ShoppingBag, Zap, Truck, Clock, Star, Heart, Gift } from "lucide-react"

const icons = [
  { Icon: ShoppingBag, color: "text-blue-400" },
  { Icon: Zap, color: "text-yellow-400" },
  { Icon: Truck, color: "text-green-400" },
  { Icon: Clock, color: "text-purple-400" },
  { Icon: Star, color: "text-pink-400" },
  { Icon: Heart, color: "text-red-400" },
  { Icon: Gift, color: "text-orange-400" },
]

export function FloatingElements() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {icons.map((item, index) => {
        const { Icon, color } = item
        const randomX = Math.random() * 100
        const randomDelay = Math.random() * 2
        const randomDuration = 3 + Math.random() * 2

        return (
          <motion.div
            key={index}
            className={`absolute ${color}`}
            style={{
              left: `${randomX}%`,
              top: `${20 + Math.random() * 60}%`,
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 0.6, 0],
              scale: [0, 1, 0],
              y: [-20, -80, -20],
              rotate: [0, 360],
            }}
            transition={{
              duration: randomDuration,
              repeat: Infinity,
              delay: randomDelay,
              ease: "easeInOut",
            }}
          >
            <Icon className="h-8 w-8" />
          </motion.div>
        )
      })}

      {/* Floating circles */}
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={`circle-${i}`}
          className="absolute rounded-full bg-primary/10"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: `${20 + Math.random() * 60}px`,
            height: `${20 + Math.random() * 60}px`,
          }}
          animate={{
            y: [0, -50, 0],
            x: [0, Math.random() * 30 - 15, 0],
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{
            duration: 4 + Math.random() * 3,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}
    </div>
  )
}
