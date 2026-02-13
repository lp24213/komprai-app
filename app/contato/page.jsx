"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Mail, Phone, MapPin, Send, Loader2 } from "lucide-react"

export const dynamic = 'force-dynamic'

export default function ContatoPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    // Simular envio
    setTimeout(() => {
      setLoading(false)
      setSuccess(true)
      setFormData({ name: "", email: "", phone: "", subject: "", message: "" })
      
      setTimeout(() => setSuccess(false), 5000)
    }, 2000)
  }

  return (
    <div className="container mx-auto px-4 py-20">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 gradient-neon text-center">
          Entre em Contato
        </h1>
        <p className="text-xl text-muted-foreground mb-12 text-center">
          Estamos aqui para ajudar você!
        </p>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Informações de Contato */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Fale Conosco</h2>
            
            <div className="space-y-6 mb-8">
              <div className="flex items-start gap-4">
                <div className="bg-primary/20 p-3 rounded-full">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Email</h3>
                  <p className="text-muted-foreground">contato@komprai.app.br</p>
                  <p className="text-muted-foreground">suporte@komprai.app.br</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-primary/20 p-3 rounded-full">
                  <Phone className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Telefone</h3>
                  <p className="text-muted-foreground">0800 123 4567</p>
                  <p className="text-muted-foreground">(11) 98765-4321</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-primary/20 p-3 rounded-full">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Endereço</h3>
                  <p className="text-muted-foreground">
                    Av. Paulista, 1000 - Bela Vista<br />
                    São Paulo - SP, 01310-100<br />
                    Brasil
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-card border border-primary/20 rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-4">Horário de Atendimento</h3>
              <div className="space-y-2 text-muted-foreground">
                <p><strong>Segunda a Sexta:</strong> 8h às 20h</p>
                <p><strong>Sábado:</strong> 9h às 18h</p>
                <p><strong>Domingo:</strong> 10h às 16h</p>
                <p className="text-primary mt-4"><strong>Suporte 24/7 disponível pelo app!</strong></p>
              </div>
            </div>
          </div>

          {/* Formulário */}
          <div>
            <div className="bg-card border border-primary/20 rounded-2xl p-8">
              <h2 className="text-2xl font-bold mb-6">Envie sua Mensagem</h2>
              
              {success && (
                <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-500">
                  Mensagem enviada com sucesso! Retornaremos em breve.
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Nome Completo</label>
                  <Input
                    type="text"
                    name="name"
                    placeholder="Seu nome"
                    value={formData.name}
                    onChange={handleChange}
                    className="bg-secondary/50 border-primary/20"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Email</label>
                  <Input
                    type="email"
                    name="email"
                    placeholder="seu@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="bg-secondary/50 border-primary/20"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Telefone</label>
                  <Input
                    type="tel"
                    name="phone"
                    placeholder="(00) 00000-0000"
                    value={formData.phone}
                    onChange={handleChange}
                    className="bg-secondary/50 border-primary/20"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Assunto</label>
                  <Input
                    type="text"
                    name="subject"
                    placeholder="Sobre o que você quer falar?"
                    value={formData.subject}
                    onChange={handleChange}
                    className="bg-secondary/50 border-primary/20"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Mensagem</label>
                  <Textarea
                    name="message"
                    placeholder="Escreva sua mensagem aqui..."
                    value={formData.message}
                    onChange={handleChange}
                    className="bg-secondary/50 border-primary/20 min-h-[150px]"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  variant="neon"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Enviar Mensagem
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
