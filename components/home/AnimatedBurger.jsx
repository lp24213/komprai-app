"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"

export function AnimatedBurger() {
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  })

  // Transformações baseadas no scroll
  const y = useTransform(scrollYProgress, [0, 1], [0, 500])
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 360])
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.3, 0.8])
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 0.5, 0.2])

  return (
    <div ref={containerRef} className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background/95 z-10" />
      
      {/* Animated Burger */}
      <motion.div
        style={{ y, rotate, scale, opacity }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px]"
      >
        <svg viewBox="0 0 500 500" className="w-full h-full drop-shadow-2xl">
          {/* Pão superior */}
          <motion.ellipse
            cx="250"
            cy="120"
            rx="220"
            ry="60"
            fill="url(#topBun)"
            animate={{
              ry: [60, 65, 60],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          {/* Gergelim animado */}
          {[140, 180, 220, 260, 300, 340].map((x, i) => (
            <motion.circle
              key={i}
              cx={x}
              cy={115 + Math.sin(i) * 5}
              r="4"
              fill="#FFF"
              animate={{
                y: [0, -3, 0],
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}

          {/* Alface ondulante */}
          <motion.path
            d="M 60 180 Q 120 160, 180 180 T 300 180 T 440 180"
            fill="#10B981"
            opacity="0.9"
            animate={{
              d: [
                "M 60 180 Q 120 160, 180 180 T 300 180 T 440 180",
                "M 60 180 Q 120 170, 180 180 T 300 180 T 440 180",
                "M 60 180 Q 120 160, 180 180 T 300 180 T 440 180",
              ]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
            }}
          />
          <motion.path
            d="M 70 195 Q 130 175, 190 195 T 310 195 T 430 195"
            fill="#059669"
            opacity="0.8"
            animate={{
              d: [
                "M 70 195 Q 130 175, 190 195 T 310 195 T 430 195",
                "M 70 195 Q 130 185, 190 195 T 310 195 T 430 195",
                "M 70 195 Q 130 175, 190 195 T 310 195 T 430 195",
              ]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: 0.5,
            }}
          />

          {/* Tomates pulsantes */}
          <motion.circle
            cx="180"
            cy="220"
            r="35"
            fill="#EF4444"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.9, 1, 0.9],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
          />
          <motion.circle
            cx="320"
            cy="220"
            r="35"
            fill="#DC2626"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.9, 1, 0.9],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: 0.5,
            }}
          />
          <motion.circle
            cx="250"
            cy="230"
            r="28"
            fill="#B91C1C"
            animate={{
              scale: [1, 1.08, 1],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              delay: 0.3,
            }}
          />

          {/* Queijo derretendo */}
          <motion.path
            d="M 80 260 L 420 260 L 410 280 L 90 280 Z"
            fill="#FBBF24"
            opacity="0.95"
            animate={{
              d: [
                "M 80 260 L 420 260 L 410 280 L 90 280 Z",
                "M 80 260 L 420 260 L 415 285 L 85 285 Z",
                "M 80 260 L 420 260 L 410 280 L 90 280 Z",
              ]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
            }}
          />
          
          {/* Gotinhas de queijo */}
          {[150, 250, 350].map((x, i) => (
            <motion.ellipse
              key={`drip-${i}`}
              cx={x}
              cy="285"
              rx="8"
              ry="12"
              fill="#F59E0B"
              animate={{
                cy: [285, 295, 285],
                ry: [12, 15, 12],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.4,
              }}
            />
          ))}

          {/* Carne suculenta */}
          <motion.ellipse
            cx="250"
            cy="310"
            rx="200"
            ry="45"
            fill="url(#meat)"
            animate={{
              ry: [45, 48, 45],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
            }}
          />
          
          {/* Marcas de grelha */}
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.rect
              key={`grill-${i}`}
              x={120 + i * 60}
              y="295"
              width="40"
              height="3"
              fill="#451A03"
              opacity="0.6"
              rx="1"
              animate={{
                opacity: [0.6, 0.8, 0.6],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.1,
              }}
            />
          ))}

          {/* Bacon crocante */}
          <motion.path
            d="M 100 340 Q 150 335, 200 340 T 300 340 T 400 340"
            stroke="#DC2626"
            strokeWidth="8"
            fill="none"
            animate={{
              d: [
                "M 100 340 Q 150 335, 200 340 T 300 340 T 400 340",
                "M 100 340 Q 150 338, 200 340 T 300 340 T 400 340",
                "M 100 340 Q 150 335, 200 340 T 300 340 T 400 340",
              ]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
          />

          {/* Pão inferior */}
          <motion.ellipse
            cx="250"
            cy="380"
            rx="220"
            ry="60"
            fill="url(#bottomBun)"
            animate={{
              ry: [60, 62, 60],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: 1,
            }}
          />

          {/* Sombra */}
          <motion.ellipse
            cx="250"
            cy="450"
            rx="180"
            ry="20"
            fill="#000"
            opacity="0.2"
            animate={{
              rx: [180, 200, 180],
              opacity: [0.2, 0.3, 0.2],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
            }}
          />

          {/* Vapor saindo */}
          {[200, 250, 300].map((x, i) => (
            <motion.g key={`steam-${i}`}>
              <motion.path
                d={`M ${x} 100 Q ${x + 10} 80, ${x} 60`}
                stroke="#FFF"
                strokeWidth="3"
                fill="none"
                opacity="0.4"
                animate={{
                  d: [
                    `M ${x} 100 Q ${x + 10} 80, ${x} 60`,
                    `M ${x} 100 Q ${x - 10} 80, ${x} 60`,
                    `M ${x} 100 Q ${x + 10} 80, ${x} 60`,
                  ],
                  opacity: [0, 0.4, 0],
                  y: [0, -20, -40],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 0.5,
                }}
              />
            </motion.g>
          ))}

          {/* Gradientes */}
          <defs>
            <radialGradient id="topBun">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="50%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F59E0B" />
            </radialGradient>
            <radialGradient id="bottomBun">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
            <radialGradient id="meat">
              <stop offset="0%" stopColor="#92400E" />
              <stop offset="40%" stopColor="#78350F" />
              <stop offset="100%" stopColor="#451A03" />
            </radialGradient>
          </defs>
        </svg>
      </motion.div>

      {/* Partículas de tempero */}
      <div className="absolute inset-0">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-yellow-400 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0, 1, 0],
              scale: [0, 1.5, 0],
            }}
            transition={{
              duration: 4 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>
    </div>
  )
}
