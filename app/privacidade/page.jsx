"use client"

import { motion } from "framer-motion"
import { Shield, Lock, Eye, Database, UserCheck } from "lucide-react"

export default function PrivacidadePage() {
  return (
    <div className="container mx-auto px-4 py-20">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <Shield className="h-16 w-16 text-primary mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-neon">Política de Privacidade</h1>
          <p className="text-muted-foreground">Última atualização: 20 de Janeiro de 2026</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-card border border-primary/20 rounded-xl p-6 text-center">
            <Lock className="h-10 w-10 text-primary mx-auto mb-3" />
            <h3 className="font-bold mb-2">Dados Protegidos</h3>
            <p className="text-sm text-muted-foreground">Criptografia de ponta a ponta</p>
          </div>
          <div className="bg-card border border-primary/20 rounded-xl p-6 text-center">
            <Eye className="h-10 w-10 text-primary mx-auto mb-3" />
            <h3 className="font-bold mb-2">Transparência</h3>
            <p className="text-sm text-muted-foreground">Você controla seus dados</p>
          </div>
          <div className="bg-card border border-primary/20 rounded-xl p-6 text-center">
            <UserCheck className="h-10 w-10 text-primary mx-auto mb-3" />
            <h3 className="font-bold mb-2">LGPD Compliant</h3>
            <p className="text-sm text-muted-foreground">100% em conformidade</p>
          </div>
        </div>

        <div className="prose prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4">1. Informações que Coletamos</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">Coletamos as seguintes informações:</p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li><strong>Dados de Cadastro:</strong> nome, email, telefone, CPF/CNPJ, endereços</li>
              <li><strong>Dados de Pagamento:</strong> informações de cartão (tokenizadas), histórico de transações</li>
              <li><strong>Dados de Uso:</strong> pedidos, preferências, avaliações, interações no app</li>
              <li><strong>Dados de Localização:</strong> GPS para entregas e busca de estabelecimentos próximos</li>
              <li><strong>Dados Técnicos:</strong> IP, dispositivo, navegador, cookies</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">2. Como Usamos Suas Informações</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">Utilizamos seus dados para:</p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Processar e entregar seus pedidos</li>
              <li>Gerenciar sua conta e preferências</li>
              <li>Processar pagamentos e prevenir fraudes</li>
              <li>Enviar notificações sobre pedidos e promoções</li>
              <li>Melhorar nossos serviços e experiência do usuário</li>
              <li>Cumprir obrigações legais e regulatórias</li>
              <li>Análises e pesquisas (dados anonimizados)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">3. Compartilhamento de Dados</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Compartilhamos suas informações apenas quando necessário:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li><strong>Estabelecimentos:</strong> dados necessários para processar seu pedido</li>
              <li><strong>Entregadores:</strong> nome, endereço e telefone para entrega</li>
              <li><strong>Processadores de Pagamento:</strong> dados de transação (tokenizados)</li>
              <li><strong>Prestadores de Serviço:</strong> hospedagem, análise, suporte</li>
              <li><strong>Autoridades:</strong> quando exigido por lei</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              <strong>Nunca vendemos seus dados pessoais a terceiros.</strong>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">4. Segurança dos Dados</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Implementamos medidas de segurança rigorosas:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Criptografia SSL/TLS para transmissão de dados</li>
              <li>Tokenização de dados de pagamento (PCI DSS compliant)</li>
              <li>Autenticação de dois fatores (2FA)</li>
              <li>Monitoramento 24/7 contra ameaças</li>
              <li>Backups regulares e redundância de dados</li>
              <li>Acesso restrito a dados pessoais</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">5. Seus Direitos (LGPD)</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Conforme a Lei Geral de Proteção de Dados (LGPD), você tem direito a:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li><strong>Acesso:</strong> solicitar cópia de seus dados pessoais</li>
              <li><strong>Correção:</strong> atualizar dados incorretos ou incompletos</li>
              <li><strong>Exclusão:</strong> solicitar remoção de seus dados</li>
              <li><strong>Portabilidade:</strong> receber seus dados em formato estruturado</li>
              <li><strong>Revogação:</strong> retirar consentimento a qualquer momento</li>
              <li><strong>Oposição:</strong> opor-se ao processamento de seus dados</li>
              <li><strong>Informação:</strong> saber com quem compartilhamos seus dados</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              Para exercer seus direitos, entre em contato: <strong>privacidade@komprai.app.br</strong>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">6. Cookies e Tecnologias Similares</h2>
            <p className="text-muted-foreground leading-relaxed">
              Utilizamos cookies para melhorar sua experiência. Você pode gerenciar preferências de cookies nas 
              configurações do navegador. Consulte nossa <a href="/cookies" className="text-primary hover:underline">Política de Cookies</a> para mais detalhes.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">7. Retenção de Dados</h2>
            <p className="text-muted-foreground leading-relaxed">
              Mantemos seus dados pelo tempo necessário para fornecer nossos serviços e cumprir obrigações legais. 
              Dados de transações são retidos por 5 anos conforme legislação fiscal. Após esse período, dados são 
              anonimizados ou excluídos.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">8. Menores de Idade</h2>
            <p className="text-muted-foreground leading-relaxed">
              Nossos serviços não são destinados a menores de 18 anos. Não coletamos intencionalmente dados de menores. 
              Se você é pai/mãe e acredita que seu filho forneceu dados, entre em contato conosco.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">9. Alterações nesta Política</h2>
            <p className="text-muted-foreground leading-relaxed">
              Podemos atualizar esta política periodicamente. Alterações significativas serão notificadas por email 
              ou através do app. Recomendamos revisar esta página regularmente.
            </p>
          </section>

          <section id="lgpd">
            <h2 className="text-2xl font-bold mb-4">10. Encarregado de Dados (DPO)</h2>
            <p className="text-muted-foreground leading-relaxed">
              Nosso Encarregado de Proteção de Dados está disponível para esclarecer dúvidas:<br />
              Email: dpo@komprai.app.br<br />
              Telefone: 0800 123 4567<br />
              Endereço: Av. Paulista, 1000 - Bela Vista, São Paulo - SP, 01310-100
            </p>
          </section>
        </div>

        <div className="mt-12 bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <Database className="h-8 w-8 text-primary flex-shrink-0" />
            <div>
              <h3 className="text-xl font-bold mb-2">Seus Dados, Seu Controle</h3>
              <p className="text-muted-foreground mb-4">
                Estamos comprometidos em proteger sua privacidade e dar a você controle total sobre seus dados pessoais.
              </p>
              <a href="mailto:privacidade@komprai.app.br" className="text-primary hover:underline font-semibold">
                Entre em contato com nossa equipe de privacidade →
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
