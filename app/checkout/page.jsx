"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { api } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, CreditCard, Loader2 } from "lucide-react"

export default function CheckoutPage() {
  const [cart, setCart] = useState([])
  const [addresses, setAddresses] = useState([])
  const [selectedAddress, setSelectedAddress] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('credit_card')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]')
    setCart(savedCart)
    
    try {
      const data = await api.getAddresses()
      setAddresses(data.data.addresses || [])
      const defaultAddr = data.data.addresses?.find(a => a.is_default)
      if (defaultAddr) setSelectedAddress(defaultAddr.id)
    } catch (error) {
      console.error('Error loading addresses:', error)
    }
  }

  const handleCheckout = async () => {
    if (!selectedAddress) {
      alert('Selecione um endereço de entrega')
      return
    }

    setLoading(true)
    try {
      const orderData = {
        vendor_id: cart[0]?.vendor_id || 1,
        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
        delivery_address_id: selectedAddress,
        payment_method: paymentMethod,
      }

      await api.createOrder(orderData)
      localStorage.removeItem('cart')
      alert('Pedido realizado com sucesso!')
      window.location.href = '/pedidos'
    } catch (error) {
      alert('Erro ao finalizar pedido: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const total = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0)

  return (
    <div className="container mx-auto px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold mb-8 gradient-neon">Finalizar Pedido</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Address */}
            <Card className="border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Endereço de Entrega
                </CardTitle>
              </CardHeader>
              <CardContent>
                {addresses.length > 0 ? (
                  <div className="space-y-3">
                    {addresses.map(addr => (
                      <div
                        key={addr.id}
                        onClick={() => setSelectedAddress(addr.id)}
                        className={`p-4 border rounded-xl cursor-pointer transition-all ${
                          selectedAddress === addr.id
                            ? 'border-primary bg-primary/10'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <p className="font-semibold">{addr.label || 'Endereço'}</p>
                        <p className="text-sm text-muted-foreground">
                          {addr.street}, {addr.number} - {addr.neighborhood}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {addr.city}, {addr.state} - {addr.zip_code}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Nenhum endereço cadastrado</p>
                )}
              </CardContent>
            </Card>

            {/* Payment */}
            <Card className="border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  Forma de Pagamento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { value: 'credit_card', label: 'Cartão de Crédito' },
                    { value: 'debit_card', label: 'Cartão de Débito' },
                    { value: 'pix', label: 'PIX' },
                    { value: 'cash', label: 'Dinheiro' },
                  ].map(method => (
                    <div
                      key={method.value}
                      onClick={() => setPaymentMethod(method.value)}
                      className={`p-4 border rounded-xl cursor-pointer transition-all ${
                        paymentMethod === method.value
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <p className="font-semibold">{method.label}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <Card className="border-primary/20 sticky top-24">
              <CardHeader>
                <CardTitle>Resumo do Pedido</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6">
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>{item.quantity}x {item.name}</span>
                      <span>R$ {(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="border-t border-border pt-3 flex justify-between text-xl">
                    <span className="font-bold">Total</span>
                    <span className="font-bold text-primary">R$ {total.toFixed(2)}</span>
                  </div>
                </div>
                <Button
                  variant="neon"
                  size="lg"
                  className="w-full"
                  onClick={handleCheckout}
                  disabled={loading || !selectedAddress}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Finalizando...
                    </>
                  ) : (
                    'Confirmar Pedido'
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
