"use client"

import { motion } from "framer-motion"
import { Search, ShoppingCart, Truck, Smile } from "lucide-react"

const steps = [
  {
    icon: Search,
    title: "1. Busque",
    description: "Encontre o que você precisa entre milhares de produtos e lojas.",
  },
  {
    icon: ShoppingCart,
    title: "2. Adicione ao carrinho",
    description: "Selecione seus itens favoritos e personalize seu pedido.",
  },
  {
    icon: Truck,
    title: "3. Receba em casa",
    description: "Acompanhe seu pedido em tempo real e receba rapidamente.",
  },
  {
    icon: Smile,
    title: "4. Aproveite",
    description: "Desfrute dos seus produtos com a melhor qualidade garantida.",
  },
]

export function HowItWorks() {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Como <span className="gradient-neon">Funciona</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Simples, rápido e fácil
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              className="relative"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <div className="bg-card border border-border rounded-2xl p-6 text-center card-hover">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
                  <step.icon className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                  <div className="w-8 h-0.5 bg-primary/30"></div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
