"use client"

import { motion } from "framer-motion"
import { Zap, Shield, Clock, Award } from "lucide-react"

const features = [
  {
    icon: Zap,
    title: "Entrega Ultra Rápida",
    description: "Receba seus pedidos em 15-45 minutos. Priorizamos velocidade sem comprometer a qualidade.",
  },
  {
    icon: Shield,
    title: "Segurança Garantida",
    description: "Todos os produtos são verificados e entregues com segurança. Sua satisfação é nossa prioridade.",
  },
  {
    icon: Clock,
    title: "Funcionamento 24/7",
    description: "Disponível a qualquer hora, qualquer dia. Pedimos quando você precisar.",
  },
  {
    icon: Award,
    title: "Qualidade Premium",
    description: "Trabalhamos apenas com parceiros certificados para garantir a melhor experiência.",
  },
]

export function FastDelivery() {
  return (
    <section className="py-20 bg-secondary">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Por que escolher <span className="gradient-neon">KOMPRAI</span>?
          </h2>
          <p className="text-xl text-muted-foreground">
            A melhor experiência de delivery do Brasil
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              className="text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
