"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { api } from "@/lib/api"
import { Loader2, Package, Clock, CheckCircle, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

const statusConfig = {
  pending: { label: 'Pendente', icon: Clock, color: 'text-yellow-500' },
  confirmed: { label: 'Confirmado', icon: CheckCircle, color: 'text-blue-500' },
  preparing: { label: 'Preparando', icon: Package, color: 'text-orange-500' },
  ready: { label: 'Pronto', icon: CheckCircle, color: 'text-green-500' },
  delivering: { label: 'Em entrega', icon: Package, color: 'text-purple-500' },
  delivered: { label: 'Entregue', icon: CheckCircle, color: 'text-green-600' },
  cancelled: { label: 'Cancelado', icon: XCircle, color: 'text-red-500' },
}

export default function PedidosPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    try {
      const data = await api.getOrders()
      setOrders(data.data.orders || [])
    } catch (error) {
      console.error('Error loading orders:', error)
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

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 flex flex-col items-center justify-center min-h-screen">
        <Package className="h-24 w-24 text-muted-foreground mb-6" />
        <h1 className="text-3xl font-bold mb-4">Nenhum pedido ainda</h1>
        <p className="text-muted-foreground mb-8">Faça seu primeiro pedido!</p>
        <Link href="/">
          <Button variant="neon" size="lg">Explorar Produtos</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold mb-8 gradient-neon">Meus Pedidos</h1>

        <div className="space-y-4">
          {orders.map((order) => {
            const status = statusConfig[order.status] || statusConfig.pending
            const StatusIcon = status.icon

            return (
              <Link key={order.id} href={`/pedidos/${order.id}`}>
                <div className="bg-card border border-border rounded-2xl p-6 card-hover cursor-pointer">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Pedido #{order.id.slice(0, 8)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className={`flex items-center gap-2 ${status.color}`}>
                      <StatusIcon className="h-5 w-5" />
                      <span className="font-semibold">{status.label}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-muted-foreground">
                      {order.items?.length || 0} {order.items?.length === 1 ? 'item' : 'itens'}
                    </p>
                    <p className="text-2xl font-bold text-primary">
                      R$ {parseFloat(order.total_amount).toFixed(2)}
                    </p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
