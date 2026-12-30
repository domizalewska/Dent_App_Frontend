import { z } from 'zod'

const NIP_WEIGHTS = [6, 5, 7, 2, 3, 4, 5, 6, 7]

export function isValidNip(nip: string): boolean {
  if (!/^\d{10}$/.test(nip)) return false
  const sum = NIP_WEIGHTS.reduce((acc, weight, i) => acc + weight * Number(nip[i]), 0)
  return sum % 11 !== 10 && sum % 11 === Number(nip[9])
}

export const nipSchema = z
  .string({ required_error: 'Podaj NIP' })
  .regex(/^\d{10}$/, 'NIP to 10 cyfr bez kresek')
  .refine(isValidNip, 'Nieprawidłowy NIP (suma kontrolna)')
