"use client"

import { motion } from "framer-motion"
import { HelpCircle } from "lucide-react"

export default function FAQPage() {
  const faqs = [
    {
      category: "Pedidos e Entregas",
      questions: [
        {
          q: "Como faço um pedido?",
          a: "Basta buscar o produto ou loja desejada, adicionar itens ao carrinho, escolher endereço de entrega e forma de pagamento, e confirmar o pedido."
        },
        {
          q: "Qual o tempo de entrega?",
          a: "O tempo médio é de 15 a 45 minutos, dependendo da distância e disponibilidade dos produtos. Você pode acompanhar em tempo real pelo app."
        },
        {
          q: "Posso cancelar meu pedido?",
          a: "Sim, você pode cancelar antes da confirmação do estabelecimento. Após a confirmação, entre em contato com o suporte."
        },
        {
          q: "Como acompanho meu pedido?",
          a: "Acesse 'Meus Pedidos' no app e veja o status em tempo real, incluindo localização do entregador."
        },
      ]
    },
    {
      category: "Pagamentos",
      questions: [
        {
          q: "Quais formas de pagamento são aceitas?",
          a: "Aceitamos cartão de crédito, débito, PIX, dinheiro, vale-refeição e vale-alimentação."
        },
        {
          q: "É seguro pagar pelo app?",
          a: "Sim! Todas as transações são protegidas com criptografia de ponta a ponta e certificação PCI DSS."
        },
        {
          q: "Posso parcelar minhas compras?",
          a: "Sim, compras acima de R$ 50 podem ser parceladas em até 3x sem juros no cartão de crédito."
        },
        {
          q: "Como funciona o cashback?",
          a: "A cada compra você acumula pontos que podem ser convertidos em descontos nas próximas compras. Consulte o regulamento no app."
        },
      ]
    },
    {
      category: "Conta e Cadastro",
      questions: [
        {
          q: "Como criar uma conta?",
          a: "Clique em 'Cadastrar', preencha seus dados (nome, email, telefone) e confirme via SMS ou email."
        },
        {
          q: "Esqueci minha senha, o que faço?",
          a: "Na tela de login, clique em 'Esqueci minha senha' e siga as instruções enviadas por email."
        },
        {
          q: "Posso ter mais de um endereço cadastrado?",
          a: "Sim! Você pode cadastrar quantos endereços quiser e escolher qual usar em cada pedido."
        },
        {
          q: "Como altero meus dados cadastrais?",
          a: "Acesse 'Meu Perfil' no menu e edite as informações desejadas."
        },
      ]
    },
    {
      category: "Problemas e Suporte",
      questions: [
        {
          q: "Meu pedido chegou errado, o que faço?",
          a: "Entre em contato imediatamente pelo chat do app ou ligue para o suporte. Faremos a troca ou reembolso."
        },
        {
          q: "Não recebi meu pedido, e agora?",
          a: "Verifique o status no app. Se constar como entregue mas você não recebeu, contate o suporte imediatamente."
        },
        {
          q: "Como falo com o suporte?",
          a: "Pelo chat no app (disponível 24/7), email (suporte@komprai.app.br) ou telefone 0800 123 4567."
        },
        {
          q: "Posso solicitar reembolso?",
          a: "Sim, em casos de problemas com o pedido. O reembolso é processado em até 7 dias úteis."
        },
      ]
    },
    {
      category: "Para Estabelecimentos",
      questions: [
        {
          q: "Como me tornar um parceiro?",
          a: "Acesse 'Seja um Parceiro' no site, preencha o cadastro e aguarde análise. Retornaremos em até 48h."
        },
        {
          q: "Quais são as taxas?",
          a: "As taxas variam conforme o plano escolhido, começando em 2.5% por transação. Consulte nossos planos."
        },
        {
          q: "Preciso de equipamentos especiais?",
          a: "Não! Basta um smartphone ou tablet com internet. Fornecemos o app gratuito para gestão de pedidos."
        },
        {
          q: "Como recebo os pagamentos?",
          a: "Os repasses são feitos semanalmente via transferência bancária, descontadas as taxas."
        },
      ]
    },
  ]

  return (
    <div className="container mx-auto px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <div className="text-center mb-12">
          <HelpCircle className="h-16 w-16 text-primary mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-neon">
            Perguntas Frequentes
          </h1>
          <p className="text-xl text-muted-foreground">
            Encontre respostas para as dúvidas mais comuns
          </p>
        </div>

        <div className="space-y-8">
          {faqs.map((category, idx) => (
            <motion.section
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
            >
              <h2 className="text-2xl font-bold mb-4 text-primary">{category.category}</h2>
              <div className="space-y-4">
                {category.questions.map((faq, i) => (
                  <details key={i} className="bg-card border border-border rounded-xl p-6 cursor-pointer group">
                    <summary className="font-semibold text-lg list-none flex items-center justify-between">
                      {faq.q}
                      <span className="text-primary group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <p className="text-muted-foreground mt-4 leading-relaxed">{faq.a}</p>
                  </details>
                ))}
              </div>
            </motion.section>
          ))}
        </div>

        <div className="mt-12 bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold mb-4">Não encontrou sua resposta?</h3>
          <p className="text-muted-foreground mb-6">
            Nossa equipe de suporte está pronta para ajudar você!
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a href="/contato" className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity">
              Fale Conosco
            </a>
            <a href="mailto:suporte@komprai.app.br" className="px-6 py-3 bg-card border border-primary/20 rounded-xl font-semibold hover:bg-primary/10 transition-colors">
              Email: suporte@komprai.app.br
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
