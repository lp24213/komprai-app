"use client"

import { useState } from "react"
import Link from "next/link"
import { ShoppingBag, Zap, Search, MapPin, ShoppingCart, User, Menu, X, Home, Store, Package, Phone, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ThemeToggle } from "./ThemeToggle"
import { LocationSelector } from "./LocationSelector"
import { motion, AnimatePresence } from "framer-motion"

const menuItems = [
  { label: "Início", href: "/", icon: Home },
  { label: "Categorias", href: "/categorias", icon: Package },
  { label: "Lojas", href: "/lojas", icon: Store },
  { label: "Sobre", href: "/sobre", icon: Info },
  { label: "Contato", href: "/contato", icon: Phone },
]

export function Navbar() {
  const [searchQuery, setSearchQuery] = useState("")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 shadow-lg shadow-primary/5">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="relative h-10 w-10 flex items-center justify-center">
              <ShoppingBag className="h-8 w-8 text-primary group-hover:scale-110 transition-transform duration-300" />
              <Zap className="absolute h-5 w-5 text-primary -top-1 -right-1 group-hover:scale-110 transition-transform duration-300" fill="currentColor" />
            </div>
            <span className="text-2xl font-bold gradient-neon hidden sm:block">KOMPRAI</span>
          </Link>

          {/* Search - Desktop */}
          <div className="hidden md:flex flex-1 max-w-xl mx-8">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar produtos, lojas, categorias..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 h-12 rounded-xl bg-secondary border-primary/20 focus:border-primary focus:glow-effect"
              />
            </div>
          </div>

          {/* Desktop Menu Links */}
          <div className="hidden lg:flex items-center space-x-1">
            {menuItems.map((item) => (
              <Link key={item.href} href={item.href} prefetch={false}>
                <Button variant="ghost" className="flex items-center gap-2 rounded-full">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            ))}
          </div>

          {/* Actions - Desktop */}
          <div className="hidden md:flex items-center space-x-2">
            <ThemeToggle />
            <LocationSelector />

            <Link href="/carrinho" prefetch={false}>
              <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full relative">
                <ShoppingCart className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                  0
                </span>
              </Button>
            </Link>

            <Link href="/perfil" prefetch={false}>
              <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full">
                <User className="h-5 w-5" />
              </Button>
            </Link>

            <Link href="/login" prefetch={false}>
              <Button variant="neon" className="hidden lg:flex">
                Entrar
              </Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden h-12 w-12 rounded-full"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {/* Search - Mobile */}
        <div className="md:hidden pb-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-4 h-12 rounded-xl bg-secondary border-primary/20"
            />
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-border/50 bg-background/95 backdrop-blur-xl"
            >
              <div className="py-4 space-y-2">
                {menuItems.map((item, index) => (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link href={item.href} prefetch={false} onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" className="w-full justify-start gap-3 h-12 rounded-xl">
                        <item.icon className="h-5 w-5" />
                        {item.label}
                      </Button>
                    </Link>
                  </motion.div>
                ))}
                <div className="flex items-center justify-between px-4 pt-4 border-t border-border/50">
                  <span className="text-sm text-muted-foreground">Tema</span>
                  <ThemeToggle />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  )
}
