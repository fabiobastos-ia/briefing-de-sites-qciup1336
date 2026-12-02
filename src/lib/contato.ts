import type { BriefingData } from '@/context/BriefingContext'
import { cleanPhoneDigits } from '@/lib/masks'

export interface ContatoErrors {
  nome?: string
  whatsapp?: string
  email?: string
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Validação da etapa de contato.
// Nome obrigatório; telefone BR com DDD (10 a 11 dígitos) ou internacional livre (7 a 15 dígitos);
// e-mail opcional, mas se preenchido precisa ser válido.
export function validarContato(
  data: Pick<BriefingData, 'mercado' | 'nome' | 'whatsapp' | 'email'>,
): ContatoErrors {
  const errors: ContatoErrors = {}

  if (!data.nome || data.nome.trim().length < 2) {
    errors.nome = 'Por favor, informe seu nome (mínimo 2 caracteres).'
  }

  const digitos = cleanPhoneDigits(data.whatsapp || '')
  if (data.mercado === 'eu') {
    if (digitos.length < 7 || digitos.length > 15) {
      errors.whatsapp = 'Informe um telefone válido com código do país (7 a 15 dígitos).'
    }
  } else if (digitos.length < 10 || digitos.length > 11) {
    errors.whatsapp = 'Informe um WhatsApp válido com DDD, ex: (51) 99999-9999.'
  }

  const email = (data.email || '').trim()
  if (email && !EMAIL_REGEX.test(email)) {
    errors.email = 'Informe um e-mail válido ou deixe o campo em branco.'
  }

  return errors
}
