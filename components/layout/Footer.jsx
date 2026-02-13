"use client"

import Link from "next/link"
import { Facebook, Instagram, Twitter, Youtube, MapPin } from "lucide-react"

const footerSections = [
  {
    title: "empresa",
    links: [
      { label: "Sobre nós", href: "/sobre" },
      { label: "Como funciona", href: "/como-funciona" },
      { label: "Trabalhe conosco", href: "/carreiras" },
      { label: "Imprensa", href: "/imprensa" },
    ],
  },
  {
    title: "para Vendedores",
    links: [
      { label: "Seja um parceiro", href: "/vendedor/cadastro" },
      { label: "Painel do vendedor", href: "/vendedor/login" },
      { label: "Central de ajuda", href: "/vendedor/ajuda" },
      { label: "Planos e preços", href: "/vendedor/planos" },
    ],
  },
  {
    title: "suporte",
    links: [
      { label: "Fale conosco", href: "/contato" },
      { label: "FAQ", href: "/faq" },
      { label: "Termos de uso", href: "/termos" },
      { label: "Política de privacidade", href: "/privacidade" },
      { label: "Política de cookies", href: "/cookies" },
      { label: "LGPD", href: "/privacidade#lgpd" },
    ],
  },
  {
    title: "categorias",
    links: [
      { label: "Mercado", href: "/categorias/mercado" },
      { label: "Comida", href: "/categorias/comida" },
      { label: "Farmácia", href: "/categorias/farmacia" },
      { label: "Bebidas", href: "/categorias/bebidas" },
    ],
  },
]

export function Footer() {
  return (
    <footer className="bg-secondary border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <h3 className="text-2xl font-bold gradient-neon mb-4">KOMPRAI</h3>
            <p className="text-muted-foreground mb-4">
              O super-app de delivery que entrega tudo que você precisa, quando você precisa.
            </p>
            <div className="flex space-x-4">
              <Link href="#" className="hover:text-primary transition-colors">
                <Facebook className="h-5 w-5" />
              </Link>
              <Link href="#" className="hover:text-primary transition-colors">
                <Instagram className="h-5 w-5" />
              </Link>
              <Link href="#" className="hover:text-primary transition-colors">
                <Twitter className="h-5 w-5" />
              </Link>
              <Link href="#" className="hover:text-primary transition-colors">
                <Youtube className="h-5 w-5" />
              </Link>
            </div>
          </div>

          {/* Links */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h4 className="font-semibold mb-4 capitalize">{section.title}</h4>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      prefetch={false}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Location */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex items-center justify-center space-x-3">
            <MapPin className="h-5 w-5 text-primary" />
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Nossa localização</p>
              <p className="font-medium">Sinop, MT - Brasil</p>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} CNPJ 61.764.793/0001-00 KOMPRAI. TODOS OS DIREITOS RESERVADOS.</p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/termos" className="hover:text-primary transition-colors">
                Termos de Uso
              </Link>
              <span className="hidden md:inline">•</span>
              <Link href="/privacidade" className="hover:text-primary transition-colors">
                Privacidade
              </Link>
              <span className="hidden md:inline">•</span>
              <Link href="/cookies" className="hover:text-primary transition-colors">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
