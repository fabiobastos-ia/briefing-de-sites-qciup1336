import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Locale } from '@/lib/i18n'

export const REFERENCIAS_MAX = 10
export const REFERENCIAS_MAX_BYTES = 5 * 1024 * 1024
export const REFERENCIAS_TIPOS = ['image/jpeg', 'image/png', 'image/webp']

type Textos = {
  titulo: string
  subtitulo: string
  botaoEnviar: string
  botaoPular: string
  nota: string
  erroTamanho: string
  erroFormato: string
  erroLimite: string
  remover: string
  selecionar: string
}

const TEXTOS: Record<Locale, Textos> = {
  'pt-BR': {
    titulo: 'Compartilhe suas referências visuais',
    subtitulo:
      'Envie seu logo, fotos do seu trabalho ou imagens que inspiram o visual do seu novo site. Um designer nunca começa do zero — as referências certas cortam revisões e aceleram a entrega.',
    botaoEnviar: 'Enviar imagens',
    botaoPular: 'Pular por agora',
    nota: 'Opcional — você também pode enviá-las depois pelo WhatsApp.',
    erroTamanho: 'Arquivo muito grande',
    erroFormato: 'Formato não suportado',
    erroLimite: 'Máximo de 10 imagens.',
    remover: 'Remover imagem',
    selecionar: 'Selecionar imagens de referência',
  },
  en: {
    titulo: 'Share your visual references',
    subtitulo:
      'Upload your logo, photos of your work, or images that inspire the look of your new website. A designer never starts from a blank page — the right references cut revisions and speed up delivery.',
    botaoEnviar: 'Upload images',
    botaoPular: 'Skip for now',
    nota: 'Optional — you can send them later by WhatsApp.',
    erroTamanho: 'File too large',
    erroFormato: 'Unsupported format',
    erroLimite: 'Maximum of 10 images.',
    remover: 'Remove image',
    selecionar: 'Select reference images',
  },
  es: {
    titulo: 'Comparte tus referencias visuales',
    subtitulo:
      'Sube tu logo, fotos de tu trabajo o imágenes que inspires el diseño de tu nuevo sitio. Un diseñador nunca empieza de cero: las referencias correctas reducen revisiones y aceleran la entrega.',
    botaoEnviar: 'Subir imágenes',
    botaoPular: 'Omitir por ahora',
    nota: 'Opcional — también puedes enviarlas después por WhatsApp.',
    erroTamanho: 'Archivo demasiado grande',
    erroFormato: 'Formato no compatible',
    erroLimite: 'Máximo 10 imágenes.',
    remover: 'Quitar imagen',
    selecionar: 'Seleccionar imágenes de referencia',
  },
}

interface EtapaReferenciasProps {
  locale: Locale
  arquivos: File[]
  onChange: (arquivos: File[]) => void
  onSkip: () => void
}

export function EtapaReferencias({ locale, arquivos, onChange, onSkip }: EtapaReferenciasProps) {
  const t = TEXTOS[locale] ?? TEXTOS.en
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [erros, setErros] = useState<string[]>([])

  // Miniaturas: URLs temporárias criadas a partir dos arquivos e liberadas ao trocar/sair.
  const previews = useMemo(() => arquivos.map((f) => URL.createObjectURL(f)), [arquivos])
  useEffect(() => {
    return () => previews.forEach((url) => URL.revokeObjectURL(url))
  }, [previews])

  const handleSelecionar = (lista: FileList | null) => {
    if (!lista || lista.length === 0) return
    const novos: File[] = []
    const novosErros = new Set<string>()
    for (const arquivo of Array.from(lista)) {
      if (!REFERENCIAS_TIPOS.includes(arquivo.type)) {
        novosErros.add(t.erroFormato)
        continue
      }
      if (arquivo.size > REFERENCIAS_MAX_BYTES) {
        novosErros.add(t.erroTamanho)
        continue
      }
      novos.push(arquivo)
    }
    let combinados = [...arquivos, ...novos]
    if (combinados.length > REFERENCIAS_MAX) {
      novosErros.add(t.erroLimite)
      combinados = combinados.slice(0, REFERENCIAS_MAX)
    }
    setErros(Array.from(novosErros))
    onChange(combinados)
    if (inputRef.current) inputRef.current.value = ''
  }

  const handleRemover = (indice: number) => {
    setErros([])
    onChange(arquivos.filter((_, i) => i !== indice))
  }

  return (
    <section className="flex flex-col gap-6" aria-labelledby={`${inputId}-titulo`}>
      <header className="flex flex-col gap-2">
        <h2 id={`${inputId}-titulo`} className="text-2xl font-semibold text-foreground">
          {t.titulo}
        </h2>
        <p className="text-base text-muted-foreground">{t.subtitulo}</p>
      </header>

      <div className="flex flex-col gap-3">
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          tabIndex={-1}
          className="sr-only"
          aria-label={t.selecionar}
          onChange={(e) => handleSelecionar(e.target.files)}
        />
        <Button
          type="button"
          size="lg"
          className="w-full sm:w-auto"
          onClick={() => inputRef.current?.click()}
          disabled={arquivos.length >= REFERENCIAS_MAX}
        >
          {t.botaoEnviar}
        </Button>
        <p className="text-sm text-muted-foreground">{t.nota}</p>
      </div>

      {erros.length > 0 && (
        <ul role="alert" className="flex flex-col gap-1 text-sm text-destructive">
          {erros.map((erro) => (
            <li key={erro}>{erro}</li>
          ))}
        </ul>
      )}

      {arquivos.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {arquivos.map((arquivo, indice) => (
            <li
              key={`${arquivo.name}-${indice}`}
              className="relative overflow-hidden rounded-lg border border-border bg-card"
            >
              <img
                src={previews[indice]}
                alt={arquivo.name}
                width={160}
                height={160}
                className="aspect-square w-full object-cover"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="absolute right-1 top-1 h-8 px-2 focus-visible:ring-2"
                onClick={() => handleRemover(indice)}
                aria-label={`${t.remover}: ${arquivo.name}`}
              >
                ×
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div>
        <Button type="button" variant="ghost" onClick={onSkip}>
          {t.botaoPular}
        </Button>
      </div>
    </section>
  )
}
