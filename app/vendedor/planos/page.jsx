"use client"

import { motion } from "framer-motion"
import { Check, Star, Zap, Crown } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function VendedorPlanosPage() {
  const plans = [
    {
      name: "Bronze",
      icon: Star,
      price: "Grátis",
      period: "primeiros 30 dias",
      commission: "5%",
      features: [
        "Até 50 produtos cadastrados",
        "Painel básico de vendas",
        "Suporte por email",
        "Pagamento semanal",
        "App para gestão de pedidos",
      ],
      cta: "Começar Grátis",
      popular: false,
    },
    {
      name: "Prata",
      icon: Zap,
      price: "R$ 49,90",
      period: "/mês",
      commission: "3.5%",
      features: [
        "Produtos ilimitados",
        "Painel avançado com relatórios",
        "Suporte prioritário 24/7",
        "Pagamento a cada 3 dias",
        "Destaque na busca",
        "Cupons de desconto",
        "Marketing por email",
      ],
      cta: "Assinar Prata",
      popular: true,
    },
    {
      name: "Ouro",
      icon: Crown,
      price: "R$ 99,90",
      period: "/mês",
      commission: "2.5%",
      features: [
        "Tudo do Prata +",
        "Taxa reduzida de 2.5%",
        "Gerente de conta dedicado",
        "Pagamento diário",
        "Destaque premium",
        "Campanhas patrocinadas",
        "API para integração",
        "Análise de dados avançada",
        "Treinamento personalizado",
      ],
      cta: "Assinar Ouro",
      popular: false,
    },
  ]

  return (
    <div className="container mx-auto px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <h1 className="text-4xl md:text-5xl font-bold mb-6 gradient-neon text-center">
          Planos para Parceiros
        </h1>
        <p className="text-xl text-muted-foreground mb-12 text-center">
          Escolha o plano ideal para o seu negócio crescer
        </p>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan, index) => {
            const Icon = plan.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`relative bg-card border rounded-2xl p-8 ${
                  plan.popular ? 'border-primary shadow-2xl shadow-primary/20' : 'border-border'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-bold">
                    Mais Popular
                  </div>
                )}

                <div className="text-center mb-6">
                  <Icon className={`h-12 w-12 mx-auto mb-4 ${plan.popular ? 'text-primary' : 'text-muted-foreground'}`} />
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  <div className="mt-2 text-primary font-semibold">
                    Taxa: {plan.commission} por venda
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link href="/vendedor/cadastro">
                  <Button
                    variant={plan.popular ? "neon" : "outline"}
                    className="w-full"
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </motion.div>
            )
          })}
        </div>

        <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Plano Enterprise</h2>
          <p className="text-xl text-muted-foreground mb-6">
            Para grandes redes e franquias com necessidades específicas
          </p>
          <p className="text-muted-foreground mb-8">
            Taxas personalizadas, integrações customizadas, suporte dedicado e muito mais.
          </p>
          <Link href="/contato">
            <Button variant="neon" size="lg">
              Fale com Nosso Time
            </Button>
          </Link>
        </div>

        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>* Todos os planos incluem 30 dias de teste grátis</p>
          <p>* Sem fidelidade, cancele quando quiser</p>
          <p>* Valores sujeitos a alteração mediante aviso prévio</p>
        </div>
      </motion.div>
    </div>
  )
}
