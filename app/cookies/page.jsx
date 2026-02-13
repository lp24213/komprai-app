"use client"

import { motion } from "framer-motion"
import { Cookie, Settings, CheckCircle } from "lucide-react"

export default function CookiesPage() {
  return (
    <div className="container mx-auto px-4 py-20">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <Cookie className="h-16 w-16 text-primary mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-neon">Política de Cookies</h1>
          <p className="text-muted-foreground">Última atualização: 20 de Janeiro de 2026</p>
        </div>

        <div className="prose prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4">O que são Cookies?</h2>
            <p className="text-muted-foreground leading-relaxed">
              Cookies são pequenos arquivos de texto armazenados no seu dispositivo quando você visita um site. 
              Eles ajudam o site a lembrar suas preferências e melhorar sua experiência de navegação.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Como Usamos Cookies</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              O KOMPRAI utiliza cookies para diversos propósitos:
            </p>

            <div className="space-y-6">
              <div className="bg-card border border-primary/20 rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <CheckCircle className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-xl font-bold mb-2">Cookies Essenciais</h3>
                    <p className="text-muted-foreground mb-2">
                      Necessários para o funcionamento básico do site. Não podem ser desativados.
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li>Autenticação e segurança da conta</li>
                      <li>Carrinho de compras</li>
                      <li>Preferências de idioma</li>
                      <li>Proteção contra fraudes</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <Settings className="h-6 w-6 text-muted-foreground flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-xl font-bold mb-2">Cookies de Funcionalidade</h3>
                    <p className="text-muted-foreground mb-2">
                      Permitem funcionalidades aprimoradas e personalização.
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li>Lembrar suas preferências (tema, localização)</li>
                      <li>Histórico de pedidos recentes</li>
                      <li>Favoritos e listas salvas</li>
                      <li>Configurações de notificação</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <div className="h-6 w-6 rounded-full bg-muted-foreground/20 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-xl font-bold mb-2">Cookies de Desempenho</h3>
                    <p className="text-muted-foreground mb-2">
                      Coletam informações sobre como você usa o site (dados anônimos).
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li>Páginas mais visitadas</li>
                      <li>Tempo de carregamento</li>
                      <li>Erros encontrados</li>
                      <li>Padrões de navegação</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <div className="h-6 w-6 rounded-full bg-muted-foreground/20 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-xl font-bold mb-2">Cookies de Marketing</h3>
                    <p className="text-muted-foreground mb-2">
                      Usados para exibir anúncios relevantes e medir eficácia de campanhas.
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li>Anúncios personalizados</li>
                      <li>Rastreamento de conversões</li>
                      <li>Remarketing</li>
                      <li>Análise de campanhas</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Cookies de Terceiros</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Também utilizamos cookies de parceiros confiáveis:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li><strong>Google Analytics:</strong> análise de tráfego e comportamento</li>
              <li><strong>Google Maps:</strong> serviços de localização e mapas</li>
              <li><strong>Processadores de Pagamento:</strong> transações seguras</li>
              <li><strong>Redes Sociais:</strong> compartilhamento e login social</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Gerenciar Cookies</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Você tem controle total sobre os cookies:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li><strong>Configurações do App:</strong> acesse Configurações → Privacidade → Cookies</li>
              <li><strong>Navegador:</strong> configure nas opções do seu navegador</li>
              <li><strong>Ferramentas de Opt-out:</strong> use extensões de bloqueio de rastreamento</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              <strong>Atenção:</strong> Desativar cookies essenciais pode afetar a funcionalidade do site.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Duração dos Cookies</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Os cookies têm diferentes períodos de validade:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li><strong>Cookies de Sessão:</strong> expiram quando você fecha o navegador</li>
              <li><strong>Cookies Persistentes:</strong> permanecem por um período definido (até 2 anos)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Atualizações desta Política</h2>
            <p className="text-muted-foreground leading-relaxed">
              Podemos atualizar esta Política de Cookies periodicamente. Alterações serão publicadas nesta página 
              com a data de atualização. Recomendamos revisar regularmente.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Contato</h2>
            <p className="text-muted-foreground leading-relaxed">
              Dúvidas sobre cookies? Entre em contato:<br />
              Email: privacidade@komprai.app.br<br />
              Telefone: 0800 123 4567
            </p>
          </section>
        </div>

        <div className="mt-12 bg-card border border-primary/20 rounded-2xl p-6">
          <h3 className="text-xl font-bold mb-4">Suas Preferências de Cookies</h3>
          <p className="text-muted-foreground mb-6">
            Você pode gerenciar suas preferências de cookies a qualquer momento através das configurações do app.
          </p>
          <button className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity">
            Gerenciar Preferências
          </button>
        </div>
      </motion.div>
    </div>
  )
}
