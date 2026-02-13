"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { MapPin, X, Loader2, Navigation } from "lucide-react"
import { api } from "@/lib/api"

export function LocationSelector() {
  const [isOpen, setIsOpen] = useState(false)
  const [location, setLocation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Carregar localização salva
    const savedLocation = localStorage.getItem('user-location')
    if (savedLocation) {
      setLocation(JSON.parse(savedLocation))
    } else {
      // Detectar automaticamente via IP
      detectLocationFromIP()
    }
  }, [])

  const detectLocationFromIP = async () => {
    try {
      const ipLocation = await api.getLocationFromIP()
      if (ipLocation) {
        const locationData = {
          city: ipLocation.city,
          state: ipLocation.state,
          coords: {
            latitude: ipLocation.latitude,
            longitude: ipLocation.longitude,
          },
        }
        setLocation(locationData)
        localStorage.setItem('user-location', JSON.stringify(locationData))
      }
    } catch (err) {
      console.error('IP detection failed:', err)
    }
  }

  const detectLocation = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const coords = await api.getUserLocation()
      const address = await api.getAddressFromCoords(coords.latitude, coords.longitude)
      
      const locationData = {
        city: address?.city || 'Sua cidade',
        state: address?.state || 'SP',
        coords,
      }
      
      setLocation(locationData)
      localStorage.setItem('user-location', JSON.stringify(locationData))
      setIsOpen(false)
    } catch (err) {
      setError('Não foi possível detectar sua localização. Por favor, permita o acesso.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="relative h-12 w-12 rounded-full"
        onClick={() => setIsOpen(true)}
      >
        <MapPin className="h-5 w-5" />
        <span className="absolute -top-1 -right-1 h-5 w-5 bg-primary rounded-full text-[10px] font-bold text-primary-foreground flex items-center justify-center">
          {location?.state || 'BR'}
        </span>
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md bg-card border border-primary/20 rounded-3xl shadow-2xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <MapPin className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl">Sua Localização</h3>
                    <p className="text-sm text-muted-foreground">
                      {location ? `${location.city}, ${location.state}` : 'Não detectada'}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-xl text-sm text-destructive">
                  {error}
                </div>
              )}

              <Button
                variant="neon"
                className="w-full"
                onClick={detectLocation}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Detectando...
                  </>
                ) : (
                  <>
                    <Navigation className="h-4 w-4 mr-2" />
                    Detectar Localização Automaticamente
                  </>
                )}
              </Button>

              <p className="text-xs text-muted-foreground text-center mt-4">
                Usamos sua localização para mostrar lojas e produtos próximos a você
              </p>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
