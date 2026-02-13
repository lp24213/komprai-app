"use client"

import { useEffect, useState } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import Image from "next/image"

const foodImages = [
  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80", // Hamburguer
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80", // Pizza
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80", // Salada
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80", // Sushi
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80", // Comida
  "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80", // Panqueca
]

export function FoodParallax() {
  const { scrollY } = useScroll()
  const [currentIndex, setCurrentIndex] = useState(0)
  
  const y1 = useTransform(scrollY, [0, 1000], [0, -150])
  const y2 = useTransform(scrollY, [0, 1000], [0, -250])
  const y3 = useTransform(scrollY, [0, 1000], [0, -100])
  const opacity = useTransform(scrollY, [0, 300, 600], [0.6, 0.3, 0.1])
  const scale = useTransform(scrollY, [0, 500], [1, 1.2])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % foodImages.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/95 via-background/80 to-background/95 z-10" />
      
      {/* Animated food images */}
      <motion.div 
        style={{ opacity, scale }}
        className="absolute inset-0"
      >
        {/* Main rotating image */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.2, rotate: 10 }}
            transition={{ duration: 1 }}
            className="relative w-[600px] h-[600px] md:w-[800px] md:h-[800px]"
          >
            <div className="absolute inset-0 rounded-full overflow-hidden blur-2xl opacity-40">
              <Image
                src={foodImages[currentIndex]}
                alt="Food"
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          </motion.div>
        </div>

        {/* Floating food items */}
        <motion.div
          style={{ y: y1 }}
          className="absolute top-20 left-10 w-48 h-48 rounded-3xl overflow-hidden opacity-30 blur-sm"
        >
          <Image
            src={foodImages[0]}
            alt="Food 1"
            fill
            className="object-cover"
            unoptimized
          />
        </motion.div>

        <motion.div
          style={{ y: y2 }}
          className="absolute top-40 right-20 w-64 h-64 rounded-3xl overflow-hidden opacity-25 blur-sm"
        >
          <Image
            src={foodImages[1]}
            alt="Food 2"
            fill
            className="object-cover"
            unoptimized
          />
        </motion.div>

        <motion.div
          style={{ y: y3 }}
          className="absolute bottom-32 left-1/4 w-56 h-56 rounded-3xl overflow-hidden opacity-20 blur-sm"
        >
          <Image
            src={foodImages[2]}
            alt="Food 3"
            fill
            className="object-cover"
            unoptimized
          />
        </motion.div>

        <motion.div
          style={{ y: y1 }}
          className="absolute bottom-20 right-1/3 w-52 h-52 rounded-3xl overflow-hidden opacity-25 blur-sm"
        >
          <Image
            src={foodImages[3]}
            alt="Food 4"
            fill
            className="object-cover"
            unoptimized
          />
        </motion.div>
      </motion.div>

      {/* Animated particles */}
      <div className="absolute inset-0 z-5">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-primary/30 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.3, 0.6, 0.3],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Glow effects */}
      <div className="absolute inset-0 z-5">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
          }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-yellow-500/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            delay: 1,
          }}
        />
      </div>
    </div>
  )
}
