"use client"

import { motion } from "framer-motion"
import { Newspaper, Download, Mail } from "lucide-react"

export default function ImprensaPage() {
  return (
    <div className="container mx-auto px-4 py-20">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 gradient-neon text-center">Imprensa</h1>
        <p className="text-xl text-muted-foreground mb-12 text-center">Informações para jornalistas e mídia</p>

        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-6">Sobre o KOMPRAI</h2>
          <p className="text-lg text-muted-foreground mb-4">
            O KOMPRAI é o super-app de delivery mais completo do Brasil, conectando milhões de clientes a milhares de estabelecimentos em todo o país.
          </p>
          <p className="text-lg text-muted-foreground">
            Fundado em 2024, revolucionamos o mercado ao oferecer desde alimentos até materiais de construção em uma única plataforma.
          </p>
        </section>

        <section className="grid md:grid-cols-2 gap-6 mb-12">
          <div className="bg-card border border-primary/20 rounded-xl p-6">
            <Download className="h-10 w-10 text-primary mb-3" />
            <h3 className="text-xl font-bold mb-2">Kit de Imprensa</h3>
            <p className="text-muted-foreground mb-4">Logos, fotos e materiais oficiais</p>
            <a href="#" className="text-primary hover:underline">Baixar Kit →</a>
          </div>

          <div className="bg-card border border-primary/20 rounded-xl p-6">
            <Mail className="h-10 w-10 text-primary mb-3" />
            <h3 className="text-xl font-bold mb-2">Contato para Imprensa</h3>
            <p className="text-muted-foreground">imprensa@komprai.app.br</p>
            <p className="text-muted-foreground">(11) 98765-4321</p>
          </div>
        </section>

        <section>
          <h2 className="text-3xl font-bold mb-6">Números do KOMPRAI</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-1">1M+</div>
              <div className="text-sm text-muted-foreground">Usuários</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-1">10K+</div>
              <div className="text-sm text-muted-foreground">Parceiros</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-1">500+</div>
              <div className="text-sm text-muted-foreground">Cidades</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-1">5M+</div>
              <div className="text-sm text-muted-foreground">Entregas</div>
            </div>
          </div>
        </section>
      </motion.div>
    </div>
  )
}
