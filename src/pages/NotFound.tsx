import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  useEffect(() => {
    document.title = 'Página Não Encontrada | Studio Site'
  }, [])

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-12 text-center text-foreground">
      <div className="max-w-md space-y-4">
        <p className="text-sm font-bold uppercase tracking-wider text-primary">Erro 404</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F2F4FA]">
          Página não encontrada
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          O link que você acessou pode estar quebrado ou ter sido movido.
        </p>
        <div className="pt-4">
          <Button
            asChild
            className="rounded-xl bg-primary text-[#06251F] hover:bg-[#14B8A6] font-bold"
          >
            <Link to="/">
              <ArrowLeft className="size-4 mr-2" />
              Voltar ao início
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
