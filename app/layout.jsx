import { Inter } from "next/font/google"
import "./globals.css"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { KompraAI } from "@/components/layout/KompraAI"
import { CookieBanner } from "@/components/layout/CookieBanner"
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({ subsets: ["latin"] })

export const metadata = {
  title: "KOMPRAI - O Super-App de Delivery do Brasil",
  description: "Entregamos tudo: mercado, comida, farmácia, bebidas, construção e muito mais. Entrega rápida e confiável em todo o Brasil.",
  author: "KOMPRAI",
  keywords: "delivery,ifood,rappi,mercado delivery,comida delivery,farmácia delivery",
  openGraph: {
    title: "KOMPRAI - O Super-App de Delivery do Brasil",
    description: "Entregamos tudo a qualquer momento",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "KOMPRAI - O Super-App de Delivery do Brasil",
    description: "Entregamos tudo a qualquer momento",
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={inter.className}>
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <KompraAI />
        <CookieBanner />
        <Toaster />
      </body>
    </html>
  )
}
