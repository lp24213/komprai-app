"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Star, Send, MessageCircle } from "lucide-react"
import { useState } from "react"

export function Testimonials() {
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [name, setName] = useState("")
  const [comment, setComment] = useState("")
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!rating || !comment.trim() || !name.trim()) return

    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      setSubmitted(true)
      setName("")
      setComment("")
      setRating(0)
      setTimeout(() => setSubmitted(false), 3000)
    } catch (error) {
      console.error("Erro ao enviar depoimento:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="py-20 bg-gradient-to-b from-secondary via-background to-secondary relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, type: "spring" }}
            className="inline-block mb-4"
          >
            <MessageCircle className="h-16 w-16 text-primary mx-auto" />
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Compartilhe sua <span className="gradient-neon">experiência</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Sua opinião é muito importante para nós. Conte como foi sua experiência com o KOMPRAI!
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Card className="border-primary/20 bg-background/50 backdrop-blur-sm shadow-2xl">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Star className="h-6 w-6 text-primary" />
                  Deixe seu depoimento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="text-sm font-medium mb-3 block">Avaliação</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-8 w-8 ${
                              star <= (hoverRating || rating)
                                ? "fill-primary text-primary"
                                : "fill-none text-muted-foreground"
                            } transition-colors`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Seu nome</label>
                    <Input
                      type="text"
                      placeholder="Como você gostaria de ser chamado?"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="bg-secondary/50 border-primary/20 focus:border-primary focus:ring-primary"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Seu depoimento</label>
                    <Textarea
                      placeholder="Compartilhe sua experiência com o KOMPRAI..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="min-h-[120px] bg-secondary/50 border-primary/20 focus:border-primary focus:ring-primary resize-none"
                      required
                    />
                  </div>

                  {submitted && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-4 bg-primary/10 border border-primary/20 rounded-lg text-center"
                    >
                      <p className="text-primary font-medium">
                        ✅ Obrigado pelo seu depoimento!
                      </p>
                    </motion.div>
                  )}

                  <Button
                    type="submit"
                    variant="neon"
                    size="lg"
                    className="w-full"
                    disabled={loading || !rating || !comment.trim() || !name.trim()}
                  >
                    {loading ? (
                      "Enviando..."
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Enviar depoimento
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
