import { Briefcase, Heart, TrendingUp, Users, Zap, Coffee } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function CarreirasPage() {
  const benefits = [
    { icon: Heart, title: "Plano de Saúde", desc: "Cobertura completa para você e família" },
    { icon: TrendingUp, title: "Crescimento", desc: "Plano de carreira estruturado" },
    { icon: Zap, title: "Flexibilidade", desc: "Horários flexíveis e home office" },
    { icon: Coffee, title: "Ambiente", desc: "Cultura jovem e descontraída" },
    { icon: Users, title: "Time", desc: "Trabalhe com os melhores profissionais" },
    { icon: Briefcase, title: "Benefícios", desc: "Vale refeição, transporte e mais" },
  ]

  const openings = [
    { title: "Desenvolvedor Full Stack", area: "Tecnologia", location: "São Paulo - SP", type: "CLT" },
    { title: "Product Manager", area: "Produto", location: "Remoto", type: "CLT" },
    { title: "Designer UI/UX", area: "Design", location: "São Paulo - SP", type: "CLT" },
    { title: "Analista de Marketing", area: "Marketing", location: "São Paulo - SP", type: "CLT" },
    { title: "Engenheiro de Dados", area: "Tecnologia", location: "Remoto", type: "CLT" },
    { title: "Customer Success", area: "Atendimento", location: "São Paulo - SP", type: "CLT" },
  ]

  return (
    <div className="container mx-auto px-4 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 gradient-neon">Trabalhe no KOMPRAI</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Faça parte do time que está revolucionando o delivery no Brasil
          </p>
          <Button variant="neon" size="lg">
            Ver Vagas Abertas
          </Button>
        </div>

        {/* Benefícios */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center">Por que Trabalhar Conosco?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {benefits.map((benefit, i) => {
              const Icon = benefit.icon
              return (
                <div
                  key={i}
                  className="bg-card border border-primary/20 rounded-xl p-6 text-center"
                >
                  <Icon className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-2">{benefit.title}</h3>
                  <p className="text-muted-foreground">{benefit.desc}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Cultura */}
        <section className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8 md:p-12 mb-16">
          <h2 className="text-3xl font-bold mb-6 text-center">Nossa Cultura</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-3">Nossos Valores</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>✨ <strong>Inovação:</strong> Sempre buscando soluções criativas</li>
                <li>🤝 <strong>Colaboração:</strong> Trabalhamos em equipe</li>
                <li>🎯 <strong>Foco no Cliente:</strong> Obsessão pela experiência</li>
                <li>🚀 <strong>Crescimento:</strong> Aprendizado constante</li>
                <li>💪 <strong>Ownership:</strong> Responsabilidade e autonomia</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-3">O que Oferecemos</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>💰 Salário competitivo + bônus</li>
                <li>🏥 Plano de saúde e odontológico</li>
                <li>🍽️ Vale refeição e alimentação</li>
                <li>🚌 Vale transporte ou estacionamento</li>
                <li>📚 Budget para cursos e livros</li>
                <li>🏖️ Day off no aniversário</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Vagas */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center">Vagas Abertas</h2>
          <div className="space-y-4">
            {openings.map((job, i) => (
              <div
                key={i}
                className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition-colors cursor-pointer"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold mb-2">{job.title}</h3>
                    <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Briefcase className="h-4 w-4" />
                        {job.area}
                      </span>
                      <span>📍 {job.location}</span>
                      <span className="px-2 py-1 bg-primary/20 text-primary rounded-full text-xs font-semibold">
                        {job.type}
                      </span>
                    </div>
                  </div>
                  <Button variant="outline">Ver Detalhes</Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="bg-card border border-primary/20 rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Não encontrou a vaga ideal?</h2>
          <p className="text-muted-foreground mb-6">
            Envie seu currículo para nosso banco de talentos e entraremos em contato quando surgir uma oportunidade!
          </p>
          <Button variant="neon" size="lg">
            Enviar Currículo
          </Button>
          <p className="text-sm text-muted-foreground mt-4">
            Email: rh@komprai.app.br
          </p>
        </div>
      </div>
    </div>
  )
}
