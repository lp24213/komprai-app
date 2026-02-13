export default function CategoriaLayout({ children }) {
  return children
}

export function generateStaticParams() {
  return [
    { slug: 'mercado' },
    { slug: 'comida' },
    { slug: 'farmacia' },
    { slug: 'bebidas' },
    { slug: 'conveniencia' },
    { slug: 'autopecas' },
    { slug: 'acessorios' },
    { slug: 'construcao' },
    { slug: 'personalizado' },
  ]
}
