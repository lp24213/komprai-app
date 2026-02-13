"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { api } from "@/lib/api"
import { Loader2, Star, Clock, MapPin, Phone, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"

// Página de detalhes da loja
export default function LojaDetalhePage({ params }) {
  const [vendor, setVendor] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [params.id])

  const loadData = async () => {
    try {
      const [vendorData, productsData] = await Promise.all([
        api.getVendor(params.id),
        api.getProducts({ vendor: params.id }),
      ])
      setVendor(vendorData.data.vendor)
      setProducts(productsData.data.products || [])
    } catch (error) {
      console.error('Error loading vendor:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }

  if (!vendor) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Loja não encontrada</h1>
        <Button variant="neon" onClick={() => window.history.back()}>
          Voltar
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="bg-card border border-border rounded-2xl p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="relative h-32 w-32 rounded-2xl overflow-hidden bg-secondary flex-shrink-0">
              {vendor.logo_url ? (
                <Image src={vendor.logo_url} alt={vendor.store_name} fill className="object-cover" unoptimized />
              ) : (
                <div className="flex items-center justify-center h-full text-4xl font-bold text-primary">
                  {vendor.store_name.charAt(0)}
                </div>
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{vendor.store_name}</h1>
              <p className="text-muted-foreground mb-4">{vendor.description}</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                  <span>4.5 (120 avaliações)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>30-45 min</span>
                </div>
                {vendor.address && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{vendor.address}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Products */}
        <h2 className="text-2xl font-bold mb-6">Produtos</h2>
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-card border border-border rounded-2xl overflow-hidden card-hover">
                <div className="relative h-48 bg-secondary">
                  {product.image_url && (
                    <Image src={product.image_url} alt={product.name} fill className="object-cover" unoptimized />
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-2">{product.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-primary">
                      R$ {parseFloat(product.price).toFixed(2)}
                    </span>
                    <Button variant="neon" size="sm">Adicionar</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-muted-foreground">Nenhum produto disponível</p>
          </div>
        )}
      </motion.div>
    </div>
   )
 }
