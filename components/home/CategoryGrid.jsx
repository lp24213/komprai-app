"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import {
  ShoppingCart,
  UtensilsCrossed,
  Pill,
  Wine,
  Store,
  Wrench,
  ShoppingBag,
  Hammer,
  Package,
} from "lucide-react"

const categories = [
  { name: "Mercado", icon: ShoppingCart, href: "/categorias/mercado", color: "text-blue-400" },
  { name: "Comida", icon: UtensilsCrossed, href: "/categorias/comida", color: "text-red-400" },
  { name: "Farmácia", icon: Pill, href: "/categorias/farmacia", color: "text-green-400" },
  { name: "Bebidas", icon: Wine, href: "/categorias/bebidas", color: "text-purple-400" },
  { name: "Conveniência", icon: Store, href: "/categorias/conveniencia", color: "text-orange-400" },
  { name: "Autopeças", icon: Wrench, href: "/categorias/autopecas", color: "text-yellow-400" },
  { name: "Acessórios", icon: ShoppingBag, href: "/categorias/acessorios", color: "text-pink-400" },
  { name: "Construção", icon: Hammer, href: "/categorias/construcao", color: "text-gray-400" },
  { name: "Delivery Personalizado", icon: Package, href: "/categorias/personalizado", color: "text-primary" },
]

export function CategoryGrid() {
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
            <span className="gradient-neon">Categorias</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Tudo que você precisa, quando você precisa
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
            >
              <Link href={category.href} prefetch={false}>
                <div className="rounded-2xl border bg-card text-card-foreground shadow-lg p-6 text-center card-hover cursor-pointer group border-primary/20 hover:border-primary transition-all duration-300">
                  <category.icon className={`h-12 w-12 mx-auto mb-4 ${category.color} group-hover:scale-110 transition-transform duration-300`} />
                  <h3 className="font-semibold text-sm md:text-base group-hover:text-primary transition-colors">
                    {category.name}
                  </h3>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
