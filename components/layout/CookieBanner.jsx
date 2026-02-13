"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

export function CookieBanner() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const accepted = localStorage.getItem("cookies-accepted")
    if (!accepted) {
      setTimeout(() => setIsVisible(true), 2000)
    }
  }, [])

  const acceptCookies = () => {
    localStorage.setItem("cookies-accepted", "true")
    setIsVisible(false)
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50 bg-card border border-primary/20 rounded-2xl shadow-2xl p-6"
        >
          <button
            onClick={() => setIsVisible(false)}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
          <h3 className="font-semibold mb-2">🍪 Cookies</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Usamos cookies para melhorar sua experiência. Ao continuar navegando, você concorda com nossa política de cookies.
          </p>
          <div className="flex gap-2">
            <Button onClick={acceptCookies} variant="neon" size="sm" className="flex-1">
              Aceitar
            </Button>
            <Button onClick={() => setIsVisible(false)} variant="outline" size="sm">
              Recusar
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
