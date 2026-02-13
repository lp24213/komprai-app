"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { api } from "@/lib/api"
import { Loader2, User, MapPin, Package, LogOut, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default function PerfilPage() {
  const [user, setUser] = useState(null)
  const [addresses, setAddresses] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        window.location.href = '/login'
        return
      }

      const [userData, addressesData, ordersData] = await Promise.all([
        api.getMe(),
        api.getAddresses(),
        api.getOrders(),
      ])

      setUser(userData.data.user)
      setAddresses(addressesData.data.addresses || [])
      setOrders(ordersData.data.orders || [])
    } catch (error) {
      console.error('Error loading profile:', error)
      if (error.message.includes('401') || error.message.includes('token')) {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/'
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold gradient-neon">Meu Perfil</h1>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Sair
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* User Info */}
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Informações Pessoais
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Nome</p>
                  <p className="font-semibold">{user?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-semibold">{user?.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Telefone</p>
                  <p className="font-semibold">{user?.phone}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Addresses */}
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Endereços
                </div>
                <Button variant="ghost" size="sm" className="rounded-full">
                  <Plus className="h-4 w-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {addresses.length > 0 ? (
                <div className="space-y-3">
                  {addresses.slice(0, 3).map(addr => (
                    <div key={addr.id} className="p-3 bg-secondary/50 rounded-xl">
                      <p className="font-semibold text-sm">{addr.label || 'Endereço'}</p>
                      <p className="text-xs text-muted-foreground">
                        {addr.street}, {addr.number} - {addr.city}, {addr.state}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Nenhum endereço cadastrado</p>
              )}
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Pedidos Recentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length > 0 ? (
                <div className="space-y-3">
                  {orders.slice(0, 3).map(order => (
                    <Link key={order.id} href={`/pedidos/${order.id}`}>
                      <div className="p-3 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors cursor-pointer">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-semibold text-sm">#{order.id.slice(0, 8)}</p>
                            <p className="text-xs text-muted-foreground capitalize">{order.status}</p>
                          </div>
                          <p className="font-bold text-primary">
                            R$ {parseFloat(order.total_amount).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Nenhum pedido ainda</p>
              )}
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  )
}
