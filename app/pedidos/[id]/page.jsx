"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { api } from "@/lib/api"
import { Loader2, Package, MapPin, CreditCard, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"

// Página de detalhes do pedido
export default function PedidoDetalhePage({ params }) {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOrder()
  }, [params.id])

  const loadOrder = async () => {
    try {
      const data = await api.getOrder(params.id)
      setOrder(data.data.order)
    } catch (error) {
      console.error('Error loading order:', error)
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

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Pedido não encontrado</h1>
        <Button variant="neon" onClick={() => window.history.back()}>Voltar</Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <h1 className="text-4xl font-bold mb-8 gradient-neon">
          Pedido #{order.id.slice(0, 8)}
        </h1>

        <div className="space-y-6">
          {/* Status */}
          <div className="bg-card border border-primary/20 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Package className="h-6 w-6 text-primary" />
              <h2 className="text-xl font-bold">Status do Pedido</h2>
            </div>
            <p className="text-2xl font-bold text-primary capitalize">{order.status}</p>
            <p className="text-sm text-muted-foreground mt-2">
              Realizado em {new Date(order.created_at).toLocaleString('pt-BR')}
            </p>
          </div>

          {/* Items */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-4">Itens do Pedido</h2>
            <div className="space-y-3">
              {order.items?.map(item => (
                <div key={item.id} className="flex justify-between">
                  <span>{item.quantity}x {item.product_name}</span>
                  <span className="font-semibold">R$ {parseFloat(item.total_price).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t border-border pt-3 flex justify-between text-xl">
                <span className="font-bold">Total</span>
                <span className="font-bold text-primary">R$ {parseFloat(order.total_amount).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Address */}
          {order.delivery_address && (
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <MapPin className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold">Endereço de Entrega</h2>
              </div>
              <p>{order.delivery_address.street}, {order.delivery_address.number}</p>
              <p>{order.delivery_address.neighborhood}</p>
              <p>{order.delivery_address.city}, {order.delivery_address.state}</p>
              <p>CEP: {order.delivery_address.zip_code}</p>
            </div>
          )}

          {/* Payment */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <CreditCard className="h-6 w-6 text-primary" />
              <h2 className="text-xl font-bold">Pagamento</h2>
            </div>
            <p className="capitalize">{order.payment_method?.replace('_', ' ')}</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
