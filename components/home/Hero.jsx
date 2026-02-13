"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ShoppingBag, Zap, ShoppingCart, Truck, Clock } from "lucide-react"
import { AnimatedBurger } from "./AnimatedBurger"
import { FloatingElements } from "./FloatingElements"

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-b from-background via-background to-secondary">
      {/* Animated burger background com parallax */}
      <AnimatedBurger />
      
      {/* Floating elements */}
      <FloatingElements />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.h1
              className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <motion.span 
                className="gradient-neon inline-block"
                animate={{
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{
                  backgroundSize: "200% auto",
                }}
              >
                Entregamos
              </motion.span>
              <br />
              <motion.span 
                className="text-white inline-block"
                animate={{
                  textShadow: [
                    "0 0 20px rgba(255, 195, 0, 0.5)",
                    "0 0 40px rgba(255, 195, 0, 0.8)",
                    "0 0 20px rgba(255, 195, 0, 0.5)",
                  ],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              >
                Tudo
              </motion.span>
            </motion.h1>

            <motion.p
              className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              O super-app de delivery mais completo do Brasil. Mercado, comida, farmácia, construção e muito mais.
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <Button variant="neon" size="lg" className="text-lg px-8 py-6">
                <ShoppingBag className="mr-2 h-5 w-5" />
                Pedir Agora
              </Button>
              <Button variant="outline" size="lg" className="text-lg px-8 py-6 border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground hover:glow-effect">
                Ver Lojas
              </Button>
            </motion.div>

            {/* Feature cards com glassmorphism */}
            <motion.div
              className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              {[
                { icon: Zap, title: "Entrega Rápida", subtitle: "15-45 min", color: "from-yellow-500/20 to-orange-500/20" },
                { icon: ShoppingBag, title: "Tudo em um app", subtitle: "1000+ produtos", color: "from-blue-500/20 to-cyan-500/20" },
                { icon: Truck, title: "Entregamos Tudo", subtitle: "Qualquer item", color: "from-green-500/20 to-emerald-500/20" },
                { icon: Clock, title: "24/7", subtitle: "Sempre aberto", color: "from-purple-500/20 to-pink-500/20" }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  className={`bg-gradient-to-br ${feature.color} backdrop-blur-xl border border-white/10 rounded-2xl p-6 card-hover shadow-2xl`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.9 + index * 0.1 }}
                  whileHover={{ 
                    scale: 1.05,
                    boxShadow: "0 20px 40px rgba(255, 195, 0, 0.3)",
                  }}
                >
                  <motion.div
                    animate={{
                      rotate: [0, 5, -5, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: index * 0.2,
                    }}
                  >
                    <feature.icon className="h-8 w-8 text-primary mx-auto mb-3" />
                  </motion.div>
                  <h3 className="font-semibold mb-1">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.subtitle}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
