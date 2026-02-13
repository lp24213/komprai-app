import { Search, ShoppingCart, Truck, CheckCircle, Smartphone, CreditCard, MapPin, Star } from "lucide-react"

export default function ComoFuncionaPage() {
  const steps = [
    {
      icon: Search,
      title: "1. Busque o que Precisa",
      description: "Navegue por milhares de produtos em diversas categorias: mercado, comida, farmácia, bebidas, construção e muito mais.",
      details: [
        "Busca inteligente por produto ou loja",
        "Filtros por categoria, preço e distância",
        "Avaliações e comentários de outros clientes",
      ]
    },
    {
      icon: ShoppingCart,
      title: "2. Adicione ao Carrinho",
      description: "Selecione os produtos desejados, escolha quantidade e personalize seu pedido conforme necessário.",
      details: [
        "Carrinho unificado para múltiplas lojas",
        "Opções de personalização de produtos",
        "Cupons de desconto e cashback",
      ]
    },
    {
      icon: CreditCard,
      title: "3. Escolha o Pagamento",
      description: "Pague de forma segura com diversas opções: cartão, PIX, dinheiro ou vale-refeição.",
      details: [
        "Cartão de crédito ou débito",
        "PIX instantâneo",
        "Dinheiro na entrega",
        "Vale-refeição e vale-alimentação",
      ]
    },
    {
      icon: Truck,
      title: "4. Acompanhe a Entrega",
      description: "Receba atualizações em tempo real sobre o status do seu pedido e localização do entregador.",
      details: [
        "Rastreamento em tempo real",
        "Notificações push a cada etapa",
        "Chat direto com o entregador",
      ]
    },
    {
      icon: CheckCircle,
      title: "5. Receba e Avalie",
      description: "Receba seu pedido no conforto da sua casa e avalie a experiência para ajudar outros clientes.",
      details: [
        "Entrega rápida em 15-45 minutos",
        "Garantia de qualidade",
        "Sistema de avaliação e feedback",
      ]
    },
  ]

  return (
    <div className="container mx-auto px-4 py-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 gradient-neon text-center">
          Como Funciona o KOMPRAI
        </h1>
        <p className="text-xl text-muted-foreground mb-16 text-center">
          Simples, rápido e seguro. Veja como é fácil usar o KOMPRAI!
        </p>

        {/* Steps */}
        <div className="space-y-12 mb-16">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <div
                key={index}
                className="bg-card border border-primary/20 rounded-2xl p-8"
              >
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="bg-primary/20 p-4 rounded-2xl h-fit">
                    <Icon className="h-12 w-12 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-3">{step.title}</h2>
                    <p className="text-lg text-muted-foreground mb-4">{step.description}</p>
                    <ul className="space-y-2">
                      {step.details.map((detail, i) => (
                        <li key={i} className="flex items-center gap-2 text-muted-foreground">
                          <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Vantagens */}
        <section className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8 md:p-12 mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center">Por que Escolher o KOMPRAI?</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-start gap-4">
              <Smartphone className="h-8 w-8 text-primary flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold mb-2">App Intuitivo</h3>
                <p className="text-muted-foreground">
                  Interface simples e fácil de usar, mesmo para quem não tem experiência com apps.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <MapPin className="h-8 w-8 text-primary flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold mb-2">Entrega Precisa</h3>
                <p className="text-muted-foreground">
                  Sistema de geolocalização avançado para entregas rápidas e precisas.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Star className="h-8 w-8 text-primary flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold mb-2">Qualidade Garantida</h3>
                <p className="text-muted-foreground">
                  Parceiros verificados e avaliados constantemente pelos clientes.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <CreditCard className="h-8 w-8 text-primary flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold mb-2">Pagamento Seguro</h3>
                <p className="text-muted-foreground">
                  Transações protegidas com criptografia de ponta a ponta.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Rápido */}
        <section>
          <h2 className="text-3xl font-bold mb-8 text-center">Perguntas Frequentes</h2>
          <div className="space-y-4">
            <details className="bg-card border border-border rounded-xl p-6 cursor-pointer">
              <summary className="font-semibold text-lg">Qual o tempo médio de entrega?</summary>
              <p className="text-muted-foreground mt-4">
                O tempo médio varia de 15 a 45 minutos, dependendo da distância e disponibilidade dos produtos.
              </p>
            </details>

            <details className="bg-card border border-border rounded-xl p-6 cursor-pointer">
              <summary className="font-semibold text-lg">Posso pedir de várias lojas ao mesmo tempo?</summary>
              <p className="text-muted-foreground mt-4">
                Sim! Você pode adicionar produtos de diferentes lojas no mesmo carrinho e finalizar tudo em um único pedido.
              </p>
            </details>

            <details className="bg-card border border-border rounded-xl p-6 cursor-pointer">
              <summary className="font-semibold text-lg">Como funciona o cashback?</summary>
              <p className="text-muted-foreground mt-4">
                A cada compra, você acumula pontos que podem ser convertidos em descontos nas próximas compras.
              </p>
            </details>

            <details className="bg-card border border-border rounded-xl p-6 cursor-pointer">
              <summary className="font-semibold text-lg">Tem taxa de entrega?</summary>
              <p className="text-muted-foreground mt-4">
                A taxa varia conforme a distância e o estabelecimento. Muitas lojas oferecem entrega grátis em compras acima de um valor mínimo.
              </p>
            </details>
          </div>
        </section>
      </div>
    </div>
  )
}
