"use client"

import { useEffect, useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"

export function ParallaxBackground() {
  const containerRef = useRef(null)
  const { scrollY } = useScroll()
  
  const y = useTransform(scrollY, [0, 1000], [0, -200])
  const opacity = useTransform(scrollY, [0, 500], [0.4, 0.1])
  const scale = useTransform(scrollY, [0, 1000], [1, 1.3])
  
  return (
    <div 
      ref={containerRef}
      className="absolute inset-0 -z-10 overflow-hidden pointer-events-none"
    >
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-background" />
      
      {/* Animated hamburger */}
      <motion.div
        style={{ y, opacity, scale }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <motion.div
          animate={{
            rotate: [0, 5, -5, 0],
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="relative w-[600px] h-[600px] md:w-[900px] md:h-[900px]"
        >
          {/* Hamburger SVG com cores vibrantes */}
          <svg
            viewBox="0 0 400 400"
            className="w-full h-full"
            style={{ filter: "drop-shadow(0 30px 60px rgba(255, 195, 0, 0.3))" }}
          >
            {/* Pão superior */}
            <motion.ellipse
              cx="200"
              cy="100"
              rx="180"
              ry="50"
              fill="url(#topBun)"
              animate={{ ry: [50, 52, 50] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            
            {/* Alface */}
            <motion.path
              d="M 50 150 Q 100 130, 150 150 T 250 150 T 350 150"
              fill="#10B981"
              opacity="0.9"
              animate={{ d: [
                "M 50 150 Q 100 130, 150 150 T 250 150 T 350 150",
                "M 50 150 Q 100 135, 150 150 T 250 150 T 350 150",
                "M 50 150 Q 100 130, 150 150 T 250 150 T 350 150"
              ]}}
              transition={{ duration: 4, repeat: Infinity }}
            />
            
            {/* Tomates */}
            <motion.circle 
              cx="150" 
              cy="180" 
              r="25" 
              fill="#EF4444" 
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.circle 
              cx="250" 
              cy="180" 
              r="25" 
              fill="#DC2626"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
            />
            
            {/* Queijo derretido */}
            <motion.path
              d="M 80 200 L 320 200 L 310 215 L 90 215 Z"
              fill="#FBBF24"
              opacity="0.95"
              animate={{ 
                d: [
                  "M 80 200 L 320 200 L 310 215 L 90 215 Z",
                  "M 80 200 L 320 200 L 315 218 L 85 218 Z",
                  "M 80 200 L 320 200 L 310 215 L 90 215 Z"
                ]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            
            {/* Carne suculenta */}
            <motion.ellipse
              cx="200"
              cy="240"
              rx="160"
              ry="35"
              fill="url(#meat)"
              animate={{ ry: [35, 37, 35] }}
              transition={{ duration: 2.5, repeat: Infinity }}
            />
            
            {/* Pão inferior */}
            <ellipse
              cx="200"
              cy="290"
              rx="180"
              ry="50"
              fill="url(#bottomBun)"
            />
            
            {/* Gergelim animado */}
            {[120, 150, 180, 220, 250, 280].map((x, i) => (
              <motion.circle
                key={i}
                cx={x}
                cy={95 + Math.sin(i) * 3}
                r="3"
                fill="#FFF"
                opacity="0.9"
                animate={{ 
                  y: [0, -2, 0],
                  opacity: [0.9, 1, 0.9]
                }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity,
                  delay: i * 0.2
                }}
              />
            ))}
            
            {/* Gradientes */}
            <defs>
              <radialGradient id="topBun">
                <stop offset="0%" stopColor="#FCD34D" />
                <stop offset="100%" stopColor="#F59E0B" />
              </radialGradient>
              <radialGradient id="bottomBun">
                <stop offset="0%" stopColor="#FCD34D" />
                <stop offset="100%" stopColor="#D97706" />
              </radialGradient>
              <radialGradient id="meat">
                <stop offset="0%" stopColor="#92400E" />
                <stop offset="50%" stopColor="#78350F" />
                <stop offset="100%" stopColor="#451A03" />
              </radialGradient>
            </defs>
          </svg>
        </motion.div>
      </motion.div>
      
      {/* Overlay sutil */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-background/80" />
    </div>
  )
}
