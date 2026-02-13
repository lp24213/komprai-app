"use client"

import { motion } from "framer-motion"
import { FileText, Shield, AlertCircle } from "lucide-react"

export default function TermosPage() {
  return (
    <div className="container mx-auto px-4 py-20">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <FileText className="h-16 w-16 text-primary mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-neon">Termos de Uso</h1>
          <p className="text-muted-foreground">Última atualização: 20 de Janeiro de 2026</p>
        </div>

        <div className="prose prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4">1. Aceitação dos Termos</h2>
            <p className="text-muted-foreground leading-relaxed">
              Ao acessar e usar o KOMPRAI, você concorda com estes Termos de Uso e todas as leis e regulamentos aplicáveis. 
              Se você não concordar com algum destes termos, está proibido de usar ou acessar este site e aplicativo.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">2. Uso da Plataforma</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              O KOMPRAI é uma plataforma de intermediação entre clientes e estabelecimentos comerciais. Você concorda em:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Fornecer informações verdadeiras e precisas durante o cadastro</li>
              <li>Manter a confidencialidade de sua conta e senha</li>
              <li>Notificar imediatamente sobre qualquer uso não autorizado</li>
              <li>Não usar a plataforma para atividades ilegais ou fraudulentas</li>
              <li>Respeitar os direitos de propriedade intelectual</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">3. Pedidos e Pagamentos</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Ao fazer um pedido através do KOMPRAI:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Você está fazendo uma oferta de compra ao estabelecimento</li>
              <li>O contrato é firmado quando o estabelecimento aceita seu pedido</li>
              <li>Os preços e disponibilidade estão sujeitos a alterações</li>
              <li>Você é responsável por fornecer informações de pagamento válidas</li>
              <li>Taxas de entrega e serviço serão claramente informadas antes da confirmação</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">4. Cancelamentos e Reembolsos</h2>
            <p className="text-muted-foreground leading-relaxed">
              Cancelamentos podem ser feitos antes da confirmação do estabelecimento. Após a confirmação, 
              entre em contato com o suporte. Reembolsos serão processados conforme nossa Política de Reembolso, 
              geralmente em até 7 dias úteis para o método de pagamento original.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">5. Responsabilidades</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              O KOMPRAI atua como intermediário. Não somos responsáveis por:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Qualidade, segurança ou legalidade dos produtos oferecidos</li>
              <li>Capacidade dos estabelecimentos de completar transações</li>
              <li>Conteúdo fornecido por terceiros</li>
              <li>Interrupções temporárias do serviço</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">6. Propriedade Intelectual</h2>
            <p className="text-muted-foreground leading-relaxed">
              Todo o conteúdo do KOMPRAI, incluindo textos, gráficos, logos, ícones, imagens, clipes de áudio, 
              downloads digitais e compilações de dados, é propriedade da KOMPRAI ou de seus fornecedores de conteúdo 
              e protegido por leis de direitos autorais brasileiras e internacionais.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">7. Limitação de Responsabilidade</h2>
            <p className="text-muted-foreground leading-relaxed">
              Em nenhuma circunstância o KOMPRAI será responsável por danos indiretos, incidentais, especiais, 
              consequenciais ou punitivos, incluindo perda de lucros, dados, uso, boa vontade ou outras perdas intangíveis.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">8. Modificações dos Termos</h2>
            <p className="text-muted-foreground leading-relaxed">
              Reservamo-nos o direito de modificar estes termos a qualquer momento. Alterações significativas serão 
              notificadas por email ou através do aplicativo. O uso continuado após as alterações constitui aceitação dos novos termos.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">9. Lei Aplicável</h2>
            <p className="text-muted-foreground leading-relaxed">
              Estes Termos serão regidos e interpretados de acordo com as leis do Brasil. Qualquer disputa relacionada 
              a estes termos será submetida à jurisdição exclusiva dos tribunais de São Paulo, SP.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">10. Contato</h2>
            <p className="text-muted-foreground leading-relaxed">
              Para questões sobre estes Termos de Uso, entre em contato:<br />
              Email: juridico@komprai.app.br<br />
              Telefone: 0800 123 4567<br />
              Endereço: Av. Paulista, 1000 - Bela Vista, São Paulo - SP, 01310-100
            </p>
          </section>
        </div>

        <div className="mt-12 bg-card border border-primary/20 rounded-2xl p-6 flex items-start gap-4">
          <AlertCircle className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-bold mb-2">Importante</h3>
            <p className="text-sm text-muted-foreground">
              Ao continuar usando o KOMPRAI, você confirma que leu, compreendeu e concorda em estar vinculado a estes Termos de Uso.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
