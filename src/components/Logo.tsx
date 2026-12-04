import { Link } from 'react-router-dom'
import logoOrvyLab from '@/assets/file000000007290820ea4762e16aed785d4-81365.png'

interface LogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

/**
 * Componente de Logotipo: renderiza a logo oficial da Orvy Lab
 * (símbolo circular em grafite e verde + wordmark "ORVY LAB").
 * sm: header (~36px de altura) · md: painel lateral do briefing · lg: tela inicial (220px mobile / 320px desktop).
 */
export default function Logo({ className = '', size = 'md' }: LogoProps) {
  const sizeClasses = {
    sm: 'h-9 w-auto', // ~36px de altura no header
    md: 'h-10 w-auto',
    lg: 'w-[220px] sm:w-[320px] h-auto',
  }[size]

  return (
    <Link
      to="/"
      className={`inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-lg transition-opacity hover:opacity-90 ${className}`}
      aria-label="Orvy Lab - Início"
    >
      {/* mix-blend-screen sobre o fundo escuro da página faz o fundo preto do PNG sumir
          sem redesenhar nem distorcer o símbolo (o header e o painel usam fundo escuro). */}
      <img
        src={logoOrvyLab}
        alt="Logo da Orvy Lab"
        width={size === 'lg' ? 320 : 36}
        height={size === 'lg' ? 320 : 36}
        className={`${sizeClasses} mix-blend-screen`}
      />
    </Link>
  )
}
