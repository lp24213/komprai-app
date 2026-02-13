"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Star } from "lucide-react"
import { useState, useEffect } from "react"
import { api } from "@/lib/api"
import Image from "next/image"

export function FeaturedStores() {
  const [stores, setStores] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStores()
  }, [])

  const loadStores = async () => {
    try {
      const data = await api.getVendors({ limit: 6 })
      setStores(data.data.vendors || [])
    } catch (error) {
      console.error('Error loading stores:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          className="flex justify-between items-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-neon">Lojas em Destaque</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Os melhores parceiros perto de você
            </p>
          </div>
          <Link href="/lojas">
            <Button variant="outline" className="hidden md:flex border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground hover:glow-effect">
              Ver todas
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </motion.div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : stores.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stores.map((store, index) => (
              <motion.div
                key={store.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={`/lojas/${store.id}`}>
                  <div className="bg-card border border-border rounded-2xl overflow-hidden card-hover cursor-pointer group">
                    <div className="relative h-48 bg-secondary">
                      {store.logo_url ? (
                        <Image
                          src={store.logo_url}
                          alt={store.store_name}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-300"
                          unoptimized
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-4xl font-bold text-primary">
                          {store.store_name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors">
                        {store.store_name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {store.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm">4.5</span>
                        <span className="text-sm text-muted-foreground">• 30-45 min</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            Em breve lojas parceiras!
          </div>
        )}
      </div>
    </section>
  )
}
