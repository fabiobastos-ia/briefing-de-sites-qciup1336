import { Link } from 'react-router-dom'

interface LogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

/**
 * Componente de Logotipo.
 * Atualmente renderiza um wordmark provisório limpo e moderno em texto ("Studio Site")
 * com altura e tamanho centralizados, preparado para fácil substituição por uma <img>
 * assim que o arquivo do logotipo oficial for anexado.
 */
export default function Logo({ className = '', size = 'md' }: LogoProps) {
  // Ajuste de tamanhos proporcionais
  const sizeClasses = {
    sm: 'text-lg tracking-tight',
    md: 'text-2xl tracking-tight',
    lg: 'text-3xl md:text-4xl tracking-tight font-extrabold',
  }[size]

  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-lg transition-opacity hover:opacity-90 ${className}`}
      aria-label="Studio Site - Início"
    >
      <div className="relative flex items-center justify-center">
        {/* Ícone estilizado tech que compõe o logo provisório */}
        <div className="size-8 md:size-9 rounded-xl bg-gradient-to-br from-primary via-primary/80 to-teal-700 flex items-center justify-center text-[#06251F] font-black shadow-glow">
          <span className="text-base select-none">S</span>
        </div>
      </div>
      <div className="flex flex-col">
        <span className={`font-extrabold text-[#F2F4FA] font-sans ${sizeClasses}`}>
          Studio<span className="text-primary font-black ml-0.5">Site</span>
        </span>
        {size === 'lg' && (
          <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mt-0.5">
            Criação & Desenvolvimento
          </span>
        )}
      </div>
    </Link>
  )
}
