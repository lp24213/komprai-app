import { Target, Eye, Heart, Award, Users, Zap } from "lucide-react"

export default function SobrePage() {
  return (
    <div className="container mx-auto px-4 py-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 gradient-neon">
          Sobre o KOMPRAI
        </h1>
        <p className="text-xl text-muted-foreground mb-12">
          O super-app de delivery mais completo do Brasil
        </p>

        {/* Nossa História */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-6">Nossa História</h2>
          <div className="prose prose-invert max-w-none">
            <p className="text-lg text-muted-foreground mb-4">
              O KOMPRAI nasceu da necessidade de simplificar a vida das pessoas. Percebemos que existiam diversos apps de delivery, 
              cada um especializado em uma categoria, mas nenhum que oferecesse tudo em um só lugar.
            </p>
            <p className="text-lg text-muted-foreground mb-4">
              Em 2024, decidimos criar uma solução completa: um super-app que permite pedir desde alimentos até materiais de construção, 
              tudo com a mesma facilidade e rapidez.
            </p>
            <p className="text-lg text-muted-foreground">
              Hoje, conectamos milhares de estabelecimentos a milhões de clientes em todo o Brasil, oferecendo a melhor experiência 
              de delivery do mercado.
            </p>
          </div>
        </section>

        {/* Missão, Visão e Valores */}
        <section className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-card border border-primary/20 rounded-2xl p-6">
            <Target className="h-12 w-12 text-primary mb-4" />
            <h3 className="text-2xl font-bold mb-3">Missão</h3>
            <p className="text-muted-foreground">
              Facilitar o acesso a produtos e serviços, conectando pessoas e estabelecimentos de forma rápida, segura e eficiente.
            </p>
          </div>

          <div className="bg-card border border-primary/20 rounded-2xl p-6">
            <Eye className="h-12 w-12 text-primary mb-4" />
            <h3 className="text-2xl font-bold mb-3">Visão</h3>
            <p className="text-muted-foreground">
              Ser o super-app de delivery mais completo e confiável do Brasil, presente em todas as cidades do país.
            </p>
          </div>

          <div className="bg-card border border-primary/20 rounded-2xl p-6">
            <Heart className="h-12 w-12 text-primary mb-4" />
            <h3 className="text-2xl font-bold mb-3">Valores</h3>
            <p className="text-muted-foreground">
              Compromisso com a excelência, inovação constante, respeito aos clientes e parceiros, e responsabilidade social.
            </p>
          </div>
        </section>

        {/* Diferenciais */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Nossos Diferenciais</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex gap-4 bg-card border border-border rounded-xl p-6">
              <Award className="h-8 w-8 text-primary flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold mb-2">Qualidade Garantida</h3>
                <p className="text-muted-foreground">
                  Todos os parceiros são cuidadosamente selecionados e avaliados constantemente.
                </p>
              </div>
            </div>

            <div className="flex gap-4 bg-card border border-border rounded-xl p-6">
              <Zap className="h-8 w-8 text-primary flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold mb-2">Entrega Rápida</h3>
                <p className="text-muted-foreground">
                  Tecnologia de ponta para garantir entregas em tempo recorde, de 15 a 45 minutos.
                </p>
              </div>
            </div>

            <div className="flex gap-4 bg-card border border-border rounded-xl p-6">
              <Users className="h-8 w-8 text-primary flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold mb-2">Suporte 24/7</h3>
                <p className="text-muted-foreground">
                  Equipe sempre disponível para ajudar você a qualquer hora do dia.
                </p>
              </div>
            </div>

            <div className="flex gap-4 bg-card border border-border rounded-xl p-6">
              <Heart className="h-8 w-8 text-primary flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold mb-2">Cashback e Promoções</h3>
                <p className="text-muted-foreground">
                  Programa de fidelidade com benefícios exclusivos e ofertas especiais.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Números */}
        <section className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8 md:p-12">
          <h2 className="text-3xl font-bold mb-8 text-center">KOMPRAI em Números</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">1M+</div>
              <div className="text-muted-foreground">Usuários Ativos</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">10K+</div>
              <div className="text-muted-foreground">Parceiros</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">500+</div>
              <div className="text-muted-foreground">Cidades</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">5M+</div>
              <div className="text-muted-foreground">Entregas</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
