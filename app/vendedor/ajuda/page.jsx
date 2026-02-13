"use client"

import { motion } from "framer-motion"
import { Book, Video, MessageCircle, FileText, HelpCircle, Phone } from "lucide-react"
import Link from "next/link"

export default function VendedorAjudaPage() {
  return (
    <div className="container mx-auto px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <h1 className="text-4xl md:text-5xl font-bold mb-6 gradient-neon text-center">
          Central de Ajuda para Parceiros
        </h1>
        <p className="text-xl text-muted-foreground mb-12 text-center">
          Tudo que você precisa para ter sucesso no KOMPRAI
        </p>

        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <Link href="/vendedor/ajuda/primeiros-passos">
            <div className="bg-card border border-primary/20 rounded-2xl p-6 hover:bg-primary/5 transition-colors cursor-pointer">
              <Book className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Primeiros Passos</h3>
              <p className="text-muted-foreground">
                Guia completo para começar a vender no KOMPRAI
              </p>
            </div>
          </Link>

          <Link href="/vendedor/ajuda/videos">
            <div className="bg-card border border-primary/20 rounded-2xl p-6 hover:bg-primary/5 transition-colors cursor-pointer">
              <Video className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Vídeos Tutoriais</h3>
              <p className="text-muted-foreground">
                Aprenda visualmente como usar todas as funcionalidades
              </p>
            </div>
          </Link>

          <Link href="/vendedor/ajuda/faq">
            <div className="bg-card border border-primary/20 rounded-2xl p-6 hover:bg-primary/5 transition-colors cursor-pointer">
              <HelpCircle className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">FAQ Parceiros</h3>
              <p className="text-muted-foreground">
                Perguntas frequentes de estabelecimentos
              </p>
            </div>
          </Link>

          <Link href="/vendedor/ajuda/documentacao">
            <div className="bg-card border border-primary/20 rounded-2xl p-6 hover:bg-primary/5 transition-colors cursor-pointer">
              <FileText className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Documentação</h3>
              <p className="text-muted-foreground">
                Manuais detalhados e guias técnicos
              </p>
            </div>
          </Link>
        </div>

        <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold mb-6 text-center">Suporte Direto</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-start gap-4">
              <MessageCircle className="h-8 w-8 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-bold mb-2">Chat ao Vivo</h3>
                <p className="text-muted-foreground mb-2">Disponível 24/7 no painel do vendedor</p>
                <Link href="/vendedor/login" className="text-primary hover:underline">
                  Acessar Painel →
                </Link>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Phone className="h-8 w-8 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-bold mb-2">Telefone</h3>
                <p className="text-muted-foreground">0800 123 4567</p>
                <p className="text-muted-foreground">(11) 98765-4321</p>
              </div>
            </div>
          </div>
        </div>

        <section>
          <h2 className="text-2xl font-bold mb-6">Tópicos Populares</h2>
          <div className="space-y-3">
            {[
              "Como cadastrar produtos",
              "Gerenciar pedidos",
              "Configurar horário de funcionamento",
              "Entender as taxas e repasses",
              "Atualizar cardápio/estoque",
              "Resolver problemas com pedidos",
              "Análise de vendas e relatórios",
              "Promoções e cupons de desconto",
            ].map((topic, i) => (
              <div key={i} className="bg-card border border-border rounded-xl p-4 hover:border-primary/50 transition-colors cursor-pointer">
                <p className="font-semibold">{topic}</p>
              </div>
            ))}
          </div>
        </section>
      </motion.div>
    </div>
  )
}
